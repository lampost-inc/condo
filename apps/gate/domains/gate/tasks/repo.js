/**
 * Data access for the gate tasks, through the generated server utils (sudo context).
 * Kept in one module so model changes only touch this file. Owner: W2, adjustable by W1.
 */
const { getDatabaseAdapter } = require('@open-condo/keystone/databaseAdapters/utils')
const { getLogger } = require('@open-condo/keystone/logging')
const { getSchemaCtx } = require('@open-condo/keystone/schema')

const logger = getLogger()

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

    /** Every live site (the generated getAll returns only its first page, so read through the adapter). */
    async listSites () {
        const { find } = require('@open-condo/keystone/schema')
        const sites = await find('Site', { deletedAt: null })
        return sites.map(({ id, name, siteType, timezone, visitorDataRetentionDays, maxEscalationLevel, approvalTimeoutSec }) => (
            { id, name, siteType, timezone, visitorDataRetentionDays, maxEscalationLevel, approvalTimeoutSec }))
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

/* ------------------------------------------------------------------ retention (knex: main and history tables) */

function knex () {
    return getDatabaseAdapter(context()).knex
}

const ANONYMOUS_PERSON = 'Visitor'
const PURGED_ENTRY_KINDS = ['visit', 'pass', 'delivery']

/** Sets `patch` on the rows and on their history records, in one transaction. */
async function patchWithHistory (trx, table, ids, patch) {
    if (!ids.length) return 0
    await trx(table).whereIn('id', ids).update(patch)
    await trx(`${table}HistoryRecord`).whereIn('history_id', ids).update(patch)
    return ids.length
}

async function deleteFiles (files) {
    if (!files.length) return 0
    const { photoFileAdapter } = require('@gate/domains/gate/utils/files')
    let deleted = 0
    for (const file of files) {
        try {
            if (typeof photoFileAdapter.delete === 'function') {
                await photoFileAdapter.delete(file)
                deleted++
            }
        } catch (err) {
            logger.warn({ msg: 'retention: could not delete a photo file', err, data: { filename: file && file.filename } })
        }
    }
    return deleted
}

repo.purgeVisitorDataBefore = async function purgeVisitorDataBefore (siteId, before) {
    const db = knex()
    const cutoff = before.toISOString()
    const files = []
    const result = await db.transaction(async (trx) => {
        // visitor requests closed before the cutoff (deleted rows too: they still hold the data)
        const visits = await trx('Visit as v').join('Gate as g', 'g.id', 'v.gate')
            .where('g.site', siteId).whereNot('v.status', 'pending').where('v.createdAt', '<', cutoff)
            .where(q => q.whereNotNull('v.visitorPhone').orWhereNotNull('v.photo'))
            .select('v.id', 'v.photo')
        visits.forEach(v => v.photo && files.push(v.photo))

        const deliveries = await trx('Delivery as d').join('Gate as g', 'g.id', 'd.gate')
            .where('g.site', siteId).whereNot('d.status', 'at_gate').where('d.receivedAt', '<', cutoff).whereNotNull('d.photo')
            .select('d.id', 'd.photo')
        deliveries.forEach(d => d.photo && files.push(d.photo))

        const entries = await trx('EntryLog').where('site', siteId).whereIn('kind', PURGED_ENTRY_KINDS)
            .where('inAt', '<', cutoff).whereNot('personName', ANONYMOUS_PERSON).select('id')

        const passes = await trx('Pass as p').join('HostLocation as l', 'l.id', 'p.hostLocation')
            .where('l.site', siteId).where('p.validTo', '<', cutoff).whereNotNull('p.visitorPhone').select('p.id')

        return {
            visits: await patchWithHistory(trx, 'Visit', visits.map(v => v.id), { visitorPhone: null, photo: null }),
            deliveries: await patchWithHistory(trx, 'Delivery', deliveries.map(d => d.id), { photo: null }),
            entries: await patchWithHistory(trx, 'EntryLog', entries.map(e => e.id), { personName: ANONYMOUS_PERSON }),
            passes: await patchWithHistory(trx, 'Pass', passes.map(p => p.id), { visitorPhone: null }),
        }
    })
    // files go only after the rows stopped pointing at them
    result.files = await deleteFiles(files)
    return result
}

repo.expireHouseholdInvitesBefore = async function expireHouseholdInvitesBefore (now) {
    const { HouseholdInvite } = schema()
    const ctx = context()
    let expired = 0
    for (;;) {
        const stale = await HouseholdInvite.getAll(ctx, { status: 'pending', expiresAt_lt: now.toISOString(), deletedAt: null }, 'id', { first: 100 })
        if (!stale.length) return expired
        for (const invite of stale) await HouseholdInvite.update(ctx, invite.id, { ...DV_SENDER, status: 'expired' })
        expired += stale.length
    }
}

module.exports = repo
