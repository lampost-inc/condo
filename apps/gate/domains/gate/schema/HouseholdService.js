/**
 * Household members (contract 2.1 section 1): a flat's (or department's) hosts see each other,
 * and its manager invites, removes and re-orders them. Invites are accepted at sign-in
 * (authenticateWithCondoToken -> acceptHouseholdInvites).
 */
const dayjs = require('dayjs')

const { GQLCustomSchema, find, getById } = require('@open-condo/keystone/schema')

const { DV_SENDER, HOUSEHOLD_INVITE_STATUS, HOUSEHOLD_INVITE_TTL_DAYS, RATE_LIMITS } = require('@gate/domains/gate/constants')
const { countryOfSite, normalizePhone } = require('@gate/domains/gate/utils/phone')
const { consume } = require('@gate/domains/gate/utils/rateLimit')
const { gateError, notFound, invalid, getLive, utils, ERROR_TYPES } = require('@gate/domains/gate/utils/serverSchema/gate')
const {
    isManagerHost, liveHostsAt, requireMemberOrAdmin, requireManager, wouldLeaveNoManager,
} = require('@gate/domains/gate/utils/serverSchema/household')

const MEMBERS_OP = { query: 'householdMembers' }
const INVITE_OP = { mutation: 'inviteHouseholdMember' }
const REVOKE_OP = { mutation: 'revokeHouseholdInvite' }
const REMOVE_OP = { mutation: 'removeHouseholdMember' }
const UPDATE_OP = { mutation: 'updateHouseholdMember' }
const MAX_ESCALATION_ORDER = 99

function lastManagerError (context, op) {
    return invalid(context, op, 'A flat or department must keep at least one manager (a member asked first)', ['data', 'hostId'])
}

