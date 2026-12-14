/**
 * Sign-in for the Resident and Guard apps, push device registration and `me`.
 *
 * Tokens are regular Keystone sessions: send `Authorization: Bearer <token>`.
 */
const conf = require('@open-condo/config')
const { GQLCustomSchema, getSchemaCtx, find, getById } = require('@open-condo/keystone/schema')

const { DV_SENDER, ROLE, SOCIETY_SITE_TYPE, RATE_LIMITS } = require('@gate/domains/gate/constants')
const { verifyPin } = require('@gate/domains/gate/utils/codes')
const condo = require('@gate/domains/gate/utils/condo')
const { assertUnderLimit, consume, hit, resetLimit, clientIp, tooManyRequests } = require('@gate/domains/gate/utils/rateLimit')
const {
    gateError, forbidden, unauthenticated, notFound, invalid, getLive, loadGateWithSite, utils, ERROR_TYPES,
} = require('@gate/domains/gate/utils/serverSchema/gate')
const { acceptHouseholdInvites } = require('@gate/domains/gate/utils/serverSchema/household')
const { getUserScope } = require('@gate/domains/gate/utils/serverSchema/scope')
const { issueGateToken } = require('@gate/domains/gate/utils/serverSchema/tokens')
const { RESIDENT_USER_TYPE, GUARD_USER_TYPE } = require('@gate/domains/user/constants')
const { User: UserUtils } = require('@gate/domains/user/utils/serverSchema')

const AUTH_OP = { mutation: 'authenticateWithCondoToken' }
const GUARD_OP = { mutation: 'guardDutyLogin' }
const PUSH_OP = { mutation: 'registerPushDevice' }

/** Sign-ins per client address per minute: GATE_LIMIT_AUTH_PER_MIN (default 20); test runs may raise it. */
function condoAuthLimit () {
    const configured = parseInt(conf.GATE_LIMIT_AUTH_PER_MIN, 10)
    return { ...RATE_LIMITS.CONDO_TOKEN_AUTH, ...(configured > 0 ? { max: configured } : {}) }
}

async function startSession (context, user, provider) {
    const { keystone } = getSchemaCtx('User')
    return await context.startAuthedSession({
        item: user,
        list: keystone.lists['User'],
        meta: { source: 'gql', provider },
    })
}

/** Keystone session + gate JWT (see utils/serverSchema/tokens.js) */
async function issueTokenFor (context, user, me, provider, op) {
    if (!me.site) {
        throw gateError(context, { ...op, type: ERROR_TYPES.NO_SITE, message: 'This account is not linked to any site that uses the gate service yet' })
    }
    await UserUtils.update(context, user.id, { ...DV_SENDER, lastSignInAt: new Date().toISOString() })
    const sessionToken = await startSession(context, user, provider)
    // the rest of this request (the nested `me` fields) is read as the signed-in user
    context.__gateSessionUser = user
    return issueGateToken({
        sub: user.id,
        role: me.role,
        siteId: me.site.id,
        hostLocationIds: me.hosts.map(h => h.hostLocation),
        gateId: me.guardDevice ? me.guardDevice.gate : undefined,
        sessionToken,
    })
}

async function buildMe (context, user) {
    const scope = await getUserScope(user, context)
    // hosts and guards read their own rows; the scope was just computed for this user
    const hosts = scope.hostIds.length ? await find('Host', { id_in: scope.hostIds, deletedAt: null }) : []
    const devices = scope.guardDeviceIds.length ? await find('GuardDevice', { id_in: scope.guardDeviceIds, deletedAt: null }) : []
    const guardDevice = devices[0] || null
    let site = null
    if (guardDevice) site = (await loadGateWithSite(guardDevice.gate)).site || null
    else if (scope.adminSiteIds[0]) site = await getLive('Site', scope.adminSiteIds[0])
    else if (hosts[0]) site = await getLive('Site', hosts[0].site)

    let role = ROLE.HOST
    if (guardDevice) role = ROLE.GUARD
    else if (scope.isAdmin || scope.adminSiteIds.length) role = ROLE.SITE_ADMIN

    return { role, name: user.name || null, phone: user.phone || null, hosts, guardDevice, site }
}

/**
 * Creates or reuses the HostLocation and Host rows for every Condo unit of the resident
 * whose property belongs to a gate Site.
 */
/**
 * Hosts created ahead of sign-in (an HR import, an admin, a seed) carry the person's Condo id but no
 * gate user yet. Link them to the user who just signed in with that Condo id.
 */
async function linkHostsByCondoUserId (context, user, condoUser) {
    const hosts = await find('Host', { condoUserId: condoUser.id, deletedAt: null })
    for (const host of hosts) {
        if (host.user !== user.id) await utils().Host.update(context, host.id, { ...DV_SENDER, user: { connect: { id: user.id } } })
    }
}

