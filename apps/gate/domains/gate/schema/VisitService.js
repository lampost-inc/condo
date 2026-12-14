/**
 * Visitor approval: the guard registers a visitor, hosts decide, escalation moves along the chain.
 */
const { GQLCustomSchema, find, getById } = require('@open-condo/keystone/schema')

const {
    VISIT_STATUS, VISIT_DECISION, DECISION_TO_STATUS, ENTRY_KIND, EVENT_TYPE, DV_SENDER,
} = require('@gate/domains/gate/constants')
const integrations = require('@gate/domains/gate/utils/integrations')
const {
    gateError, notFound, forbidden, unauthenticated, invalid, getLive, loadGateWithSite, requireGateOperator, requireHostAt,
    createEntry, firstLevelHosts, askHosts, publishVisit, withVisitLock, utils, ERROR_TYPES,
} = require('@gate/domains/gate/utils/serverSchema/gate')
const { getUserScope } = require('@gate/domains/gate/utils/serverSchema/scope')

const CREATE_OP = { mutation: 'createVisitRequest' }
const DECIDE_OP = { mutation: 'decideVisitRequest' }
const CANCEL_OP = { mutation: 'cancelVisitRequest' }
const HOSTS_OP = { query: 'hostsForLocation' }
// how long after a no_response the guard still sees phones to call
const NO_RESPONSE_CALL_WINDOW_MS = 30 * 60 * 1000

