# Live events (WebSocket) — contract v1

Endpoint: `GET /ws` on the Gate service, upgraded to WebSocket.
Auth: first message from the client `{"type":"auth","token":"<bearer token from AuthResult>"}`.
Server answers `{"type":"ready","role":"guard|host"}` or closes with code 4401.

The server pushes JSON messages; every message has `type`, `at` (ISO time) and `data`.
Guards receive events for their gate's site; hosts receive events for their host locations only.

| type | data | sent to |
| --- | --- | --- |
| `visit.created` | `Visit` (contract shape, same fields as the GraphQL type, nested objects as `{id, name}`) | hosts of the location |
| `visit.updated` | `Visit` | guards of the site + hosts of the location |
| `visit.escalated` | `{ visit: Visit, level: Int, hostIds: [ID] }` | guards + newly asked hosts |
| `delivery.updated` | `Delivery` (no `collectionOtp` for guards) | guards + hosts of the location |
| `entry.created` | `EntryLog` | guards of the site + hosts of the location |
| `entry.exited` | `EntryLog` | guards of the site + hosts of the location |
| `attendance.updated` | `Attendance` + `regularVisitor{id,name}` | guards + hosts linked to the regular visitor |

Clients must also poll `allVisits(where:{status:pending})` every 5 s while a visit is pending
(safety net if the socket drops). Redis channel per site: `gate:site:<siteId>`.

# Push (Gate service → phones)

| push kind | to | Android | iOS |
| --- | --- | --- | --- |
| `visit_approval` | hosts being asked | high-priority FCM data message, channel `gate_approvals` (loud, custom sound), actions Approve / Deny / Leave at gate | `interruption-level: time-sensitive`, category `VISIT_APPROVAL` with 3 actions |
| `visitor_arrived` (pass used) | issuing host | normal | active |
| `regular_visitor_entry` | linked hosts with alerts on | normal | active |
| `delivery_received` / `delivery_collected` | hosts of location | normal | active |

Payload keys (data): `kind`, `visitId|deliveryId|entryLogId`, `title`, `body`. Action buttons call
`decideVisitRequest` with the bearer token stored on the device.
