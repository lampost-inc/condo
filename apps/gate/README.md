# Gate service (`@app/gate`)

The visitor-management service of the society / factory app: visitor approval, guest passes,
daily help (contract workers), parcels, the inside list and the guard's offline snapshot.
A Keystone 5 + Next app built from Condo's mini-app template. Contract: `contracts/schema.graphql`,
`contracts/events.md`. Plan: `docs/plan/society-build.md`.

## Run

```bash
export PATH=/home/claude/tools/bin:$PATH          # node 24 + yarn 4.17 in the build workspace
cp apps/gate/.env.example apps/gate/.env           # then fill DATABASE_URL, COOKIE_SECRET, GATE_JWT_SECRET, DATA_ENCRYPTION_*
createdb local-gate
yarn workspace @app/gate migrate
yarn workspace @app/gate dev                       # API on SERVER_URL (local: http://localhost:4040)
yarn workspace @app/gate worker                    # escalation, pass clean-up, attendance summaries (worker.js)
```

Endpoints:

| Path | What |
| --- | --- |
| `POST /admin/api` | The gate GraphQL API (Keystone). Mobile apps and tests use this. |
| `GET /ws` | Live events (WebSocket, see `domains/gate/realtime/README.md`). |
| `POST /graphql` | Stitched gate + Condo schema for the Next pages. |
| `/admin/*` | Staff admin pages (site admins). |

Auth: `Authorization: Bearer <token>` where the token comes from `authenticateWithCondoToken`
(resident, with a Condo token) or `guardDutyLogin` (shared guard phone, gate PIN). It is one
HS256 JWT (`GATE_JWT_SECRET`) in the realtime module's format, valid for the WebSocket too; it
carries the Keystone session so the GraphQL API accepts it (`utils/serverSchema/tokens.js`).
Staff can also sign in with email + password (`authenticateUserWithPassword`).

## Seed

```bash
node apps/gate/bin/seed.js all        # or: society | factory
node apps/gate/bin/create-site.js '{"name":"...","siteType":"society","adminEmail":"manager@example.com"}'
```

`seed.js society`: 1 society, 2 gates with PINs, 40 flats in 2 towers, 2–3 residents per flat,
6 daily help, a site admin and a demo resident with email + password.
`seed.js factory`: 1 plant, 2 gates, 6 departments with 10 employees each (one head per
department, asked last), 10 contract workers with permits, a site admin and a demo employee.
Credentials and PINs are printed once. `create-site.js` (support only) creates a site, its first
gate + PIN, and its first SiteAdmin.

## Development sign-in (no Condo)

`authenticateWithCondoToken` accepts `demo-resident-<n>` tokens only when **both** hold:
`GATE_DEV_FAKE_CONDO=true` and `NODE_ENV` is not `production`. `@open-condo/config` treats a
missing `NODE_ENV` as production, so set `NODE_ENV=development` explicitly. In production the
flag is ignored and such tokens go to Condo like any other (`domains/gate/utils/condo.spec.js`).

```bash
cd apps/gate
NODE_ENV=development GATE_DEV_FAKE_CONDO=true node ../../bin/run-keystone-app.js   # API
NODE_ENV=development GATE_DEV_FAKE_CONDO=true PHASE=worker node worker.js           # worker
node bin/seed.js contract            # the mock's society seed (guard PIN 1234, demo-resident-1..7)
node bin/seed.js contract-factory    # the mock's factory seed (use another database)
```

Run seeds and the app from `apps/gate` so its `.env` is read. Redis must have more than 40
databases (`REDIS_URL` uses index 40), as Condo's `docker compose` Redis does (`--databases 64`);
with the default 16 the worker's queue and the live channel fail to select their database.
`.seed-ids.*.json` (mock id → real UUID, for the contract tests) is machine-specific and ignored by git.

## Test

```bash
cd apps/gate
TESTS_FAKE_CLIENT_MODE=true npx jest                      # all projects
TESTS_FAKE_CLIENT_MODE=true npx jest --selectProjects schema   # Keystone schema tests (database)
npx jest --selectProjects main admin                      # unit specs (realtime, push, tasks, admin helpers)
```

Schema tests run against `DATABASE_URL` with the real app in-process. They need an admin user:
`DEFAULT_TEST_ADMIN_IDENTITY` / `DEFAULT_TEST_ADMIN_SECRET` in `.env`, created with
`node bin/create-user.js <email> '{"password":"...","isAdmin":true}'`.

## Layout

| Path | Owner | What |
| --- | --- | --- |
| `domains/gate/schema/*.js` | W1 | Models (Site, Gate, GuardDevice, GuardPin, HostLocation, Host, Visit, Pass, RegularVisitor, Attendance, Delivery, EntryLog, PushDevice, SiteAdmin) and services |
| `domains/gate/access/` | W1 | Access rules, all built on `rules.js` + `utils/serverSchema/scope.js` |
| `domains/gate/utils/` | W1 | Business logic (`serverSchema/gate.js`), codes and hashes, terms, Condo adapter, integrations shim |
| `domains/gate/realtime`, `tasks`, `push` | W2 | WebSocket + Redis, escalation and cron tasks, FCM/APNs |
| `pages/admin`, `domains/gate/components/admin`, `domains/gate/hooks/admin` | W7 | Admin screens |

## Where this differs from contracts/schema.graphql v1

- List queries and generic CRUD are Keystone's: `allVisits(where: VisitWhereInput)` etc. take
  Keystone's richer where inputs. `allHostLocations(siteId, search)` from the contract is
  `allHostLocations(where: { site: { id }, name_contains_i: search }, first)`.
- `createRegularVisitor` / `updateRegularVisitor` are Keystone's generated mutations:
  `data: { dv: 1, sender: { dv: 1, fingerprint }, site: { connect: { id } }, hostLocations: { connect: [{ id }] }, name, role, ... }`.
  `accessCode` and `qrToken` are generated. Every generated mutation needs `dv` and `sender`.
- Enum types are Keystone's names (`VisitStatusType`, `VisitPurposeType`, `PassKindType`, ...);
  values match the contract. Date-times are ISO strings. `Pass.recurrence` and
  `OfflinePass.recurrence` are JSON with the contract's shape.
- `hostsForLocation` returns `[HostContact!]!` (`id name phone escalationOrder receivesApprovals isLocationHead`),
  not full Host rows: guards get `phone` only once a visit there escalated past level 1 or
  ended `no_response` in the last 30 minutes.
- Guards can't read `Host.phone`, `Pass.code/qrToken`, `RegularVisitor.accessCode/qrToken` or
  `Delivery.collectionOtp` through the list API (selecting them returns an access error).
- `File` is Keystone's file type (`photo { publicUrl }`).
- Extra fields: `Site.isAdministeredByMe`, `EntryLog.site`, `EntryLog.exitClientRequestId`,
  `Delivery.clientRequestId`, `User.phone`, `User.condoUserId`.

## Running the test suites yourself: two gotchas

- **Test users:** `yarn workspace @app/gate test` needs the default test user and admin from
  `apps/gate/.env` (`DEFAULT_TEST_USER_IDENTITY` / `DEFAULT_TEST_ADMIN_IDENTITY`), which
  `node bin/prepare.js -f gate` creates. A database that was only migrated fails most schema tests.
- **Ports:** don't run a test server on port 4045: it's on Node's fetch blocked-port list, so
  every request from the contract tests fails with "bad port". 4040–4044 and 4046+ are fine.
