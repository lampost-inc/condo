# End-to-end flows (Maestro)

Device-level flows for the Resident and Guard apps, run with [Maestro](https://maestro.mobile.dev)
against a debug build pointed at the mock server (or the real Gate service).

```bash
# 1. mock server; AUTO_APPROVE_MS makes the guard flow pass without a second phone
cd contracts/mock-server && AUTO_APPROVE_MS=4000 npm start
# 2. flows (GATE_URL as the phone/emulator sees it; 10.0.2.2 is the host from an Android emulator)
maestro test -e APP_ID=<guard app id>    -e GATE_URL=http://10.0.2.2:4100 tests/e2e/guard-visitor-approved.yaml
maestro test -e APP_ID=<guard app id>    -e GATE_URL=http://10.0.2.2:4100 tests/e2e/guard-verify-pass.yaml
maestro test -e APP_ID=<resident app id> -e GATE_URL=http://10.0.2.2:4100 tests/e2e/resident-approve.yaml
maestro test -e APP_ID=<resident app id> -e GATE_URL=http://10.0.2.2:4100 tests/e2e/resident-invite-guest.yaml
```

Setup steps that need data (a pending visit, a pass to verify) are done through the API with
`runScript` (`scripts/*.js`, each self-contained), so each flow is independent and needs only one phone. The
cross-phone check (guard sends, resident approves on another phone, guard sees it within
3 s) is gate G3 and is done by hand on two real devices.

## testIDs the apps must expose

Set `testID` (React Native) to exactly these. Everything else is free.

| testID | Screen | What |
| --- | --- | --- |
| `auth.phone` | Resident sign-in | phone number input |
| `auth.otp` | Resident sign-in | SMS code input |
| `auth.submit` | Resident sign-in | continue / verify button |
| `resident.home.pendingBanner` | Resident home | banner shown while a visitor waits |
| `resident.approval.approve` | Approval sheet | Approve button |
| `resident.approval.deny` | Approval sheet | Deny button |
| `resident.approval.leaveAtGate` | Approval sheet | Leave at gate button |
| `resident.invite.open` | Resident home | Invite a guest button |
| `resident.invite.name` | Invite | visitor name input |
| `resident.invite.create` | Invite | create pass button |
| `resident.invite.code` | Invite result | text showing the 6-digit code |
| `guard.login.pin` | Guard duty login | PIN input |
| `guard.login.name` | Guard duty login | guard name input |
| `guard.login.submit` | Guard duty login | start duty button |
| `guard.keypad.<0-9>` | Guard keypad | digit keys, e.g. `guard.keypad.7` |
| `guard.flat.search` | Guard keypad | flat / department search input |
| `guard.flat.result.<name>` | Guard keypad | a search result, e.g. `guard.flat.result.A-101` |
| `guard.visitor.name` | Visitor form | visitor name input |
| `guard.visitor.purpose.<purpose>` | Visitor form | purpose chip, e.g. `guard.visitor.purpose.guest` |
| `guard.visitor.send` | Visitor form | send for approval button |
| `guard.visit.status` | Live status card | text with the status word (Pending, Approved, Denied, Leave at gate, No response) |
| `guard.verify.open` | Guard home | Verify pass button |
| `guard.verify.code` | Verify pass | code input (6 digits) |
| `guard.verify.submit` | Verify pass | verify button |
| `guard.verify.result` | Verify pass | result text ("Allowed" or the reason) |
| `guard.inside.list` | Inside now | the list |
| `guard.offline.banner` | Any guard screen | offline banner |

Mock logins: resident phone `+919825000001` with SMS code `000000` should map to Condo token
`demo-resident-1` in the app's dev/mock mode; guard PIN `1234`. See
`contracts/mock-server/README.md`.
