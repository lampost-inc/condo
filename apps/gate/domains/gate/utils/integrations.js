/**
 * Calls into W2's realtime, push and task modules. Those modules live in
 * domains/gate/{realtime,push,tasks}; until they exist (or when they fail), the
 * gate keeps working and only logs what it would have sent.
 * Tests replace these functions with spies via jest.spyOn(integrations, ...).
 */
const { getLogger } = require('@open-condo/keystone/logging')

const logger = getLogger('gate-integrations')

function optionalRequire (path) {
    try {
        return require(path)
    } catch (err) {
        if (err && err.code === 'MODULE_NOT_FOUND' && String(err.message).includes(path)) return null
        throw err
    }
}

function realtime () { return optionalRequire('@gate/domains/gate/realtime') }
function push () { return optionalRequire('@gate/domains/gate/push') }
function tasks () { return optionalRequire('@gate/domains/gate/tasks') }

async function safely (what, fn) {
    try {
        return await fn()
    } catch (err) {
        logger.error({ msg: `gate integration failed: ${what}`, err })
        return null
    }
}

const integrations = {
    /** publishSiteEvent(siteId, { type, data, hostLocationIds }) */
    async publishSiteEvent (siteId, event) {
        const mod = realtime()
        if (!mod || typeof mod.publishSiteEvent !== 'function') {
            logger.info({ msg: 'realtime not available, event not published', entityId: siteId, entity: 'Site', data: { type: event.type } })
            return null
        }
        return await safely('publishSiteEvent', () => mod.publishSiteEvent(siteId, event))
    },

    /** sendPush({ userIds, kind, title, body, data }) */
    async sendPush (message) {
        const mod = push()
        if (!mod || typeof mod.sendPush !== 'function') {
            logger.info({ msg: 'push not available, push not sent', count: (message.userIds || []).length, data: { kind: message.kind } })
            return { sent: 0, skipped: (message.userIds || []).length }
        }
        return await safely('sendPush', () => mod.sendPush(message))
    },

    /** Runs escalateVisitTask(visitId) after delayMs. */
    async enqueueEscalation (visitId, delayMs) {
        const mod = tasks()
        const task = mod && mod.escalateVisitTask
        if (!task || typeof task.applyAsync !== 'function') {
            logger.info({ msg: 'tasks not available, escalation not scheduled', entityId: visitId, entity: 'Visit' })
            return null
        }
        return await safely('enqueueEscalation', () => task.applyAsync([visitId], undefined, { delay: Math.max(0, delayMs) }))
    },
}

module.exports = integrations
