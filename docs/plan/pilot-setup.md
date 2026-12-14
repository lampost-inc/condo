# Pilot runbook: one society, weeks 12–14

How to take one society from nothing to a running pilot, and what to read in the Gate
admin's **Pilot numbers** page to make the week-14 decision. Commands are run from the
repository root unless stated. Factory pilots follow the same steps with the words in
brackets.

## 0. Before you start

| You need | From |
| --- | --- |
| A deployed Condo and Gate service (API, worker, admin pages) on HTTPS | the deploy runbook |
| A Condo **admin or support** user (email + password, or a bearer token) | Condo `bin/create-user.js` on the server |
| The society's Condo organization ID | Condo web app → Settings, or `allOrganizations` |
| Firebase project (Android push) and Apple push key (iOS) | your Firebase and Apple developer accounts |
| An SMS provider that delivers to +91 (Twilio or Instasent in Condo today) | the provider's console |
| Store test tracks: TestFlight and Google Play internal testing | your store accounts |
| One Android phone per gate, with a wall mount and charger | hardware |

## 1. Condo: organization, buildings and settings

1. Create the organization (the RWA or the plant) in Condo and invite its manager as an
   employee with the **Administrator** role.
2. Add the society's buildings as **Properties** in Condo's web app (Properties → Add, by
   address). Check the building map lists every flat (unit) the way residents name them,
   for example `A-101`: the Gate shows these names on the guard's keypad.
3. Set Condo's environment for India. `condo-setup` prints this checklist; pass
   `--condo-env apps/condo/.env` to have it checked:
   - `SMS_PROVIDER=TWILIO` (or `INSTASENT`) and its `TWILIO_API_CONFIG` JSON;
   - `SMS_ALLOWED_PHONE_PREFIXES` unset or including `+91`;
   - `HCAPTCHA_CONFIG` set and `DISABLE_CAPTCHA` **not** `true` in production;
   - `FIREBASE_CONFIG_JSON` and `APPLE_CONFIG_JSON` for Condo's own pushes (notices,
     complaint updates);
   - `SMS_WHITE_LIST` only for test phones (fixed codes, no SMS sent).

## 2. Run condo-setup

Dry run first; it only reads Condo and prints the plan:

```bash
export CONDO_EMAIL=support@example.com CONDO_PASSWORD='…'   # or CONDO_TOKEN=…
node apps/gate/bin/condo-setup.js \
  --condo-url https://condo.example.com \
  --organization-id <org uuid> \
  --gate-url https://gate.example.com \
  --site-name "Green Park" --site-type society --admin-email manager@example.com \
  --guards guards.csv \
  --condo-env apps/condo/.env
```

Then the same command with `--apply`. It is safe to run again: a second run reports every
step as done. What it does, through Condo's API:

| Step | Condo object |
| --- | --- |
| Guard role, every Condo permission off | `OrganizationEmployeeRole` "Guard" |
| Sign-in for the Gate admin pages | `OidcClient` "gate", redirect `<gate>/oidc/callback` |
| The Gate admin inside Condo's web app | hidden `B2BApp` "Society Gate" → `<gate>/admin`, plus its `B2BAppContext` (Finished) |
| Who sees the Gate admin | roles with "Manage mini-apps" automatically; `--app-role "Manager"` adds others (`B2BAppRole`) |
| Guards (from `guards.csv`: `name,phone[,email,position]`) | employees invited with the Guard role |
| The Gate site for the property | runs `apps/gate/bin/create-site.js` (site, first gate, duty PIN, first site admin) |

After `--apply` it prints `OIDC_CONDO_CLIENT_CONFIG='…'`: put it in the Gate service's
environment and restart the Gate API. The site admin's password and the first gate's duty
PIN are printed once by `create-site.js`; keep them.

- If the organization has several properties, pass `--property-id`.
- If the Gate site already exists, pass `--skip-site`. Or pass `--gate-token <Gate admin token>`, and condo-setup checks for the site itself.

## 3. Gate admin: gates, devices, regular visitors

Sign in to Condo as the society manager and open **Society Gate** from the menu (or
`<gate>/admin`).

1. **Site and gates**: add every gate (Main gate, Back gate), set the answer time
   (`approvalTimeoutSec`, 45 s is a good start), how many people are asked before "no
   response" (`maxEscalationLevel`, 3) and how long visitor data is kept (90 days).
2. **Guard devices**: register each guard phone against its gate and set a duty PIN per
   gate. A removed device is refused at the next duty login.
3. **Daily help** (**contract workers**): add them with photo, role and linked flats
   (departments; for factories also the permit expiry). Each gets a 6-digit code and a QR to
   show at the gate.
4. Factory only: import employees from CSV in **Employees and departments** (name, phone,
   department, escalation order, department head).

## 4. Residents (employees)

1. Share the store test links for **Society Resident** (TestFlight, Play internal testing).
2. A resident signs in with their phone number and the SMS code. The Gate service builds
   their flats from their **Condo resident records** (`Resident`: property + flat).
3. The first adult of each flat then adds the rest of the household in the app
   (**Household → Invite**, contract 2.1); invitees sign in with the invited phone number.

**Blocker to close before the pilot:** today the Resident app has no "add my flat" step.
A resident with no Condo resident record signs in and sees no flat. Close it one of two ways
(decision for the lead):
- add a flat-registration step to the Resident app using `registerResident` from
  `packages/condo-client` (address + flat), shown when the user has no flats; or
- have the manager pre-create the first resident of each flat in the Gate admin and let
  household invites do the rest. This needs `authenticateWithCondoToken` to also match hosts
  by phone, not only by Condo user ID.

## 5. Guard phones

1. Install **Society Guard** (Play internal testing) on each gate phone.
2. On first start, set the gate (setup screen), then lock the phone to the app with Android
   lock-task (kiosk) mode through your MDM, wall-mount it and keep it charging.
3. Each guard signs in on duty with their name and the gate's PIN. The phone downloads the
   gate's offline data at sign-in and every 15 minutes, so pass and daily-help codes still
   verify without internet, and actions queue until the network returns.
4. Practise the five flows with the guards on day one: visitor approval, guest pass,
   daily help in/out, parcel left at the gate, mark exit.

## 6. Weeks 12–14: what to watch in Pilot numbers

Open **Pilot numbers** in the Gate admin (`/admin/metrics`). It covers the last 14 days by
default, in the site's time zone, and can export the daily table as CSV.

| Figure | Healthy by week 14 | If not |
| --- | --- | --- |
| Approval response, median | under 30 s | check the Android `gate_approvals` notification channel is loud and not silenced on residents' phones; iOS time-sensitive notifications allowed |
| Approval response, 90th percentile | under 2 min | shorten the answer time so escalation reaches another household member sooner |
| Answered before escalation | above 70% | more households should invite a second member (Household → Invite) |
| No response | under 10% | as above; guards should use the Call button on escalated cards |
| Visitors logged per day | steady or rising; compare with the paper register for one week | guards skipping the app at busy hours: watch the main gate at peak time |
| Residents signed in | above 60% of residents by week 14 | push sign-ups through the RWA's WhatsApp group with the store links |
| Active guard devices | every gate, every day | phone off or uncharged: check the mount and charger |

The week-14 decision on P1 (SOS, accounting, meters, barriers) uses these three numbers from
the plan: approval response time, share of visitors logged in the app, and guard adoption.
