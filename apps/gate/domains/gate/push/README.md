# Push (FCM HTTP v1 + APNs HTTP/2)

Owner: W2. No firebase-admin: both senders use Node built-ins (fetch, crypto, http2).

```js
const { sendPush } = require('@gate/domains/gate/push')

await sendPush({
    userIds: hosts.map(h => h.user),     // gate User ids
    kind: 'visit_approval',              // messages.js PUSH_KINDS
    title: 'Visitor at the gate',
    body: 'Ravi Kumar for A-101 (delivery)',
    data: { visitId: visit.id },
})
// -> { sent, skipped, failed, invalidTokens }   never throws
```

| kind | app | Android | iOS |
| --- | --- | --- | --- |
| `visit_approval` | resident | HIGH priority data-only, `channelId: gate_approvals`; the app draws the notification with Approve / Deny / Leave at gate | `time-sensitive`, category `VISIT_APPROVAL`, priority 10, collapse id `visit-<id>` |
| `visitor_arrived`, `regular_visitor_entry`, `delivery_received`, `delivery_collected`, `attendance_summary` | resident | notification on `gate_general` | `active`, priority 5 |

Every data payload carries `kind`, `title`, `body` and the `data` you pass (FCM values are strings).

Devices: by default the `PushDevice` rows of the given users (`find('PushDevice', { user: { id_in }, deletedAt: null })`);
replace with `setPushDeviceResolver(async (userIds) => [{ token, platform, app }])`.
Tokens the provider rejects (FCM UNREGISTERED/404, APNs 410/BadDeviceToken/Unregistered) are
soft-deleted by default; replace with `setInvalidTokenHandler(async (tokens) => {})`.

Env: `FIREBASE_SERVICE_ACCOUNT_JSON`, `APNS_KEY_P8`, `APNS_KEY_ID`, `APNS_TEAM_ID`,
`APNS_BUNDLE_IDS` (`{"resident":"…","guard":"…"}`), `APNS_ENV` (`production` | `sandbox`).
Missing keys: pushes are logged and counted as `skipped`.
