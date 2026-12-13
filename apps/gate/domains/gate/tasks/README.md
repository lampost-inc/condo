# Gate background tasks

Owner: W2. Logic is pure and tested (`escalation.js`, `housekeeping.js`); `repo.js` is the
only file that touches the database (generated server utils, sudo context); `index.js`
registers the Bull tasks and calls out through `utils/integrations`.

| task | when | does |
| --- | --- | --- |
| `escalateVisitTask(visitId)` | `applyAsync([visitId], undefined, { delay })` from createVisitRequest, then self-scheduling | if still pending and due: next level's hosts get a `visit_approval` push, `visit.escalated` is published, next step scheduled after `approvalTimeoutSec`; past the last level: `no_response` + `visit.updated` |
| `expirePassesTask` | daily 03:15 UTC | soft-deletes passes that ended more than `visitorDataRetentionDays` ago |
| `dailyAttendanceSummaryTask` | hourly at :05 | for each site in its local 20:00 hour, one `attendance_summary` push per host user |

Levels: society = hosts with `receivesApprovals`, grouped by `escalationOrder`; factory =
the same, then the department head(s) (`isLocationHead`) as the last level. At most
`maxEscalationLevel` levels. Level 1 is asked by createVisitRequest itself; use
`hostsForLevel(site, hosts, 1)` from `escalation.js` so both agree.

Wiring in apps/gate/index.js: `const tasks = () => [require('@gate/domains/gate/tasks')]`.
