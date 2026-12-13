/**
 * Data access for the gate tasks, through the generated server utils (sudo context).
 * Kept in one module so model changes only touch this file. Owner: W2, adjustable by W1.
 */
const { getSchemaCtx } = require('@open-condo/keystone/schema')

const DV_SENDER = { dv: 1, sender: { dv: 1, fingerprint: 'gate-tasks' } }

function schema () {
    return require('@gate/domains/gate/utils/serverSchema')
}

function context () {
    return getSchemaCtx('Visit').keystone
}

const VISIT_FIELDS = 'id status escalationLevel nextEscalationAt visitorName visitorPhone purpose note decidedAt createdAt updatedAt ' +
    'gate { id name site { id siteType maxEscalationLevel approvalTimeoutSec timezone } } hostLocation { id name }'
const HOST_FIELDS = 'id user { id } escalationOrder receivesApprovals isLocationHead'
const SITE_FIELDS = 'id name siteType timezone visitorDataRetentionDays maxEscalationLevel approvalTimeoutSec'

function flattenVisit (visit) {
    return { ...visit, gate: visit.gate && visit.gate.id }
}

const repo = {
    /** Visit with its site, gate, host location and the location's hosts. */
    async getVisitContext (visitId) {
        const { Visit, Host } = schema()
        const ctx = context()
        const visit = await Visit.getOne(ctx, { id: visitId, deletedAt: null }, VISIT_FIELDS)
        if (!visit) return null
        const hosts = await Host.getAll(ctx, { hostLocation: { id: visit.hostLocation.id }, deletedAt: null }, HOST_FIELDS)
        return {
            visit: flattenVisit(visit),
            site: visit.gate.site,
            gate: { id: visit.gate.id, name: visit.gate.name },
            hostLocation: visit.hostLocation,
            hosts: hosts.map(h => ({ ...h, user: h.user && h.user.id })),
        }
    },

    /**
     * Applies an escalation change only if the visit is still pending.
     * NOTE: read-then-write, not atomic; a decision landing in the same instant wins on
     * its next write, because decideVisitRequest always sets status.
     */
    async updateVisit (visitId, patch) {
        const { Visit } = schema()
        const ctx = context()
        const current = await Visit.getOne(ctx, { id: visitId, deletedAt: null }, 'id status')
        if (!current || current.status !== 'pending') return null
        const updated = await Visit.update(ctx, visitId, { ...DV_SENDER, ...patch }, VISIT_FIELDS)
        return flattenVisit(updated)
    },

    async listSites () {
        const { Site } = schema()
        return await Site.getAll(context(), { deletedAt: null }, SITE_FIELDS)
    },

    async softDeletePassesEndedBefore (siteId, before) {
        const { Pass } = schema()
        const ctx = context()
        const old = await Pass.getAll(ctx, { hostLocation: { site: { id: siteId } }, validTo_lt: before.toISOString(), deletedAt: null }, 'id', { first: 500 })
        if (!old.length) return 0
        await Pass.softDeleteMany(ctx, old.map(p => p.id), 'id', DV_SENDER)
        return old.length
    },

    async listRegularVisitors (siteId) {
        const { RegularVisitor } = schema()
        const rows = await RegularVisitor.getAll(context(), { site: { id: siteId }, isActive: true, deletedAt: null },
            'id name role entryAlertsEnabled isActive hostLocations { id }')
        return rows.map(rv => ({ ...rv, hostLocationIds: (rv.hostLocations || []).map(h => h.id) }))
    },

    async listAttendances (siteId, start, end) {
        const { Attendance } = schema()
        const rows = await Attendance.getAll(context(), {
            regularVisitor: { site: { id: siteId } }, inAt_gte: start.toISOString(), inAt_lt: end.toISOString(), deletedAt: null,
        }, 'id inAt outAt regularVisitor { id }')
        return rows.map(a => ({ ...a, regularVisitor: a.regularVisitor && a.regularVisitor.id }))
    },

    async listHostUsers (hostLocationIds) {
        if (!hostLocationIds.length) return []
        const { Host } = schema()
        const rows = await Host.getAll(context(), { hostLocation: { id_in: hostLocationIds }, deletedAt: null }, 'id user { id } hostLocation { id }')
        return rows.map(h => ({ user: h.user && h.user.id, hostLocation: h.hostLocation && h.hostLocation.id }))
    },
}

module.exports = repo
