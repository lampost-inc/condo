# Releasing the Resident and Guard apps

One Expo codebase builds two store apps. `APP_VARIANT` picks the variant; every EAS
build profile in `eas.json` sets it.

| | Resident | Guard |
| --- | --- | --- |
| Store name | Society Resident | Society Guard |
| Bundle id / package | `com.lampost.society.resident` | `com.lampost.society.guard` |
| Icon and splash | house mark on `#0B3D2E` | shield mark on `#13315C` |
| Platforms | iOS and Android | Android (kiosk phone at the gate); iOS builds work but aren't the target |

Icons and splash marks are drawn by `scripts/make-icons.py` (`npm run icons`, needs
`pip install cairocffi`) into `assets/resident/` and `assets/guard/`. Edit the script,
not the PNGs.

## 1. Accounts and keys you need

Nothing below is in the repository. Store files under `mobile/secrets/` (git-ignored) or
upload them to EAS.

| What | Where it comes from | Used for |
| --- | --- | --- |
| Expo account (organisation, e.g. `lampost`) | expo.dev | EAS Build / Submit / Update |
| Apple Developer Program membership ($99/year) and its **Team ID** | developer.apple.com | iOS signing, TestFlight |
| **App Store Connect API key** (Issuer ID, Key ID, `.p8`, role App Manager) | App Store Connect → Users and Access → Integrations | `eas credentials` and `eas submit` without a password |
| **APNs key** (`.p8`, with its Key ID) | Apple Developer → Keys → Apple Push Notifications service | iOS pushes. Upload with `eas credentials` (iOS → Push Notifications) *and* give the same key to the Gate service as `APNS_KEY_P8`, `APNS_KEY_ID`, `APNS_TEAM_ID`, `APNS_BUNDLE_IDS` |
| Google Play Console developer account ($25 once) | play.google.com/console | Android store apps |
| **Google Play service account JSON** with release permissions for both apps | Google Cloud → IAM → Service accounts, then invited in Play Console → Users and permissions | `eas submit` → `secrets/play-service-account.json` |
| **Firebase project** with two Android apps (both packages) | console.firebase.google.com | Android pushes |
| `google-services.json` from that project | Firebase → Project settings → Your apps | Build time: EAS file env var `GOOGLE_SERVICES_JSON` |
| Firebase **service account JSON** | Firebase → Project settings → Service accounts | Gate service: `FIREBASE_SERVICE_ACCOUNT_JSON` (it sends approval pushes through FCM HTTP v1) |

iOS notes: the Resident app asks for the **Time Sensitive Notifications** capability
(`com.apple.developer.usernotifications.time-sensitive`). EAS enables it on the App ID
when it creates credentials. Critical alerts are not requested (Apple restricts them).

## 2. One-time setup

```bash
cd mobile
npx eas-cli@latest login

# One EAS project per store app. Run twice, once per variant, and keep each project id.
APP_VARIANT=resident npx eas-cli@latest init --non-interactive --force
APP_VARIANT=guard    npx eas-cli@latest init --non-interactive --force
```

`app.config.ts` reads the ids from `EAS_PROJECT_ID_RESIDENT` and `EAS_PROJECT_ID_GUARD`
(set them in your shell profile or CI). Then set the build-time variables per EAS
environment (development, preview, production) in **each** project:

```bash
# repeat for --environment development|preview|production, in each project
npx eas-cli@latest env:create --environment preview --name EXPO_PUBLIC_GATE_URL --value https://gate.<your-domain>/admin/api --visibility plaintext
npx eas-cli@latest env:create --environment preview --name EXPO_PUBLIC_CONDO_URL --value https://condo.<your-domain>/admin/api --visibility plaintext
npx eas-cli@latest env:create --environment preview --name EXPO_PUBLIC_ADDRESS_SERVICE_URL --value https://address.<your-domain> --visibility plaintext
npx eas-cli@latest env:create --environment preview --name GOOGLE_SERVICES_JSON --type file --value ./secrets/google-services.json --visibility secret
```

Leave `EXPO_PUBLIC_DEMO_LOGIN` unset outside demos: it turns on the demo accounts.

Credentials: `npx eas-cli@latest credentials` for each variant, then let EAS generate the
Android keystore and the iOS distribution certificate and profiles, and upload the APNs key.

## 3. Builds

| Profile | Who it's for | Output |
| --- | --- | --- |
| `development-resident`, `development-guard` | developers (dev client, Metro) | APK / ad-hoc iOS |
| `development-resident-simulator` | iOS Simulator | `.app` |
| `preview-resident`, `preview-guard` | pilot testers, the gate phone | APK (sideload or MDM) / ad-hoc iOS (register devices with `eas device:create` first) |
| `preview-resident-simulator` | iOS Simulator reviewers | `.app` |
| `production-resident`, `production-guard` | stores | AAB / IPA, build number auto-incremented (version source: remote) |

