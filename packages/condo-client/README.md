# @society/condo-client

Typed client for Condo's GraphQL API, used by the Gate service (`apps/gate`, Node 24) and the
Resident/Guard apps (`mobile/`, React Native). Plain TypeScript and `fetch`: no Node-only imports.
Every GraphQL document is validated against `apps/condo/schema.graphql` in the tests, and every
variable set the client sends is coerced against Condo's real input types.

```ts
import { createCondoClient, CondoGraphQLError } from '@society/condo-client'

const condo = createCondoClient({
    url: 'https://condo.example.com/admin/api',   // Condo's Keystone endpoint is /admin/api
    fingerprint: deviceId,                          // Condo "sender" fingerprint: 5–42 safe chars, stable per device
    getToken: () => session.token,                  // bearer token for authenticated calls
})
```

## Functions

| Function | Condo operation(s) | Notes |
| --- | --- | --- |
| `startPhoneConfirmation(phone, captcha)` → confirm token | `startConfirmPhoneAction` | Sends the SMS code. Phone in E.164 (`+91…`). |
| `resendSmsCode(confirmToken, captcha)` | `resendConfirmPhoneActionSms` | |
| `completePhoneConfirmation(confirmToken, smsCode, captcha)` | `completeConfirmPhoneAction` | Wrong code throws `CondoGraphQLError` with `type` e.g. `SMS_CODE_MISMATCH`, `SMS_CODE_EXPIRED`. |
| `getPhoneByConfirmToken(confirmToken, captcha)` | `getPhoneByConfirmPhoneActionToken` | |
| `signInResident(confirmToken)` → `{ token, user }` | `signinResidentUser` | Creates the resident user if the phone is new. `token` is the session/bearer token. |
| `authenticateOrRegister({ confirmToken, captcha, userType, userData })` | `authenticateOrRegisterUserWithToken` | Newer generic flow; use `userType: 'staff'` for guards. |
| `getCurrentUser(token?)` | `authenticatedUser` | Pass a token explicitly to check someone else's token (the Gate service does this). |
| `getResidentUnits(token?)` | `authenticatedUser`, `allResidents` | One entry per flat: organization, property, address, unitName, unitType. |
| `registerResident({ address, unitName, unitType? }, token?)` | `registerResident` | Links the signed-in user to a flat. |
| `isGuardEmployee(organizationId, token?, roleName = 'Guard')` | `authenticatedUser`, `allOrganizationEmployees` | True for an accepted, unblocked employee whose role `name` or `nameNonLocalized` is "Guard" (case-insensitive). |
| `listMyTickets({ first, skip })` | `allTickets` | Condo's access rules limit residents to their own tickets. |
| `getTicket(id)` | `Ticket` | |
| `listTicketClassifiers()` | `allTicketClassifiers` | Place / category / problem, for the "raise a complaint" picker. |
| `createTicket({ unit, details, classifierId?, files? })` | `createTicket`, then `createTicketFile` per file | Sends `source` = Mobile app (resident). The unit must be one of `getResidentUnits()`. |
| `attachTicketFile(ticketId, organizationId, { file, name })` | `createTicketFile` (multipart upload) | |
| `listTicketFiles(ticketId)` | `allTicketFiles` | |
| `listTicketComments(ticketId)` | `allTicketComments` (`type: resident`) | |
| `addTicketComment({ ticketId, content, files? })` | `createTicketComment`, `createTicketCommentFile` | |
| `listNews({ first, skip })` | `allNewsItems`, `allNewsItemUserReads` | Published items only, newest first, each with `isRead`. |
| `markNewsRead(newsItemId)` | `createNewsItemUserRead` | |
| `syncDevice({ appId, deviceId, deviceKey, platform, pushToken?, pushTransport? })` | `syncRemoteClient` | Registers the phone for Condo's own pushes (news, tickets). `deviceKey` is a secret random id stored on the device; Condo requires it. Transport defaults to `apple` on iOS and `firebase` on Android. |
| `request(query, variables, { token, files })` | any | Escape hatch. |

Errors: `CondoGraphQLError` (`.type`, `.code`, `.messageForUser`, `.hasType()`), `CondoNetworkError` (`.status`).

Files: pass a `Blob` (Node 24, browsers) or a React Native `{ uri, name, type }`; uploads use the
graphql multipart request spec that Keystone 5 accepts.

Constants: `GUARD_ROLE_NAME = 'Guard'`, `TICKET_SOURCE_MOBILE_APP_RESIDENT` (Condo's fixed TicketSource id).

## Tests

```bash
cd packages/condo-client
../../node_modules/.bin/jest       # offline; uses apps/condo/schema.graphql when present
../../node_modules/.bin/tsc -p tsconfig.json --noEmit
```

Live smoke test against a running Condo (not part of the test suite): see `scripts/smoke.ts`.

```bash
CONDO_API_URL=http://localhost:4006/admin/api CONDO_TOKEN=<resident token> yarn workspace @society/condo-client smoke
```

## Gaps and what the Condo server must provide

- **SMS:** Condo needs an SMS provider configured for `startConfirmPhoneAction` to deliver codes
  (`SMS_PROVIDER` plus `SMS_API_CONFIG` / `SMSRU_API_CONFIG` / `SMSCRU_API_CONFIG` in `apps/condo/.env`;
  `SMS_ALLOWED_PHONE_PREFIXES` must include `+91` for India). The built-in providers target Russia, so an
  Indian provider likely needs adding. For development, `SMS_WHITE_LIST` / `SMS_TEST_PHONE` give fixed codes
  without sending SMS.
- **Captcha:** Condo checks hCaptcha on the phone flow unless `DISABLE_CAPTCHA=true` (or the
  `CAPTCHA_CHECK_ENABLED` feature flag is off). The mobile app must supply a real hCaptcha token in production.
- **Guard role:** create an `OrganizationEmployeeRole` named `Guard` in each organization (Condo has no
  such default role).
- **Residents must be linked to a unit** (`registerResident`, or created by staff) before tickets and news
  are visible; Condo's access rules hide both otherwise.
- **Daily ticket limit:** Condo limits how many tickets a resident can create per day.
- **Not covered here:** billing/payments (out of P0), ticket feedback/rating, marketplace.
