# Mock Gate service

Stateful, in-memory implementation of `contracts/schema.graphql` (v1) and
`contracts/events.md`, for building the Resident and Guard apps and running the
contract tests before the real `apps/gate` service is up. The rules match what
the real service must do: visit statuses and escalation, pass reject reasons,
regular-visitor check-in/out, parcel OTPs, visibility per viewer.

Lives outside the yarn workspaces (own `package.json`, npm).

```bash
cd contracts/mock-server
npm install
npm start                      # society seed, http://localhost:4100
SEED=factory npm start         # factory seed (1 plant, 6 departments, 61 hosts, 2 gates)
AUTO_APPROVE_MS=4000 npm start # first host approves every visit after 4 s (demos)
ESCALATION_TIMEOUT_SEC=10 npm start  # shorter escalation steps than the site's 45 s
```

| What | Where |
| --- | --- |
| GraphQL | `POST http://localhost:4100/graphql` (GraphiQL in a browser at the same URL) |
| Live events | `ws://localhost:4100/ws`, first message `{"type":"auth","token":"<token>"}` |
| Health | `GET /health` |
| Reset all state | `POST /__control/reset` |
| One escalation step now | `POST /__control/escalate/<visitId>` |
| Pushes the server would have sent | `GET /__control/pushes` |
| Counts | `GET /__control/state` |
| Clear the abuse-limit counters (2.1) | `POST /__control/limits/reset` |
| Run the retention task as if N days had passed (2.1) | `POST /__control/housekeeping?aheadDays=<N>` |
| Expire a household invite now (2.1) | `POST /__control/expire-invite/<inviteId>` |

Send the token from `authenticateWithCondoToken` or `guardDutyLogin` as
`Authorization: Bearer <token>`. Uploaded photos are kept in memory and served
from `/__files/<id>`.

## Logins (society seed)

Residents: `authenticateWithCondoToken(data: { condoToken: "demo-resident-<n>" })`

| condoToken | Name | Flats (escalation order) |
| --- | --- | --- |
| `demo-resident-1` | Asha Mehta | A-101 (1st), B-102 (1st) |
| `demo-resident-2` | Rohan Mehta | A-101 (2nd, asked after Asha) |
| `demo-resident-3` | Kiran Shah | A-102 |
| `demo-resident-4` | Imran Sheikh | B-101 |
| `demo-resident-5` | Neha Joshi | B-201 |
| `demo-resident-7` | Farah Khan | LV-101 at a second society, Lake View (`site-lakeview`, gate `gate-lake`) |
| `demo-admin` | Site admin | sees the whole site; the only login that may read `pilotMetrics` |
| `demo-resident-8` | Meera Iyer, +919825000008 | nowhere yet: signs in only once a household invite for her phone is waiting |
| `demo-resident-9` | Dev Patel, +919825000009 | nowhere yet, like Meera |

Flats: A-101 … A-402 and B-101 … B-402 (ids `hl-A-101` etc.). Site id `site-society`.

Guards: `guardDutyLogin(data: { gateId: "gate-main" | "gate-back", deviceId: "<any>", pin: "1234", guardName: "<name>" })`

Regular visitors (daily help): Sunita Ben, maid, A-101 + A-102, code `482913`, QR `rvqr-sunita-7f3a9c`;
Ramesh Driver, A-101, code `731905`; an inactive cook, code `100200`.

## Logins (factory seed)

`demo-resident-1` … `demo-resident-60`: 10 per department (Production, Quality, Maintenance, Stores,
HR, Accounts); the first of each ten is the department head (escalation order 2). `demo-resident-99`
is Reception (order 3, in HR). Gates `gate-main`, `gate-material`. Contract worker Mahesh,
code `552871`; a worker whose permit has expired, code `660001`.

## Rules worth knowing

- A visit asks the hosts with escalation order 1, then each next order after the timeout, up to the
  site's `maxEscalationLevel`; when no one is left it becomes `no_response`. Any host of the location
  may answer at any level.
- `verifyPass` reject reasons: `not_found`, `wrong_site`, `revoked`, `not_yet_valid`, `expired`,
  `outside_time_window` (recurring passes, site-local time), `used_up`.
- `clientRequestId` makes guard mutations idempotent (offline queue replays).
- Guards never get `collectionOtp`, and get host phone numbers only once a visit for that location
  has escalated or gone unanswered.
- Offline snapshot hashes: `sha256(siteId + ':' + code)` and `sha256(siteId + ':' + qrToken)`, hex.

### Contract 2.1 (contracts/CHANGES-2.1.md)

- The 2.1 types come from `src/schema-2.1.graphql` until the regenerated `contracts/schema.graphql`
  has them; then the contract file wins on its own.
- Household: a location's managers are its hosts with escalation order 1. Only they (or a site admin)
  invite, revoke, remove and update; a location always keeps one manager. Invites last 7 days; inviting
  the same phone again returns the same pending invite with a new expiry. A pending invite turns into a
  membership (next escalation order) when someone signs in with that phone.
- Abuse limits, all answered with `extensions.code: "TOO_MANY_REQUESTS"` and `retryAfterSec`:
  5 wrong PINs per gate + device in 15 min; 5 wrong parcel codes kill the code until the host calls
  `regenerateCollectionOtp`; 30 not-found codes per guard device in 10 min (passes and daily help
  together); 20 sign-ins per IP a minute; 20 invites per resident a day. `LIMITS='{"authPerWindow":1000}'`
  overrides them (keys in `DEFAULT_LIMITS`, `src/store.js`); the contract tests raise only the sign-in limit.
- `pilotMetrics` percentiles interpolate linearly between ranks; `entriesByDay` lists only days with activity.
- Retention purges, on closed records older than the site's `visitorDataRetentionDays`: visit phone and
  photo, parcel photo, entry names (to "Visitor", except daily-help entries) and pass phones.
