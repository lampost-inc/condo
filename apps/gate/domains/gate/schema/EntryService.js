/**
 * The inside list, marking exits, and the guard's offline snapshot.
 */
const { GQLCustomSchema, find, getById } = require('@open-condo/keystone/schema')

const { OFFLINE_SNAPSHOT_TTL_HOURS } = require('@gate/domains/gate/constants')
const { siteHash } = require('@gate/domains/gate/utils/codes')
const {
    gateError, notFound, forbidden, unauthenticated, getLive, requireGateOperator, closeEntry, utils, ERROR_TYPES,
} = require('@gate/domains/gate/utils/serverSchema/gate')
const { getUserScope } = require('@gate/domains/gate/utils/serverSchema/scope')

const EXIT_OP = { mutation: 'markExit' }
const INSIDE_OP = { query: 'insideNow' }
const SNAPSHOT_OP = { query: 'offlineSnapshot' }

const EntryService = new GQLCustomSchema('EntryService', {
    types: [
        { access: true, type: 'input MarkExitInput { entryLogId: ID!, gateId: ID!, clientRequestId: String }' },
        { access: true, type: 'type OfflinePass { passId: ID!, codeHash: String!, qrHash: String!, visitorName: String!, hostLocationId: ID!, validFrom: String!, validTo: String!, recurrence: JSON, usesLeft: Int }' },
        { access: true, type: 'type OfflineRegularVisitor { regularVisitorId: ID!, codeHash: String!, qrHash: String!, name: String!, role: String!, hostLocationIds: [ID!]!, permitExpiresOn: String }' },
        { access: true, type: 'type OfflineSnapshot { gate: Gate!, generatedAt: String!, validUntil: String!, passes: [OfflinePass!]!, regularVisitors: [OfflineRegularVisitor!]!, hostLocations: [HostLocation!]! }' },
    ],
    queries: [
        {
            access: true,
            schema: 'insideNow(gateId: ID!): [EntryLog!]!',
            doc: { summary: 'Open entries (no exit yet) at the gate\'s site, newest first' },
            resolver: async (parent, { gateId }, context) => {
                const user = context.authedItem
                if (!user) throw unauthenticated(context, INSIDE_OP)
                const gate = await getLive('Gate', gateId)
                if (!gate) throw notFound(context, INSIDE_OP, 'Gate', ['gateId'])
                const scope = await getUserScope(user, context)
                const isStaff = scope.isAdmin || scope.adminSiteIds.includes(gate.site) || scope.guardSiteIds.includes(gate.site)
                const where = { site: { id: gate.site }, outAt: null, deletedAt: null }
                if (!isStaff) {
                    // hosts see who is inside for their own flats only
                    if (!scope.hostSiteIds.includes(gate.site)) throw forbidden(context, INSIDE_OP)
                    where.hostLocation = { id_in: scope.hostLocationIds }
                }
                const rows = await find('EntryLog', where)
                return rows.sort((a, b) => new Date(b.inAt) - new Date(a.inAt))
            },
        },
        {
            access: true,
            schema: 'offlineSnapshot(gateId: ID!): OfflineSnapshot!',
            doc: { summary: 'Hashed passes and regular-visitor codes valid in the next 24 hours, for offline checks on the guard phone' },
            resolver: async (parent, { gateId }, context) => {
                const { gate, site } = await requireGateOperator(context, gateId, SNAPSHOT_OP)
                const now = new Date()
                const validUntil = new Date(now.getTime() + OFFLINE_SNAPSHOT_TTL_HOURS * 3600 * 1000)
                const hostLocations = await find('HostLocation', { site: { id: site.id }, deletedAt: null })
                const locationIds = hostLocations.map(l => l.id)
                const passes = locationIds.length ? await find('Pass', {
                    hostLocation: { id_in: locationIds },
                    isRevoked: false,
                    validTo_gte: now.toISOString(),
                    validFrom_lte: validUntil.toISOString(),
                    deletedAt: null,
                }) : []
                const regularVisitors = await utils().RegularVisitor.getAll(context,
                    { site: { id: site.id }, isActive: true, deletedAt: null },
                    'id name role accessCode qrToken permitExpiresOn hostLocations { id }')

                return {
                    gate,
                    generatedAt: now.toISOString(),
                    validUntil: validUntil.toISOString(),
                    passes: passes
                        .filter(p => p.maxUses === null || p.maxUses === undefined || p.uses < p.maxUses)
                        .map(p => ({
                            passId: p.id,
                            codeHash: siteHash(site.id, p.code),
                            qrHash: siteHash(site.id, p.qrToken),
                            visitorName: p.visitorName,
                            hostLocationId: p.hostLocation,
                            validFrom: new Date(p.validFrom).toISOString(),
                            validTo: new Date(p.validTo).toISOString(),
                            recurrence: p.recurrence || null,
                            usesLeft: (p.maxUses === null || p.maxUses === undefined) ? null : p.maxUses - p.uses,
                        })),
                    regularVisitors: regularVisitors.map(rv => ({
                        regularVisitorId: rv.id,
                        codeHash: siteHash(site.id, rv.accessCode),
                        qrHash: siteHash(site.id, rv.qrToken),
                        name: rv.name,
                        role: rv.role,
                        hostLocationIds: (rv.hostLocations || []).map(l => l.id),
                        permitExpiresOn: rv.permitExpiresOn || null,
                    })),
                    hostLocations,
                }
            },
        },
    ],
    mutations: [
        {
            access: true,
            schema: 'markExit(data: MarkExitInput!): EntryLog!',
            doc: { summary: 'The guard marks someone on the inside list as gone' },
            resolver: async (parent, { data }, context) => {
                const { site } = await requireGateOperator(context, data.gateId, EXIT_OP)
                const entry = await getLive('EntryLog', data.entryLogId)
                if (!entry || entry.site !== site.id) throw notFound(context, EXIT_OP, 'EntryLog', ['data', 'entryLogId'])
                if (entry.outAt) {
                    // the same request replayed by an offline queue gets the same row back, unchanged
                    if (data.clientRequestId && entry.exitClientRequestId === data.clientRequestId) return entry
                    throw gateError(context, { ...EXIT_OP, type: ERROR_TYPES.ALREADY_CLOSED, message: 'Already marked as exited' })
                }
                return await closeEntry(context, entry, data.gateId, data.clientRequestId)
            },
        },
    ],
})

module.exports = { EntryService, getById }
