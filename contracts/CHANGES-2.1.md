# Contract 2.1 (additive): household invites, pilot metrics, abuse limits

Status: **implemented in `apps/gate` (14 Dec 2026)**; `contracts/schema.graphql` is regenerated
from the server and carries `CONTRACT_VERSION = 2.1`. The spec below is unchanged; where the
server differs, the "As implemented" list says how. The schema file is the source of truth.

## As implemented (differences and details)

1. **Enum names follow Keystone's Select fields:** `HouseholdRelationType` is
   `HouseholdInviteRelationType`, and `HouseholdInviteStatusType` is as specified.
   `InviteHouseholdMemberInput.relation` uses `HouseholdInviteRelationType`.
2. **`allHouseholdInvites`** is Keystone's list query: `(where, search, sortBy, orderBy, first, skip)`.
   The contract keeps `where` fields `id`, `id_in`, `hostLocation`, `status`, `status_in`, `invitedPhone`.
   Guards get an access error on it; hosts see only their own locations' invites.
3. **`invitedBy`** is null when a site admin sends the invite. `Host.deletedAt` is now in the
   contract (removeHouseholdMember returns the removed host with it set).
4. **Removal:** a removed member who has no other flat or department has no rights left, so
   their list queries return an access error rather than an empty list. Pushes stop at once
   (recipients are read from live Host rows).
5. **Development sign-in:** `demo-resident-<n>` with no seeded host is accepted when a pending
   invite exists for the demo phone `+9199000` followed by n padded to 5 digits (e.g. n = 42 →
   `+919900000042`), so the invite flow can be tried without Condo. Same production guard as before.
6. **Pilot metrics:** "visits" are visitor requests from the guard; entries through a guest
   pass are not visits (they are `passEntries`). `hostsSignedIn` counts hosts whose user's
   **latest** sign-in (`User.lastSignInAt`, set by both sign-in mutations) falls in the period.
7. **Abuse limits:** error `extensions.code = TOO_MANY_REQUESTS`, `extensions.type =
   GATE_TOO_MANY_REQUESTS`, `extensions.retryAfterSec`. The 5th wrong guard PIN itself returns
   TOO_MANY_REQUESTS; a right PIN resets the count. After the 5th wrong parcel code the code is
   cleared and `collectDelivery` returns TOO_MANY_REQUESTS (`retryAfterSec: null`) until a host
   calls `regenerateCollectionOtp`, which returns the Delivery with the new `collectionOtp`
   (hosts only; anyone else, a guard included, gets NOT_FOUND). verifyPass, check-in and
   check-out share one not-found budget per guard phone. The per-address sign-in limit is
   `GATE_LIMIT_AUTH_PER_MIN` (default 20) so test runs can raise it.
   QA confirmed on the real server: the 5th wrong PIN and the 5th wrong parcel code each return
   TOO_MANY_REQUESTS themselves; a guard calling regenerateCollectionOtp gets NOT_FOUND; a member
   whose last flat was removed gets an access error from `allVisits`; the relation enum is
   `HouseholdInviteRelationType`.
8. **Retention** also clears the same fields in the `*HistoryRecord` tables and deletes the
   photo files. `Visit.visitorName` is kept (the spec lists only photo and phone). Runs in the
   existing daily task (`expirePassesTask`, 03:15 UTC), which also marks stale invites expired.
9. **Photos (added at the lead's request):** `File.publicUrl` of Visit, Delivery and
   RegularVisitor photos is `<SERVER_URL>/api/gate-files/<filename>`. That route needs a signed-in
   caller (session cookie or `Authorization: Bearer <gate token>`; React Native `<Image>` can send
   the header) who can read the owning record under the normal list rules; others get 404,
   signed-out requests 403. Local storage is streamed; S3 gets a redirect to the adapter's URL.
   Storage folders must no longer be served directly.
10. **Seeds:** `bin/seed.js contract` and `contract-factory` create one site admin per site and
    write their emails and passwords to `.seed-ids.<seed>.json` under `__siteAdmins`
    (`[{ mockSiteId, siteId, email, password }]`).

## 1. Household members (P0 resident screen 10)

A flat's (or department's) hosts can see each other; the **manager** of a location (any
host there with `escalationOrder = 1`, or a site admin) can invite and remove members.

