# Contract 2.0: what changed from 1.x and how clients migrate

Contract 2.0 is **generated from the real Gate service** (`contracts/tools/derive-contract.js`
reads `apps/gate/schema.graphql`). It is a strict subset of the server's schema, so a query that
validates against `contracts/schema.graphql` also validates against the server. The mock server
(`contracts/mock-server`) implements exactly this file. 1.x was hand-written before the server
existed; where the two disagreed, the server's Keystone shapes won, because Keystone generates
them (list queries, where inputs, enum names, CRUD mutations, scalars).

## Endpoint and auth

| | 1.x | 2.0 | Client change |
| --- | --- | --- | --- |
| GraphQL | `POST /graphql` | `POST /admin/api` (local `http://localhost:4040/admin/api`; mock `http://localhost:4100/admin/api`, and `/graphql` still works there) | Point `EXPO_PUBLIC_GATE_URL` at `.../admin/api` |
| Live events | `/ws` | `/ws` on the same host (unchanged, see `events.md`) | none |
| Auth | `Authorization: Bearer <token>` | same; the token is one HS256 JWT valid for GraphQL and `/ws` | none |

## Types and scalars

| 1.x | 2.0 | Client change |
| --- | --- | --- |
| `DateTime`, `Date`, `Time` scalars | `String` (ISO 8601 date-time; `YYYY-MM-DD` for days; `HH:MM` inside recurrence) | Declare such variables as `String`; values unchanged |
| `enum SiteType` | `SiteSiteTypeType` | Rename in variable declarations only; values unchanged |
| `enum VisitPurpose` | `VisitPurposeType` | same |
| `enum VisitStatus` | `VisitStatusType` | same |
| `enum PassKind` | `PassKindType` | same |
| `enum RegularVisitorRole` | `RegularVisitorRoleType` | same |
| `enum DeliveryStatus` | `DeliveryStatusType` | same |
| `enum EntryKind` | `EntryLogKindType` | same |
| `enum PushPlatform` | `PushDevicePlatformType` | same |
| `enum ClientApp` | `PushDeviceAppType` | same |
| `VisitDecision`, `Role`, `PassRejectReason` | unchanged | none |
| `type PassRecurrence` on `Pass.recurrence` / `OfflinePass.recurrence` | `JSON` with the same keys `{ daysOfWeek: [1..7], fromTime: "HH:MM", toTime: "HH:MM" }` | Select `recurrence` with no sub-selection; parse it as that object. The input stays `PassRecurrenceInput` |
| `File { id publicUrl mimetype }` | Keystone `File { id publicUrl mimetype originalFilename }` | none |
| Most output fields non-null | Keystone record fields are nullable (`String`, `[Visit]`) | Treat as optional; the server fills them |
| (new) | `createdAt`, `updatedAt` on every record; `EntryLog.site`, `EntryLog.exitClientRequestId`, `Delivery.clientRequestId`, `Site.isAdministeredByMe` | optional |

## Queries

| 1.x | 2.0 | Client change |
| --- | --- | --- |
| `allVisits(where: VisitWhere, ...)` | `allVisits(where: VisitWhereInput, search, sortBy: [SortVisitsBy!], first, skip)` | Rename the variable type; `sortBy` values are like `createdAt_DESC` |
| `{ gate: { id } }` (`WhereId`) inside where inputs | `{ gate: { id } }` (`GateWhereInput`, `HostLocationWhereInput`, `SiteWhereInput`) | none in the literal; rename variable types |
| `Visit(where: WhereId!)`, `Pass(where: WhereId!)` | `Visit(where: VisitWhereUniqueInput!)`, `Pass(where: PassWhereUniqueInput!)` | Rename variable types |
| `allEntryLogs(where: { outAt_is_null: true })` | `allEntryLogs(where: { outAt: null })` | Use `outAt: null` (and `outAt_not: null` for exited) |
| `allAttendances(where: JSON)` | `allAttendances(where: AttendanceWhereInput)` with `regularVisitor`, `gate`, `inAt_gte`, `inAt_lte`, `outAt` | Use the typed input |
| `allPasses`, `allRegularVisitors`, `allDeliveries`: `*Where` | `*WhereInput` with the same field names (`hostLocation`, `isRevoked`, `validTo_gte`, `site`, `hostLocations_some`, `isActive`, `status`, `status_in`) | Rename variable types |
| `allHostLocations(siteId: ID!, search: String, first: Int)` | `allHostLocations(where: { site: { id }, name_contains_i: "a-1" }, first: 20, sortBy: [name_ASC])` | Build the where input; `name_contains_i` is the typed search |
| `hostsForLocation: [Host!]!` | `hostsForLocation: [HostContact!]!` with `id name phone escalationOrder receivesApprovals isLocationHead` | Select only those fields. Guards get `phone` only after the visit at that location escalated past level 1, or within 30 min of a `no_response` |
| `me`, `insideNow`, `offlineSnapshot`, `attendanceMonth` | unchanged shapes (dates as `String`, recurrence as `JSON`) | none |