async function syncResidentHosts (context, user, condoUser, units) {
    for (const unit of units) {
        const propertyId = unit.property && unit.property.id
        if (!propertyId || !unit.unitName) continue
        const sites = await find('Site', { condoPropertyId: propertyId, deletedAt: null })
        for (const site of sites) {
            let [location] = await find('HostLocation', {
                site: { id: site.id }, condoUnitName: unit.unitName, condoUnitType: unit.unitType || 'flat', deletedAt: null,
            })
            if (!location) {
                const created = await utils().HostLocation.create(context, {
                    ...DV_SENDER,
                    site: { connect: { id: site.id } },
                    name: unit.unitName,
                    condoPropertyId: propertyId,
                    condoUnitName: unit.unitName,
                    condoUnitType: unit.unitType || 'flat',
                })
                location = await getById('HostLocation', created.id)
            }
            const existing = await find('Host', { hostLocation: { id: location.id }, condoUserId: condoUser.id, deletedAt: null })
            if (existing.length) {
                const host = existing[0]
                if (host.user !== user.id) await utils().Host.update(context, host.id, { ...DV_SENDER, user: { connect: { id: user.id } } })
                continue
            }
            const others = await find('Host', { hostLocation: { id: location.id }, deletedAt: null })
            await utils().Host.create(context, {
                ...DV_SENDER,
                site: { connect: { id: site.id } },
                hostLocation: { connect: { id: location.id } },
                user: { connect: { id: user.id } },
                name: condoUser.name || condoUser.phone || 'Resident',
                phone: condoUser.phone || null,
                condoUserId: condoUser.id,
                // the first resident of a flat is asked first; later ones form the next level
                escalationOrder: others.length === 0 ? 1 : 2,
                receivesApprovals: true,
                isLocationHead: false,
            })
        }
    }
}

