/**
 * Household members (contract 2.1 section 1): who may manage a location's hosts, and how
 * invites become Host rows when the invited phone signs in.
 *
 * A location's managers are its hosts with escalationOrder 1; site admins (and platform admins)
 * may manage any location of their sites.
 */
const { find, getById } = require('@open-condo/keystone/schema')

const { DV_SENDER, HOUSEHOLD_INVITE_STATUS } = require('@gate/domains/gate/constants')
const { normalizePhone } = require('@gate/domains/gate/utils/phone')
const { forbidden, notFound, unauthenticated, getLive, utils } = require('@gate/domains/gate/utils/serverSchema/gate')
const { getUserScope } = require('@gate/domains/gate/utils/serverSchema/scope')

const MANAGER_ORDER = 1

function isManagerHost (host) {
    return Boolean(host) && !host.deletedAt && host.escalationOrder === MANAGER_ORDER
}

async function liveHostsAt (hostLocationId) {
    return await find('Host', { hostLocation: { id: hostLocationId }, deletedAt: null })
}

/**
 * The caller's standing at a location: { location, site, host, isSiteAdmin, isManager }.
 * `host` is the caller's own Host row there (null for site admins who aren't members).
 * Throws NOT_FOUND when the location doesn't exist.
 */
async function standingAt (context, hostLocationId, op, { notFoundWhat = 'HostLocation', variable } = {}) {
    const user = context.authedItem
    if (!user) throw unauthenticated(context, op)
    const location = await getLive('HostLocation', hostLocationId)
    if (!location) throw notFound(context, op, notFoundWhat, variable)
    const scope = await getUserScope(user, context)
    const isSiteAdmin = Boolean(scope.isAdmin || scope.adminSiteIds.includes(location.site))
    const [host] = await find('Host', { user: { id: user.id }, hostLocation: { id: location.id }, deletedAt: null })
    return { location, host: host || null, isSiteAdmin, isManager: isSiteAdmin || isManagerHost(host) }
}

/** Members and site admins may look; others are refused. */
async function requireMemberOrAdmin (context, hostLocationId, op) {
    const standing = await standingAt(context, hostLocationId, op, { variable: ['hostLocationId'] })
    if (!standing.host && !standing.isSiteAdmin) throw forbidden(context, op, 'This is not your flat or department')
    return standing
}

/**
 * Only managers change a household. A record of a location the caller can't see at all is
 * answered as not found (so its existence isn't confirmed); members who aren't managers are refused.
 */
async function requireManager (context, hostLocationId, op, hidden = null) {
    const standing = await standingAt(context, hostLocationId, op, hidden ? { notFoundWhat: hidden.what, variable: hidden.variable } : {})
    if (!standing.host && !standing.isSiteAdmin) {
        if (hidden) throw notFound(context, op, hidden.what, hidden.variable)
        throw forbidden(context, op, 'This is not your flat or department')
    }
    if (!standing.isManager) throw forbidden(context, op, 'Only the household manager can change members')
    return standing
}

/** True when changing or removing `host` would leave its location without a manager. */
async function wouldLeaveNoManager (host) {
    if (!isManagerHost(host)) return false
    const managers = (await liveHostsAt(host.hostLocation)).filter(isManagerHost)
    return managers.length <= 1
}

async function nextEscalationOrder (hostLocationId) {
    const hosts = await liveHostsAt(hostLocationId)
    if (!hosts.length) return MANAGER_ORDER
    return Math.max(...hosts.map(h => h.escalationOrder || MANAGER_ORDER)) + 1
}

/**
 * Called at sign-in, once the Condo user is known: every pending, unexpired invite for their
 * phone becomes a Host row at that location. Expired ones are marked so. Returns the accepted count.
 */
async function acceptHouseholdInvites (context, user, condoUser, now = new Date()) {
    const phone = normalizePhone(condoUser && condoUser.phone)
    if (!phone) return 0
    const invites = await find('HouseholdInvite', { invitedPhone: phone, status: HOUSEHOLD_INVITE_STATUS.PENDING, deletedAt: null })
    let accepted = 0
    for (const invite of invites) {
        if (new Date(invite.expiresAt) <= now) {
            await utils().HouseholdInvite.update(context, invite.id, { ...DV_SENDER, status: HOUSEHOLD_INVITE_STATUS.EXPIRED })
            continue
        }
        const location = await getLive('HostLocation', invite.hostLocation)
        if (!location) continue
        const hosts = await liveHostsAt(location.id)
        let host = hosts.find(h => h.user === user.id || (condoUser.id && h.condoUserId === condoUser.id))
        if (!host) {
            const created = await utils().Host.create(context, {
                ...DV_SENDER,
                site: { connect: { id: location.site } },
                hostLocation: { connect: { id: location.id } },
                user: { connect: { id: user.id } },
                name: condoUser.name || invite.invitedName,
                phone,
                condoUserId: condoUser.id || null,
                escalationOrder: await nextEscalationOrder(location.id),
                receivesApprovals: invite.receivesApprovals !== false,
                isLocationHead: false,
            })
            host = await getById('Host', created.id)
        } else if (host.user !== user.id) {
            await utils().Host.update(context, host.id, { ...DV_SENDER, user: { connect: { id: user.id } } })
        }
        await utils().HouseholdInvite.update(context, invite.id, {
            ...DV_SENDER,
            status: HOUSEHOLD_INVITE_STATUS.ACCEPTED,
            acceptedAt: now.toISOString(),
            acceptedHost: { connect: { id: host.id } },
        })
        accepted++
    }
    // the request's scope cache predates the new Host rows
    if (accepted && context) delete context.__gateUserScope
    return accepted
}

module.exports = {
    MANAGER_ORDER,
    isManagerHost,
    liveHostsAt,
    standingAt,
    requireMemberOrAdmin,
    requireManager,
    wouldLeaveNoManager,
    nextEscalationOrder,
    acceptHouseholdInvites,
}