## Mutations

| 1.x | 2.0 | Client change |
| --- | --- | --- |
| Custom actions (`authenticateWithCondoToken`, `guardDutyLogin`, `registerPushDevice`, `createVisitRequest`, `cancelVisitRequest`, `decideVisitRequest`, `createGuestPass`, `revokeGuestPass`, `verifyPass`, `checkInRegularVisitor`, `checkOutRegularVisitor`, `logDelivery`, `collectDelivery`, `markExit`) | unchanged names and input fields; enum-typed fields use the renamed enums | Rename enum types in variable declarations |
| `createRegularVisitor(data: CreateRegularVisitorInput!)` | Keystone's generated `createRegularVisitor(data: RegularVisitorCreateInput)`: `{ dv: 1, sender: { dv: 1, fingerprint: "<app id>" }, site: { connect: { id } }, hostLocations: { connect: [{ id }] }, name, phone, photo, role, permitExpiresOn, entryAlertsEnabled, isActive }` | Send `dv`, `sender` and `connect` objects; `accessCode` and `qrToken` are generated |
| `updateRegularVisitor(id, data: UpdateRegularVisitorInput!)` | `updateRegularVisitor(id, data: RegularVisitorUpdateInput)`: `{ dv: 1, sender, ... }`; replace linked locations with `hostLocations: { disconnectAll: true, connect: [...] }` | same |
| `markExit` input | `MarkExitInput { entryLogId, gateId, clientRequestId }` (1.1) | Send `clientRequestId` from the offline queue |

## Behaviour clients rely on

| Rule | Detail |
| --- | --- |
| A guard works at its own gate | A guard session acts only at the gate it signed in to (`guardDutyLogin.gateId`): `markExit`, `createVisitRequest`, `verifyPass`, check-in/out and `logDelivery` at another gate answer `FORBIDDEN` "You are not on duty at this gate". An exit by the back gate is marked by the back gate's guard |
| Passes start valid | `createGuestPass` refuses a `validTo` that is already past (`GATE_INVALID_INPUT`) |
| Overnight windows | A recurrence with `fromTime` after `toTime` (e.g. `18:00`–`09:00`) runs past midnight; the part after midnight belongs to the previous day's entry in `daysOfWeek` (a Monday-night pass works at 02:00 on Tuesday). Equal times are refused. Both ends are inclusive. Server, mock and the guard app's offline check (`mobile/src/guard/offline/siteTime.ts`) use this rule |
| Phones for guards | `hostsForLocation` gives guards phone numbers once a pending visit at that location is past level 1, or for 30 minutes after one ended `no_response` |
| Parcel events | `delivery.updated` reaches guards without `collectionOtp` and the location's hosts with it |
| Search | `allHostLocations(where: { name_contains_i })` is a plain case-insensitive substring: "a-10" finds A-101, "a10" does not |


## Field access

Guards get an access error (not `null`) if they select `Host.phone` through record queries,
`Pass.code` / `Pass.qrToken`, `RegularVisitor.accessCode` / `RegularVisitor.qrToken` or
`Delivery.collectionOtp`. Guard documents must not select them; host documents may.

## Errors

Every error carries `extensions.code` (broad) and, for gate rules, `extensions.type` (specific).
Clients branch on `type` when it is present, otherwise on `code`.

Keystone's own generated parts answer access refusals differently: reading a record you can't
see with `Visit(where: { id })` / `Pass(where: { id })`, calling `createRegularVisitor` /
`updateRegularVisitor` on someone else's data, or a guard selecting a refused field, gives an
`AccessDeniedError`: message `You do not have access to this resource`, no gate `type`
(`extensions.code` is `INTERNAL_SERVER_ERROR` on the real service). Treat that message as
`FORBIDDEN`. Lists never error: they just leave out what you can't see.

A record of another flat that the caller asks about by id (deciding or cancelling someone else's
visit, revoking their pass, collecting their parcel) is answered `NOT_FOUND`, so its existence
isn't confirmed. Guards and site admins, who can see it, get `FORBIDDEN` instead.

