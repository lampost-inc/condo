# Society app P0 build: how this branch is organised

Plans (the source for scope): "Condo-based society app: P0 build plan" and
"24-hour multi-agent build: Condo P0 society app" (Claude Docs). This file records
how the build is actually split in this repository, and the decisions taken when
the work started (14 Dec 2026).

## Decisions

1. **Integration branch:** `society/main`. Each agent works on `agent/<id>` in its own
   git worktree and the lead merges into `society/main` at the gates.
2. **Contract first:** `contracts/schema.graphql` (v1), `contracts/events.md`,
   `contracts/terms/*.json`. After G1 only the lead changes them, additively.
3. **Neutral names** in code and API (Site, HostLocation, Host, Visit, Pass,
   RegularVisitor, Attendance, Delivery, EntryLog). Words on screen come from the
   terminology packs. A site has `siteType: society | factory`.
4. **Gate service** = `apps/gate`, a Keystone 5 app created from Condo's own
   `@app/miniapp` template (use `yarn createapp` / copy the template). It has its own
   database and tables and stores Condo IDs as plain references. The staff admin
   screens live in the same app's Next pages (`apps/gate/pages/admin/*`) rather than a
   separate `apps/gate-admin`, so they share models and access rules.
5. **Mobile** = `mobile/` at the repository root, **outside the yarn workspaces**, with
   its own `package.json` and `package-lock.json` (npm). React Native / Expo would
   otherwise be pulled into Condo's shared lockfile and lint rules. One Expo codebase,
   two variants chosen by `APP_VARIANT=resident|guard`.
6. **Condo client** = `packages/condo-client`: plain TypeScript + `fetch`, no Node-only
   imports, so the Gate service and the mobile app can both use it.
7. **Mock server** = `contracts/mock-server`: in-memory implementation of the contract
   (stateful: visits move through statuses, passes verify, etc.) so the apps can be
   built before the real Gate service runs. Own `package.json`, outside workspaces.
8. **Out of this run:** store accounts, signing and uploads; real push keys (code reads
   them from env and logs instead of sending when absent); real SMS; factory-only P1
   features.

## Ownership

| ID | Agent | Owns | Delivers |
| --- | --- | --- | --- |
| L | Lead | `contracts/`, `docs/plan/`, merges | Contract, gates, integration |
| W1 | Gate backend | `apps/gate` except the folders W2 and W7 own | Keystone models, access rules, custom mutations, auth exchange, migrations, schema tests |
| W2 | Live, jobs, push | `apps/gate/domains/gate/realtime/`, `.../tasks/`, `.../push/` | WebSocket + Redis pub/sub, escalation and expiry jobs, push sender (FCM HTTP v1, APNs) |
| W3 | Condo client | `packages/condo-client/` | Typed client: Condo sign-in (phone + SMS code), current user, resident → units, Guard role check, tickets, news, device registration |
| W4 | Mobile shell + Resident | `mobile/` except `mobile/src/guard/` | Expo app, both variants, auth, navigation, push registration, API layer, all Resident screens |
| W5 | Guard app | `mobile/src/guard/` | Guard screens, offline snapshot cache + sync queue |
| W6 | QA + mock server | `contracts/mock-server/`, `tests/` | Stateful mock server, contract tests, end-to-end flow scripts |
| W7 | Admin screens | `apps/gate/pages/admin/`, `apps/gate/domains/gate/components/admin/` | Gates, guard devices, regular-visitor registry, logs, CSV export |

Interfaces between W1 and W2 (W1 calls these; W2 implements them):

```js
// apps/gate/domains/gate/realtime/index.js
publishSiteEvent(siteId, { type, data, hostLocationIds })  // -> Promise<void>
// apps/gate/domains/gate/push/index.js
sendPush({ userIds, kind, title, body, data })              // -> Promise<{ sent, skipped }>
// apps/gate/domains/gate/tasks/index.js
// exports Bull tasks: escalateVisitTask(visitId), expirePassesTask(), dailyAttendanceSummaryTask()
```

## Rules for every agent

- Work only in your folders and your worktree; need something elsewhere → write it in
  your final report (the lead routes it). Never edit `contracts/`.
- Follow the repo's `AGENTS.md` code style (4 spaces, no semicolons, single quotes,
  import order). Commit messages: `feat(gate): DOMA-0000 <what>` style is fine with
  `SOC-<n>` as the task number, e.g. `feat(gate): SOC-1 visit models`.
- Tests are part of done. Never delete or skip someone else's tests.
- No secrets in code. Env names: `FIREBASE_SERVICE_ACCOUNT_JSON`, `APNS_KEY_P8`,
  `APNS_KEY_ID`, `APNS_TEAM_ID`, `APNS_BUNDLE_IDS`, `CONDO_API_URL`, `GATE_JWT_SECRET`.

## Gates

| Gate | Check |
| --- | --- |
| G1 | Contract v1 committed (done) |
| G2 | Gate service migrates and its schema tests pass; mock server passes contract tests; both app variants start against the mock |
| G3 | Visitor flow end to end against the real Gate service: guard creates → host approves → guard sees it (WebSocket) |
| G4 | All six P0 flows pass the end-to-end scripts on a society seed and a factory seed |

## Local environment in the build workspace

- Node 24: `export PATH=/home/claude/tools/bin:$PATH` (node 24 + yarn 4.17).
- PostgreSQL 16 on 127.0.0.1:5432 (user `postgres` / `postgres`), Redis on 6379.
- Condo dependencies are installed at the repo root; `package.json` carries a local-only
  `resolutions.xlsx` override (cdn.sheetjs.com is not reachable here). Do not commit it.