const VisitService = new GQLCustomSchema('VisitService', {
    types: [
        { access: true, type: 'enum VisitDecision { approve deny leave_at_gate }' },
        { access: true, type: 'input CreateVisitRequestInput { gateId: ID!, hostLocationId: ID!, visitorName: String!, visitorPhone: String, purpose: VisitPurposeType!, note: String, photo: Upload, clientRequestId: String }' },
        { access: true, type: 'input DecideVisitRequestInput { visitId: ID!, decision: VisitDecision! }' },
        { access: true, type: 'input CancelVisitRequestInput { visitId: ID! }' },
        { access: true, type: 'type HostContact { id: ID!, name: String!, phone: String, escalationOrder: Int!, receivesApprovals: Boolean!, isLocationHead: Boolean! }' },
    ],
    queries: [
        {
            access: true,
            schema: 'hostsForLocation(hostLocationId: ID!): [HostContact!]!',
            doc: { summary: 'Hosts of a location, in escalation order. Guards get phones only once a visit there escalated past level 1 or ended no_response in the last 30 minutes' },
            resolver: async (parent, { hostLocationId }, context) => {
                const user = context.authedItem
                if (!user) throw unauthenticated(context, HOSTS_OP)
                const location = await getLive('HostLocation', hostLocationId)
                if (!location) throw notFound(context, HOSTS_OP, 'HostLocation', ['hostLocationId'])
                const scope = await getUserScope(user, context)
                const allowed = scope.isAdmin || scope.adminSiteIds.includes(location.site) ||
                    scope.guardSiteIds.includes(location.site) || scope.hostLocationIds.includes(location.id)
                if (!allowed) throw forbidden(context, HOSTS_OP)
                const hosts = (await find('Host', { hostLocation: { id: location.id }, deletedAt: null }))
                    .sort((a, b) => (a.escalationOrder || 1) - (b.escalationOrder || 1))
                const toContact = (h, showPhone) => ({
                    id: h.id,
                    name: h.name,
                    phone: showPhone ? (h.phone || null) : null,
                    escalationOrder: h.escalationOrder || 1,
                    receivesApprovals: Boolean(h.receivesApprovals),
                    isLocationHead: Boolean(h.isLocationHead),
                })
                const isGuard = scope.guardSiteIds.includes(location.site) && !scope.isAdmin && !scope.adminSiteIds.includes(location.site)
                if (!isGuard) return hosts.map(h => toContact(h, true))
                // the guard may call once the host did not answer: escalated past level 1, or no_response lately
                const recent = new Date(Date.now() - NO_RESPONSE_CALL_WINDOW_MS).toISOString()
                const [escalatedPending, recentNoResponse] = await Promise.all([
                    find('Visit', { hostLocation: { id: location.id }, status: VISIT_STATUS.PENDING, escalationLevel_gt: 1, deletedAt: null }),
                    find('Visit', { hostLocation: { id: location.id }, status: VISIT_STATUS.NO_RESPONSE, updatedAt_gte: recent, deletedAt: null }),
                ])
                const escalated = [...escalatedPending, ...recentNoResponse]
                // guards can't read Host.phone through the list API; this service decides
                return hosts.map(h => toContact(h, escalated.length > 0))
            },
        },
    ],
    mutations: [
        {
            access: true,
            schema: 'createVisitRequest(data: CreateVisitRequestInput!): Visit!',
            doc: { summary: 'Guard registers a visitor at the gate and asks the hosts. Idempotent on clientRequestId' },
            resolver: async (parent, { data }, context) => {
                const { gateId, hostLocationId, visitorName, visitorPhone, purpose, note, photo, clientRequestId } = data
                const { gate, site, device } = await requireGateOperator(context, gateId, CREATE_OP)
                if (!String(visitorName || '').trim()) throw invalid(context, CREATE_OP, 'visitorName is required', ['data', 'visitorName'])

                if (clientRequestId) {
                    const [existing] = await find('Visit', { gate: { id: gate.id }, clientRequestId, deletedAt: null })
                    if (existing) return existing
                }
                const location = await getLive('HostLocation', hostLocationId)
                if (!location || location.site !== site.id) throw notFound(context, CREATE_OP, 'HostLocation', ['data', 'hostLocationId'])

                const timeoutMs = (site.approvalTimeoutSec || 45) * 1000
                const created = await utils().Visit.create(context, {
                    ...DV_SENDER,
                    gate: { connect: { id: gate.id } },
                    hostLocation: { connect: { id: location.id } },
                    visitorName: visitorName.trim(),
                    visitorPhone: visitorPhone || null,
                    purpose,
                    note: note || null,
                    ...(photo ? { photo } : {}),
                    status: VISIT_STATUS.PENDING,
                    escalationLevel: 1,
                    nextEscalationAt: new Date(Date.now() + timeoutMs).toISOString(),
                    ...(device ? { createdByDevice: { connect: { id: device.id } } } : {}),
                    clientRequestId: clientRequestId || null,
                })
                const visit = await getById('Visit', created.id)

                const firstLevel = await firstLevelHosts(site, location.id)
                if (firstLevel.length) await askHosts(site, visit, firstLevel)
                await publishVisit(site, visit, EVENT_TYPE.VISIT_CREATED)
                await integrations.enqueueEscalation(visit.id, timeoutMs)
                return visit
            },
        },
        {
            access: true,
            schema: 'decideVisitRequest(data: DecideVisitRequestInput!): Visit!',
            doc: { summary: 'A host approves, denies or asks to leave at gate. The first decision wins' },
            resolver: async (parent, { data }, context) => {
                const { visitId, decision } = data
                if (!Object.values(VISIT_DECISION).includes(decision)) throw invalid(context, DECIDE_OP, 'Unknown decision', ['data', 'decision'])
                const visit = await getLive('Visit', visitId)
                if (!visit) throw notFound(context, DECIDE_OP, 'Visit', ['data', 'visitId'])
                const host = await requireHostAt(context, visit.hostLocation, DECIDE_OP, { hidden: { what: 'Visit', variable: ['data', 'visitId'] } })

                const alreadyDecided = (current) => gateError(context, {
                    ...DECIDE_OP,
                    type: ERROR_TYPES.ALREADY_DECIDED,
                    message: `This visit is already ${current.status}`,
                    data: { status: current.status, decidedBy: current.decidedBy || null },
                })

                const outcome = await withVisitLock(visit.id, async () => {
                    const current = await getById('Visit', visit.id)
                    if (current.status !== VISIT_STATUS.PENDING) throw alreadyDecided(current)
                    await utils().Visit.update(context, visit.id, {
                        ...DV_SENDER,
                        status: DECISION_TO_STATUS[decision],
                        decidedBy: { connect: { id: host.id } },
                        decidedAt: new Date().toISOString(),
                        nextEscalationAt: null,
                    })
                    return await getById('Visit', visit.id)
                })
                if (outcome.locked) throw alreadyDecided(await getById('Visit', visit.id))

                const decided = outcome.result
                const { gate, site } = await loadGateWithSite(decided.gate)
                if (decided.status === VISIT_STATUS.APPROVED) {
                    await createEntry(context, {
                        site, gate, kind: ENTRY_KIND.VISIT, sourceId: decided.id, personName: decided.visitorName, hostLocationId: decided.hostLocation,
                    })
                }
                await publishVisit(site, decided)
                return decided
            },
        },
        {
            access: true,
            schema: 'cancelVisitRequest(data: CancelVisitRequestInput!): Visit!',
            doc: { summary: 'The guard cancels a pending visit (visitor left)' },
            resolver: async (parent, { data }, context) => {
                const visit = await getLive('Visit', data.visitId)
                if (!visit) throw notFound(context, CANCEL_OP, 'Visit', ['data', 'visitId'])
                const { site } = await requireGateOperator(context, visit.gate, CANCEL_OP)
                const outcome = await withVisitLock(visit.id, async () => {
                    const current = await getById('Visit', visit.id)
                    if (current.status !== VISIT_STATUS.PENDING) {
                        throw gateError(context, { ...CANCEL_OP, type: ERROR_TYPES.ALREADY_DECIDED, message: `This visit is already ${current.status}`, data: { status: current.status } })
                    }
                    await utils().Visit.update(context, visit.id, { ...DV_SENDER, status: VISIT_STATUS.CANCELLED, nextEscalationAt: null })
                    return await getById('Visit', visit.id)
                })
                if (outcome.locked) {
                    const current = await getById('Visit', visit.id)
                    throw gateError(context, { ...CANCEL_OP, type: ERROR_TYPES.ALREADY_DECIDED, message: `This visit is already ${current.status}`, data: { status: current.status } })
                }
                await publishVisit(site, outcome.result)
                return outcome.result
            },
        },
    ],
})

module.exports = { VisitService }