const HouseholdService = new GQLCustomSchema('HouseholdService', {
    types: [
        { access: true, type: 'type HouseholdMember { host: Host!, isManager: Boolean!, isMe: Boolean! }' },
        { access: true, type: 'input InviteHouseholdMemberInput { hostLocationId: ID!, name: String!, phone: String!, relation: HouseholdInviteRelationType!, receivesApprovals: Boolean }' },
        { access: true, type: 'input RevokeHouseholdInviteInput { inviteId: ID! }' },
        { access: true, type: 'input RemoveHouseholdMemberInput { hostId: ID! }' },
        { access: true, type: 'input UpdateHouseholdMemberInput { hostId: ID!, receivesApprovals: Boolean, escalationOrder: Int }' },
    ],
    queries: [
        {
            access: true,
            schema: 'householdMembers(hostLocationId: ID!): [HouseholdMember!]!',
            doc: { summary: 'The hosts of a flat or department, managers first. For its members and site admins' },
            resolver: async (parent, { hostLocationId }, context) => {
                await requireMemberOrAdmin(context, hostLocationId, MEMBERS_OP)
                const userId = context.authedItem.id
                const hosts = (await liveHostsAt(hostLocationId))
                    .sort((a, b) => (a.escalationOrder || 0) - (b.escalationOrder || 0) || String(a.name).localeCompare(String(b.name)))
                return hosts.map(host => ({ host, isManager: isManagerHost(host), isMe: host.user === userId }))
            },
        },
    ],
    mutations: [
        {
            access: true,
            schema: 'inviteHouseholdMember(data: InviteHouseholdMemberInput!): HouseholdInvite!',
            doc: { summary: 'The manager invites someone by phone; they join when that phone signs in. Inviting again refreshes the pending invite' },
            resolver: async (parent, { data }, context) => {
                const { hostLocationId, relation } = data
                const standing = await requireManager(context, hostLocationId, INVITE_OP)
                const name = String(data.name || '').trim()
                if (!name) throw invalid(context, INVITE_OP, 'name is required', ['data', 'name'])
                const site = await getLive('Site', standing.location.site)
                const phone = normalizePhone(data.phone, countryOfSite(site))
                if (!phone) throw invalid(context, INVITE_OP, 'Not a valid phone number', ['data', 'phone'])
                await consume(context, INVITE_OP, 'household-invite', context.authedItem.id, RATE_LIMITS.HOUSEHOLD_INVITES)

                const members = await liveHostsAt(hostLocationId)
                if (members.some(h => normalizePhone(h.phone, countryOfSite(site)) === phone)) {
                    throw gateError(context, { ...INVITE_OP, type: ERROR_TYPES.INVALID_INPUT, message: 'This phone is already a member here', variable: ['data', 'phone'] })
                }
                const expiresAt = dayjs().add(HOUSEHOLD_INVITE_TTL_DAYS, 'day').toISOString()
                const receivesApprovals = data.receivesApprovals !== false
                const [pending] = await find('HouseholdInvite', {
                    hostLocation: { id: hostLocationId }, invitedPhone: phone, status: HOUSEHOLD_INVITE_STATUS.PENDING, deletedAt: null,
                })
                if (pending) {
                    await utils().HouseholdInvite.update(context, pending.id, {
                        ...DV_SENDER, invitedName: name, relation, receivesApprovals, expiresAt,
                    })
                    return await getById('HouseholdInvite', pending.id)
                }
                const created = await utils().HouseholdInvite.create(context, {
                    ...DV_SENDER,
                    site: { connect: { id: site.id } },
                    hostLocation: { connect: { id: hostLocationId } },
                    invitedName: name,
                    invitedPhone: phone,
                    relation,
                    receivesApprovals,
                    status: HOUSEHOLD_INVITE_STATUS.PENDING,
                    ...(standing.host ? { invitedBy: { connect: { id: standing.host.id } } } : {}),
                    expiresAt,
                })
                return await getById('HouseholdInvite', created.id)
            },
        },
        {
            access: true,
            schema: 'revokeHouseholdInvite(data: RevokeHouseholdInviteInput!): HouseholdInvite!',
            doc: { summary: 'The manager withdraws a pending invite' },
            resolver: async (parent, { data }, context) => {
                const invite = await getLive('HouseholdInvite', data.inviteId)
                if (!invite) throw notFound(context, REVOKE_OP, 'HouseholdInvite', ['data', 'inviteId'])
                await requireManager(context, invite.hostLocation, REVOKE_OP, { what: 'HouseholdInvite', variable: ['data', 'inviteId'] })
                if (invite.status !== HOUSEHOLD_INVITE_STATUS.PENDING) {
                    throw gateError(context, { ...REVOKE_OP, type: ERROR_TYPES.ALREADY_CLOSED, message: `This invite is already ${invite.status}` })
                }
                await utils().HouseholdInvite.update(context, invite.id, { ...DV_SENDER, status: HOUSEHOLD_INVITE_STATUS.REVOKED })
                return await getById('HouseholdInvite', invite.id)
            },
        },
        {
            access: true,
            schema: 'removeHouseholdMember(data: RemoveHouseholdMemberInput!): Host!',
            doc: { summary: 'The manager removes a member: they stop getting approvals and pushes at once, and lose access on their next request' },
            resolver: async (parent, { data }, context) => {
                const host = await getLive('Host', data.hostId)
                if (!host) throw notFound(context, REMOVE_OP, 'Host', ['data', 'hostId'])
                await requireManager(context, host.hostLocation, REMOVE_OP, { what: 'Host', variable: ['data', 'hostId'] })
                if (await wouldLeaveNoManager(host)) throw lastManagerError(context, REMOVE_OP)
                await utils().Host.update(context, host.id, { ...DV_SENDER, deletedAt: 'true' })
                return await getById('Host', host.id)
            },
        },
        {
            access: true,
            schema: 'updateHouseholdMember(data: UpdateHouseholdMemberInput!): Host!',
            doc: { summary: 'The manager changes whether a member approves visitors and their place in the escalation order (1 = manager, asked first)' },
            resolver: async (parent, { data }, context) => {
                const host = await getLive('Host', data.hostId)
                if (!host) throw notFound(context, UPDATE_OP, 'Host', ['data', 'hostId'])
                await requireManager(context, host.hostLocation, UPDATE_OP, { what: 'Host', variable: ['data', 'hostId'] })
                const patch = {}
                if (typeof data.receivesApprovals === 'boolean') patch.receivesApprovals = data.receivesApprovals
                if (data.escalationOrder !== undefined && data.escalationOrder !== null) {
                    const order = Number(data.escalationOrder)
                    if (!Number.isInteger(order) || order < 1 || order > MAX_ESCALATION_ORDER) {
                        throw invalid(context, UPDATE_OP, `escalationOrder must be between 1 and ${MAX_ESCALATION_ORDER}`, ['data', 'escalationOrder'])
                    }
                    if (order !== host.escalationOrder && await wouldLeaveNoManager(host)) throw lastManagerError(context, UPDATE_OP)
                    patch.escalationOrder = order
                }
                if (Object.keys(patch).length) await utils().Host.update(context, host.id, { ...DV_SENDER, ...patch })
                return await getById('Host', host.id)
            },
        },
    ],
})

module.exports = { HouseholdService }