const GateAuthService = new GQLCustomSchema('GateAuthService', {
    types: [
        { access: true, type: 'enum Role { host guard site_admin }' },
        { access: true, type: 'type Me { role: Role!, name: String, phone: String, hosts: [Host!]!, guardDevice: GuardDevice, site: Site }' },
        { access: true, type: 'type AuthResult { token: String!, me: Me! }' },
        { access: true, type: 'input AuthenticateWithCondoTokenInput { condoToken: String! }' },
        { access: true, type: 'input GuardDutyLoginInput { gateId: ID!, deviceId: String!, pin: String!, guardName: String! }' },
        { access: true, type: 'input RegisterPushDeviceInput { token: String!, platform: PushDevicePlatformType!, app: PushDeviceAppType! }' },
    ],
    queries: [
        {
            access: true,
            schema: 'me: Me',
            resolver: async (parent, args, context) => {
                const user = context.authedItem
                if (!user) return null
                return await buildMe(context, user)
            },
        },
    ],
    mutations: [
        {
            access: true,
            schema: 'authenticateWithCondoToken(data: AuthenticateWithCondoTokenInput!): AuthResult!',
            doc: { summary: 'Exchanges a Condo resident token (phone + SMS sign-in in the Resident app) for a gate session' },
            resolver: async (parent, { data }, context) => {
                const condoToken = String(data.condoToken || '').trim()
                if (!condoToken) throw invalid(context, AUTH_OP, 'condoToken is required', ['data', 'condoToken'])
                await consume(context, AUTH_OP, 'condo-auth', clientIp(context), condoAuthLimit())

                let condoUser = null
                try {
                    condoUser = await condo.getCondoUser(condoToken)
                } catch (err) {
                    condoUser = null
                }
                if (!condoUser) {
                    throw gateError(context, { ...AUTH_OP, type: ERROR_TYPES.WRONG_CREDENTIALS, message: 'Condo token is not valid', variable: ['data', 'condoToken'] })
                }
                const units = await condo.getResidentUnits(condoToken)

                let [user] = await find('User', { condoUserId: condoUser.id, deletedAt: null })
                if (!user) {
                    const created = await UserUtils.create(context, {
                        ...DV_SENDER,
                        type: RESIDENT_USER_TYPE,
                        name: condoUser.name || condoUser.phone || 'Resident',
                        phone: condoUser.phone || null,
                        condoUserId: condoUser.id,
                    })
                    user = await getById('User', created.id)
                }
                await syncResidentHosts(context, user, condoUser, units)
                await linkHostsByCondoUserId(context, user, condoUser)
                // contract 2.1: pending household invites for this phone become Host rows
                await acceptHouseholdInvites(context, user, condoUser)

                const me = await buildMe(context, user)
                const token = await issueTokenFor(context, user, me, 'authenticateWithCondoToken', AUTH_OP)
                return { token, me }
            },
        },
        {
            access: true,
            schema: 'guardDutyLogin(data: GuardDutyLoginInput!): AuthResult!',
            doc: { summary: 'Starts guard duty on a shared phone at a gate with the gate PIN' },
            resolver: async (parent, { data }, context) => {
                const { gateId, deviceId, pin, guardName } = data
                if (!deviceId || !guardName) throw invalid(context, GUARD_OP, 'deviceId and guardName are required')
                const { gate, site } = await loadGateWithSite(gateId)
                if (!gate || !site || !gate.isActive) throw notFound(context, GUARD_OP, 'Gate', ['data', 'gateId'])

                // 5 wrong PINs from one phone at one gate lock that phone out for the rest of the window
                const pinKey = `${gate.id}:${deviceId}`
                await assertUnderLimit(context, GUARD_OP, 'guard-pin', pinKey, RATE_LIMITS.GUARD_PIN_FAILURES)
                const pins = await find('GuardPin', { gate: { id: gate.id }, deletedAt: null })
                let matched = false
                for (const row of pins) {
                    if (await verifyPin(pin, row.pinHash)) { matched = true; break }
                }
                if (!matched) {
                    const { count, retryAfterSec } = await hit('guard-pin', pinKey, RATE_LIMITS.GUARD_PIN_FAILURES)
                    if (count >= RATE_LIMITS.GUARD_PIN_FAILURES.max) throw tooManyRequests(context, GUARD_OP, retryAfterSec)
                    throw gateError(context, { ...GUARD_OP, type: ERROR_TYPES.WRONG_CREDENTIALS, message: 'Wrong PIN', variable: ['data', 'pin'] })
                }
                await resetLimit('guard-pin', pinKey)

                // a phone an admin removed stays out until an admin restores it
                const removed = await find('GuardDevice', { gate: { id: gate.id }, deviceId, deletedAt_not: null })
                const live = await find('GuardDevice', { gate: { id: gate.id }, deviceId, deletedAt: null })
                if (removed.length && !live.length) throw forbidden(context, GUARD_OP, 'This device was removed from the gate')
                let [device] = live
                let user = device && device.user ? await getLive('User', device.user) : null
                if (!user) {
                    const created = await UserUtils.create(context, {
                        ...DV_SENDER,
                        type: GUARD_USER_TYPE,
                        name: `Guard device ${deviceId.slice(0, 12)}`,
                    })
                    user = await getById('User', created.id)
                }
                const now = new Date().toISOString()
                if (device) {
                    await utils().GuardDevice.update(context, device.id, {
                        ...DV_SENDER, onDutyGuardName: guardName, lastSeenAt: now, user: { connect: { id: user.id } },
                    })
                } else {
                    const created = await utils().GuardDevice.create(context, {
                        ...DV_SENDER,
                        gate: { connect: { id: gate.id } },
                        deviceId,
                        onDutyGuardName: guardName,
                        lastSeenAt: now,
                        user: { connect: { id: user.id } },
                    })
                    device = created
                }
                // the scope cache was filled before the device was linked to this user
                delete context.__gateUserScope
                const me = await buildMe(context, user)
                const token = await issueTokenFor(context, user, me, 'guardDutyLogin', GUARD_OP)
                return { token, me }
            },
        },
        {
            access: true,
            schema: 'registerPushDevice(data: RegisterPushDeviceInput!): PushDevice!',
            doc: { summary: 'Registers (or moves) a push token for the signed-in user' },
            resolver: async (parent, { data }, context) => {
                const user = context.authedItem
                if (!user) throw unauthenticated(context, PUSH_OP)
                const { token, platform, app } = data
                if (!token) throw invalid(context, PUSH_OP, 'token is required', ['data', 'token'])
                // a token belongs to one user: a shared phone re-registers when the user changes
                const existing = await find('PushDevice', { token, deletedAt: null })
                for (const row of existing) {
                    if (row.user !== user.id || row.app !== app) {
                        await utils().PushDevice.update(context, row.id, { ...DV_SENDER, deletedAt: 'true' })
                    }
                }
                const mine = existing.find(row => row.user === user.id && row.app === app)
                if (mine) {
                    await utils().PushDevice.update(context, mine.id, { ...DV_SENDER, platform })
                    return await getById('PushDevice', mine.id)
                }
                const created = await utils().PushDevice.create(context, {
                    ...DV_SENDER,
                    user: { connect: { id: user.id } },
                    token,
                    platform,
                    app,
                })
                return await getById('PushDevice', created.id)
            },
        },
    ],
})

module.exports = { GateAuthService, syncResidentHosts, buildMe, SOCIETY_SITE_TYPE }