```bash
APP_VARIANT=guard    npx eas-cli@latest build --profile preview-guard --platform android
APP_VARIANT=resident npx eas-cli@latest build --profile preview-resident --platform all
APP_VARIANT=resident npx eas-cli@latest build --profile production-resident --platform all
APP_VARIANT=guard    npx eas-cli@latest build --profile production-guard --platform android
```

(`APP_VARIANT` on the command line makes the CLI resolve the right project and bundle id
before the profile's own `env` takes over on the build server.)

Over-the-air JS updates go to the profile's channel: `APP_VARIANT=guard npx eas-cli@latest
update --channel preview --environment preview --message "..."`. The runtime follows the app version, so bump
`version` in `app.config.ts` whenever native code or config changes.

## 4. Store submission

**Google Play.** The Play API can't create an app. Create both apps in Play Console, then
upload the **first** AAB of each by hand (Internal testing). After that:

```bash
APP_VARIANT=resident npx eas-cli@latest submit --platform android --profile production-resident --latest
APP_VARIANT=guard    npx eas-cli@latest submit --platform android --profile production-guard --latest
```

Both submit profiles go to the **internal** track. Promote in Play Console. Play's data
safety form needs: phone number, name, photos (visitors, parcels, daily help), device
push token; all collected for app functionality, none sold. Visitor photos are deleted
after the society's retention period (Gate `visitorDataRetentionDays`).

**App Store / TestFlight.**

```bash
APP_VARIANT=resident npx eas-cli@latest submit --platform ios --latest
```

EAS asks for (or reads from the ASC API key) the App Store Connect app. Pilot residents
join TestFlight by link. App Review needs a demo login: build the review binary with
`EXPO_PUBLIC_DEMO_LOGIN=true` against a demo Gate service, or give a test phone number
whose SMS code is fixed on Condo (`SMS_WHITE_LIST` / `SMS_TEST_PHONE`).

## 5. Permissions

Each app asks only for what it uses (`app.config.ts`, `PERMISSIONS`):

| | Resident | Guard |
| --- | --- | --- |
| Notifications (`POST_NOTIFICATIONS`) | yes | yes |
| Camera | **no** (blocked, including the one expo-image-picker adds) | yes: visitor and parcel photos, pass QR scan |
| Microphone (`RECORD_AUDIO`) | no (blocked) | no (blocked) |
| Photos | system photo picker (no permission on Android 13+; iOS limited library) | — |

So daily-help and complaint photos in the Resident app come from the photo library.

## 6. Guard phone at the gate (kiosk)

Use a mid-range Android phone (Android 11 or later) per gate on a wall mount with a charger.

**Recommended: lock-task mode through an MDM.** A free option is
[Headwind MDM](https://h-mdm.com) Community Edition (open source, self-hosted on any small
Linux server):

1. Install Headwind MDM on a server (their installer script sets up Tomcat + PostgreSQL).
2. In its admin panel, add an application: upload the `preview-guard` APK (or the Play
   internal-testing build's package `com.lampost.society.guard`).
3. Create a configuration "Gate kiosk": main app `com.lampost.society.guard`, **Kiosk
   mode on**, lock status bar, disable USB/settings as you prefer, keep the screen on
   while charging, exempt the app from battery optimisation, allow notifications sound.
4. Factory-reset the gate phone. On the welcome screen tap six times to open the QR
   provisioning reader, connect to Wi-Fi, and scan the configuration's enrolment QR.
   The phone becomes a managed device owner and opens the Guard app pinned.
5. In the Guard app: Setup (gate id + device id), then guards sign in with name + PIN.
   The duty PIN is set per gate in the admin pages (`/admin/devices`).

Google's own Android Management API (free) works too if you already use Google Workspace.

**Fallback without an MDM: screen pinning.** Settings → Security (or "Security &
privacy → More") → **App pinning** on, with "Ask for PIN before unpinning". Open the
Guard app, open Recents, tap the app icon → **Pin**. Also: Settings → Apps → Society
Guard → Battery → **Unrestricted**, and Display → Screen timeout → longest (plus
"Stay awake while charging" in Developer options).

## 7. Release checklist

- [ ] `npm run typecheck && npm run lint && npm test` green
- [ ] `npm run config:resident` / `npm run config:guard` show the right ids, icons and permissions
- [ ] Gate service has `FIREBASE_SERVICE_ACCOUNT_JSON` and the APNs variables; a test approval push rings on both platforms
- [ ] `EXPO_PUBLIC_DEMO_LOGIN` unset in production
- [ ] Version bumped in `app.config.ts` for native changes
- [ ] Data-retention days set per society in the admin pages
