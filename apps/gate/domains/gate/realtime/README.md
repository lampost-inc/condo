# Live channel (WebSocket + Redis pub/sub)

Contract: `contracts/events.md`. Owner: W2.

## Wiring (apps/gate/index.js)

```js
const { RealtimeMiddleware } = require('@gate/domains/gate/realtime')

const apps = () => [
    new HealthCheck({ checks: [getPostgresHealthCheck(), getRedisHealthCheck()] }),
    new RealtimeMiddleware(),          // serves GET /ws upgrades; before NextApp
    new StitchSchemaMiddleware({ apiUrl: '/graphql' }),
    new CondoOIDCMiddleware(),
]
```

`RealtimeMiddleware` needs no access to the http server: Node hands an upgrade
request to Express when the server has no `'upgrade'` listener. If something else
ever registers one (for example Next dev HMR), call `attachRealtime(httpServer)` on the
server returned by `bin/run-keystone-app.js` instead.

Env: `GATE_JWT_SECRET` (16+ chars, same value the auth mutations sign with),
`REDIS_URL` or `GATE_REALTIME_REDIS_URL`.

## Publishing

```js
const { publishSiteEvent } = require('@gate/domains/gate/realtime')

await publishSiteEvent(visit.site, {
    type: 'visit.updated',          // see events.js EVENT_TYPES
    data: visitForClient,           // contract shape
    hostLocationIds: [visit.hostLocation],
    // audience: ['host'] | ['staff'] | ['host', 'staff']   (default per events.md)
})
```

It never throws: a failed publish is logged (phones also poll every 5 s).

## Tokens

Issue session tokens in the auth mutations with `signGateToken(payload, conf.GATE_JWT_SECRET)`.
The WebSocket accepts exactly this payload:

```js
{
    sub: '<gate User id>',
    role: 'host' | 'guard' | 'site_admin',
    siteId: '<Site id>',
    hostLocationIds: ['<HostLocation id>', ...],   // hosts; [] for guards
    gateId: '<Gate id>',                            // guards only
}
```

HS256, 30-day expiry by default (`{ expiresInSec }` to change). `verifyGateToken` returns
the payload or `null`.

Delivery rules: guard and site_admin sockets get every staff event of their site; host
sockets get an event only if its `hostLocationIds` include one of theirs.
