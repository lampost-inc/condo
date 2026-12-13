/**
 * Gate background tasks (Bull, through Condo's task helpers).
 *
 *   escalateVisitTask.applyAsync([visitId], undefined, { delay: ms })   one escalation step
 *   expirePassesTask      cron 03:15 UTC daily   pass retention clean-up
 *   dailyAttendanceSummaryTask  cron hourly :05  20:00 site-time summary to hosts
 *
 * Register in apps/gate/index.js:  const tasks = () => [require('@gate/domains/gate/tasks')]
 */
const { createCronTask, createTask } = require('@open-condo/keystone/tasks')

const integrations = require('@gate/domains/gate/utils/integrations')

const { runEscalation } = require('./escalation')
const { dailyAttendanceSummary, expirePasses } = require('./housekeeping')
const repo = require('./repo')

function termsFor (siteType) {
    return require('@gate/domains/gate/utils/terms').termsFor(siteType)
}

async function escalateVisit (visitId) {
    return await runEscalation(visitId, {
        repo,
        publishSiteEvent: (siteId, event) => integrations.publishSiteEvent(siteId, event),
        sendPush: (push) => integrations.sendPush(push),
        scheduleEscalation: (id, delayMs) => integrations.enqueueEscalation(id, delayMs),
    })
}

async function expireGatePasses () {
    return await expirePasses({ repo })
}

async function sendDailyAttendanceSummary () {
    return await dailyAttendanceSummary({ repo, sendPush: (push) => integrations.sendPush(push), termsFor })
}

module.exports = {
    escalateVisitTask: createTask('escalateVisitTask', escalateVisit),
    expirePassesTask: createCronTask('expirePassesTask', '15 3 * * *', expireGatePasses),
    dailyAttendanceSummaryTask: createCronTask('dailyAttendanceSummaryTask', '5 * * * *', sendDailyAttendanceSummary),
}