| `code` | `type` | When |
| --- | --- | --- |
| `UNAUTHENTICATED` | | No or invalid bearer token on an operation that needs one (lists and gate actions alike) |
| `FORBIDDEN` | `GATE_NOT_ALLOWED` | Signed in, but not allowed (another flat's visit, a guard calling a host action) |
| `NOT_FOUND` | `GATE_NOT_FOUND` | The record does not exist or is not visible to the caller |
| `BAD_USER_INPUT` | `GATE_INVALID_INPUT` | A missing or malformed argument |
| `BAD_USER_INPUT` | `GATE_WRONG_CREDENTIALS` | Wrong guard PIN, invalid Condo token |
| `BAD_USER_INPUT` | `GATE_NO_SITE` | The account is not linked to any site |
| `BAD_USER_INPUT` | `VISIT_ALREADY_DECIDED` | Deciding or cancelling a visit that is no longer pending |
| `BAD_USER_INPUT` | `GATE_ALREADY_CLOSED` | Marking exit twice; collecting a delivery that is not at the gate |
| `BAD_USER_INPUT` | `DELIVERY_WRONG_OTP` | Wrong collection code |

`verifyPass` and check-in/out never throw for a bad code: they answer `ok: false` with a `reason`.

## Development sign-in (no Condo needed)

With `GATE_DEV_FAKE_CONDO=true` **and** `NODE_ENV` not `production` (set `NODE_ENV=development`
explicitly: `@open-condo/config` treats a missing value as production), the Gate service accepts
Condo tokens of the form `demo-resident-<n>` in `authenticateWithCondoToken`, as the mock does.
`demo-resident-<n>` is the Condo user `00000000-0000-4000-8000-<n, 12 digits>`; its flats are the
seeded hosts with that `condoUserId` (`node apps/gate/bin/seed.js contract`). In production the
flag is ignored and such tokens are refused like any invalid token.

Seeded logins (`seed.js contract`, same data as the mock's seed): guard PIN `1234` on every gate;
`demo-resident-1` Asha Mehta (A-101 and B-102), `-2` Rohan Mehta (A-101, asked second), `-3` Kiran
Shah (A-102), `-4` Imran Sheikh (B-101), `-5` Neha Joshi (B-201), `-7` Farah Khan (Lake View, LV-101);
daily-help codes `482913`, `731905` and `100200` (inactive). The factory seed (`seed.js
contract-factory`) has `demo-resident-1` … `-60` (10 per department, the first of each is the head)
and `-99` (Reception). The seed writes `apps/gate/.seed-ids.<seed>.json`, mapping the mock's
readable ids (`gate-main`, `hl-A-101`, `rv-sunita`, …) to the real UUIDs; the contract tests read it
through `SEED_IDS`.

## Offline hash test vector

`OfflinePass.codeHash`, `qrHash` and the regular-visitor hashes are `sha256(siteId + ':' + secret)`,
lowercase hex, over UTF-8. Server (`apps/gate/domains/gate/utils/codes.js`), mock and the guard app
(`mobile/src/guard/offline/sha256.ts`) must all give:

| siteId | secret | sha256 hex |
| --- | --- | --- |
| `6f1c2b8e-0000-4000-8000-000000000001` | `482913` | `ee0fea9b07ca9434cee91ee308a58f1c908f5985491c0308f87c0339b55e9588` |
| `6f1c2b8e-0000-4000-8000-000000000001` | `q_T3stQrToken-0001` | `a17b6875f8d8d8e262bdce2df4b35530be52560ff1b65fefa4cbb9769561bcb5` |

## Keeping it in sync

```bash
yarn workspace @app/gate maketypes:gate                          # refresh apps/gate/schema.graphql
node contracts/tools/derive-contract.js > contracts/schema.graphql
git add -f contracts/schema.graphql                              # the repo ignores schema.graphql files
```

`tests/contract/offline-and-schema.test.js` fails if the contract stops being a subset of
`apps/gate/schema.graphql` (the real service has introspection off), and checks the offline hash rule
against the running server. The mock serves this file directly, at `/admin/api` (and `/graphql`).

## Running the contract suite

```bash
cd tests && npm install
npx vitest run contract                       # against an in-process mock (society + factory seeds)

# against the real service: two instances on fresh databases seeded with `seed.js contract` and
# `seed.js contract-factory`, SEED_APPROVAL_TIMEOUT_SEC=4, each with its worker
GATE_URL=http://localhost:4040/admin/api SEED_IDS=<apps/gate/.seed-ids.contract.json> \
GATE_FACTORY_URL=http://localhost:4041/admin/api SEED_IDS_FACTORY=<.seed-ids.contract-factory.json> \
npx vitest run contract
```

Against the real service the files run one at a time (they share a database and its worker), and
each test cancels the visits it left pending. Reseed before every run: escalation leaves state
behind (phones stay visible for 30 minutes after a `no_response`).