```graphql
enum HouseholdInviteStatusType { pending accepted revoked expired }
enum HouseholdRelationType { family tenant staff other }

type HouseholdInvite {
  id: ID!
  hostLocation: HostLocation
  invitedName: String
  """ E.164; matched against the Condo user's phone at sign-in """
  invitedPhone: String
  relation: HouseholdRelationType
  status: HouseholdInviteStatusType
  invitedBy: Host
  expiresAt: String
  acceptedAt: String
  createdAt: String
}

type HouseholdMember {
  host: Host!          # phone included only for members of the same location
  isManager: Boolean!
  isMe: Boolean!
}

input InviteHouseholdMemberInput {
  hostLocationId: ID!
  name: String!
  phone: String!       # any format; normalised to E.164 (default region from the site, IN)
  relation: HouseholdRelationType!
  receivesApprovals: Boolean   # default true
}
input RevokeHouseholdInviteInput { inviteId: ID! }
input RemoveHouseholdMemberInput { hostId: ID! }
input UpdateHouseholdMemberInput { hostId: ID! receivesApprovals: Boolean escalationOrder: Int }

extend type Query {
  householdMembers(hostLocationId: ID!): [HouseholdMember!]!
  allHouseholdInvites(where: HouseholdInviteWhereInput, first: Int, skip: Int): [HouseholdInvite]
}
extend type Mutation {
  inviteHouseholdMember(data: InviteHouseholdMemberInput!): HouseholdInvite!
  revokeHouseholdInvite(data: RevokeHouseholdInviteInput!): HouseholdInvite!
  removeHouseholdMember(data: RemoveHouseholdMemberInput!): Host!
  updateHouseholdMember(data: UpdateHouseholdMemberInput!): Host!
}
```

Rules:
- Only a manager of that location (or a site admin) may invite, revoke, remove or update.
  Others get the standard access error. A manager cannot remove the last manager.
- Invites expire after 7 days. One pending invite per (location, phone); inviting again
  returns the existing pending invite with a fresh `expiresAt`.
- **Acceptance:** in `authenticateWithCondoToken`, after the Condo user is known, every
  pending, unexpired invite whose `invitedPhone` equals the Condo user's phone creates a
  Host at that location (`escalationOrder` = current max + 1, `receivesApprovals` as
  invited) and becomes `accepted`. The new member then appears in `me.hosts`.
- Removing a member soft-deletes their Host row; their open live connections for that
  location stop receiving events on the next token refresh; pushes stop immediately.
- New push kind `household_invited` is not needed (the invitee may not have the app); the
  resident app shares an invite message through the OS share sheet instead, built from the
  terminology pack key `householdInviteText` (added to both packs):
  `"{inviter} added you to {hostLocation} at {site} on the Society app. Download it and sign in with this phone number."`

## 2. Pilot metrics (week-14 decision gate)

```graphql
type PilotMetrics {
  siteId: ID!
  from: String!               # ISO, inclusive
  to: String!                 # ISO, exclusive
  visitsTotal: Int!
  visitsByPurpose: JSON!      # { guest: n, delivery: n, ... }
  visitsByOutcome: JSON!      # { approved, denied, leave_at_gate, no_response, cancelled, pending }
  approvalResponseP50Sec: Float     # createdAt -> decidedAt for decided visits; null if none
  approvalResponseP90Sec: Float
  decidedWithinTimeoutShare: Float  # decided at escalation level 1 / all decided
  noResponseShare: Float            # no_response / all closed visits
  passEntries: Int!
  regularVisitorEntries: Int!
  deliveriesLogged: Int!
  deliveriesCollected: Int!
  hostsTotal: Int!
  hostsSignedIn: Int!               # hosts whose user signed in at least once in the period
  activeGuardDevices: Int!          # devices with lastSeenAt in the period
  entriesByDay: JSON!               # [{ date: 'YYYY-MM-DD', visits, passes, regular, deliveries }]
}
extend type Query { pilotMetrics(siteId: ID!, from: String!, to: String!): PilotMetrics! }
```
Site admins only. Times in the site's timezone for `entriesByDay`.

## 3. Abuse limits (security; no schema change except error codes)

Per Redis-backed counters (use Condo's own guard helpers if present in `@open-condo/keystone`):

| Operation | Key | Limit | Then |
| --- | --- | --- | --- |
| `guardDutyLogin` | gate + deviceId | 5 failures / 15 min | refuse with `TOO_MANY_REQUESTS` until the window passes |
| `collectDelivery` | delivery | 5 wrong OTPs | the OTP is invalidated; the guard must re-log or the resident gets a new OTP via `regenerateCollectionOtp(deliveryId)` (host only; add it) |
| `verifyPass`, `checkInRegularVisitor`, `checkOutRegularVisitor` | guard device | 30 not-found results / 10 min | `TOO_MANY_REQUESTS`; logged with `entity: 'GuardDevice'` |
| `authenticateWithCondoToken` | client IP | 20 / min | `TOO_MANY_REQUESTS` |
| `inviteHouseholdMember` | inviting user | 20 / day | `TOO_MANY_REQUESTS` |

Error: GraphQL error with `extensions.code = 'TOO_MANY_REQUESTS'` and
`extensions.retryAfterSec`. Clients show "Too many attempts. Try again in N minutes."

```graphql
input RegenerateCollectionOtpInput { deliveryId: ID! }
extend type Mutation { regenerateCollectionOtp(data: RegenerateCollectionOtpInput!): Delivery! }
```

## 4. Data retention (confirm, then close the gap if any)

`Site.visitorDataRetentionDays` (default 90) must purge, for closed records older than the
window: Visit.photo files and visitorPhone, Delivery.photo, EntryLog personName → "Visitor"
(keep counts for metrics), Pass visitorPhone. Regular visitors and hosts are not purged
(they are registrations, removed by admins). A daily task does it; a test proves it.
