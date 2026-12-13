/**
 * Visit escalation: who is asked at each level, and what happens when a level times out.
 * Pure logic with injected dependencies; tasks/index.js wires it to Condo.
 *
 * Levels
 *   society: hosts who receive approvals, grouped by escalationOrder (1 first):
 *            the primary resident, then other household members, ...
 *   factory: the employee's escalation groups, then the department head(s) as the
 *            last level; after that the visit is no_response and the guard calls
 *            reception.
 *   At most site.maxEscalationLevel levels.
 */
const VISIT_PENDING = 'pending'
const VISIT_NO_RESPONSE = 'no_response'
const FACTORY = 'factory'
const EARLY_TOLERANCE_MS = 1000

function groupByOrder (hosts) {
    const byOrder = new Map()
    for (const host of hosts) {
        const order = Number.isInteger(host.escalationOrder) ? host.escalationOrder : 1
        if (!byOrder.has(order)) byOrder.set(order, [])
        byOrder.get(order).push(host)
    }
    return [...byOrder.keys()].sort((a, b) => a - b).map(order => byOrder.get(order))
}

/**
 * @param {{ siteType: string, maxEscalationLevel: number }} site
 * @param {Array<{ id, user?, escalationOrder, receivesApprovals, isLocationHead, deletedAt? }>} hosts  hosts of the visit's location
 * @returns {Array<Array<object>>} levels[0] is level 1
 */
function escalationLevels (site, hosts) {
    const max = Math.max(1, Number(site.maxEscalationLevel) || 1)
    const asked = (hosts || []).filter(h => h && h.receivesApprovals !== false && !h.deletedAt)
    if (site.siteType === FACTORY) {
        const heads = asked.filter(h => h.isLocationHead)
        const others = groupByOrder(asked.filter(h => !h.isLocationHead))
        if (!heads.length) return others.slice(0, max)
        if (!others.length) return [heads]
        return [...others.slice(0, max - 1), heads]
    }
    return groupByOrder(asked).slice(0, max)
}

/** Hosts asked at a level (1-based); [] when there is no such level. */
function hostsForLevel (site, hosts, level) {
    return escalationLevels(site, hosts)[level - 1] || []
}

/**
 * Decide what a fired escalation timer should do.
 * @returns {{ action: 'none', reason: string }
 *         | { action: 'wait', delayMs: number }
 *         | { action: 'escalate', level: number, hosts: object[], nextEscalationAt: Date }
 *         | { action: 'no_response' }}
 */
function planEscalation ({ visit, site, hosts, now }) {
    if (!visit) return { action: 'none', reason: 'not_found' }
    if (visit.status !== VISIT_PENDING) return { action: 'none', reason: 'decided' }
    const at = now.getTime()
    if (visit.nextEscalationAt) {
        const due = new Date(visit.nextEscalationAt).getTime()
        if (due - at > EARLY_TOLERANCE_MS) return { action: 'wait', delayMs: due - at }
    }
    const level = (Number(visit.escalationLevel) || 1) + 1
    const next = hostsForLevel(site, hosts, level)
    if (!next.length) return { action: 'no_response' }
    const timeoutMs = Math.max(5, Number(site.approvalTimeoutSec) || 45) * 1000
    return { action: 'escalate', level, hosts: next, nextEscalationAt: new Date(at + timeoutMs) }
}

/**
 * Run one escalation step for a visit.
 * @param {string} visitId
 * @param {object} deps
 * @param {{ getVisitContext(visitId): Promise<{ visit, site, hosts, hostLocation, gate } | null>,
 *           updateVisit(visitId, patch): Promise<object|null> }} deps.repo
 * @param {(siteId, event) => Promise} deps.publishSiteEvent
 * @param {(push) => Promise} deps.sendPush
 * @param {(visitId, delayMs) => Promise} deps.scheduleEscalation
 * @param {(visit, ctx) => object} [deps.serializeVisit]   contract shape for live events
 * @param {() => Date} [deps.now]
 * @returns {Promise<object>} the plan that was carried out
 */
async function runEscalation (visitId, deps) {
    const { repo, publishSiteEvent, sendPush, scheduleEscalation, serializeVisit = defaultSerializeVisit, now = () => new Date() } = deps
    const ctx = await repo.getVisitContext(visitId)
    if (!ctx) return { action: 'none', reason: 'not_found' }
    const { visit, site, hosts } = ctx
    const plan = planEscalation({ visit, site, hosts, now: now() })

    if (plan.action === 'wait') {
        await scheduleEscalation(visitId, plan.delayMs)
        return plan
    }

    if (plan.action === 'no_response') {
        const updated = await repo.updateVisit(visitId, { status: VISIT_NO_RESPONSE, nextEscalationAt: null })
        if (!updated) return { action: 'none', reason: 'decided' }
        await publishSiteEvent(site.id, {
            type: 'visit.updated',
            data: serializeVisit(updated, ctx),
            hostLocationIds: [ctx.hostLocation.id],
        })
        return plan
    }

    if (plan.action === 'escalate') {
        const updated = await repo.updateVisit(visitId, { escalationLevel: plan.level, nextEscalationAt: plan.nextEscalationAt.toISOString() })
        if (!updated) return { action: 'none', reason: 'decided' }
        const visitData = serializeVisit(updated, ctx)
        const hostIds = plan.hosts.map(h => h.id)
        await sendPush({
            userIds: plan.hosts.map(h => h.user).filter(Boolean),
            kind: 'visit_approval',
            title: 'Visitor still waiting at the gate',
            body: approvalBody(updated, ctx),
            data: { visitId, level: plan.level },
        })
        await publishSiteEvent(site.id, {
            type: 'visit.escalated',
            data: { visit: visitData, level: plan.level, hostIds },
            hostLocationIds: [ctx.hostLocation.id],
        })
        await scheduleEscalation(visitId, plan.nextEscalationAt.getTime() - now().getTime())
        return plan
    }

    return plan
}

function approvalBody (visit, { hostLocation }) {
    const purpose = visit.purpose && visit.purpose !== 'guest' ? ` (${visit.purpose})` : ''
    return `${visit.visitorName} for ${hostLocation.name}${purpose}. Approve, deny or leave at gate.`
}

function defaultSerializeVisit (visit, { gate, hostLocation }) {
    return {
        id: visit.id,
        status: visit.status,
        escalationLevel: visit.escalationLevel,
        nextEscalationAt: visit.nextEscalationAt || null,
        visitorName: visit.visitorName,
        visitorPhone: visit.visitorPhone || null,
        purpose: visit.purpose,
        note: visit.note || null,
        gate: gate ? { id: gate.id, name: gate.name } : { id: visit.gate },
        hostLocation: { id: hostLocation.id, name: hostLocation.name },
        decidedAt: visit.decidedAt || null,
        createdAt: visit.createdAt,
        updatedAt: visit.updatedAt,
    }
}

module.exports = {
    escalationLevels,
    hostsForLevel,
    planEscalation,
    runEscalation,
    serializeVisit: defaultSerializeVisit,
}
