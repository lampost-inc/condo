# Contract tests

`npx vitest run contract` runs every file against a fresh in-process mock (contracts/mock-server).

## Against the real Gate service

Contract seeds on fresh databases, with an API and a worker for each (apps/gate/README.md,
"Development sign-in"; `SEED_APPROVAL_TIMEOUT_SEC=4` for escalation), then:

```bash
GATE_URL=http://localhost:4042/admin/api        SEED_IDS=<.seed-ids.contract.json copy> \
GATE_FACTORY_URL=http://localhost:4043/admin/api SEED_IDS_FACTORY=<.seed-ids.contract-factory.json copy> \
GATE_ADMIN_EMAIL=<staff user> GATE_ADMIN_PASSWORD=<password> \
npx vitest run contract/<file>
```

- **Admin:** the real service has no development sign-in for admins, so `metrics` and `retention` need a
  staff user that may read the society's metrics, e.g. a platform admin:
  `node bin/create-user.js qa-admin@gate.local '{"password":"…","isAdmin":true}'` (from `apps/gate`).
- **Sign-in limit:** contract 2.1 allows 20 sign-ins a minute per IP and every test signs in from
  127.0.0.1. Run the files one at a time and, between files, clear that server's sign-in counters:
  `redis-cli -n <gate redis db> --scan --pattern 'gate:gate:limit:condo-auth:*' | xargs -r redis-cli -n <db> del`.
  `limits.test.js` checks the per-IP limit itself only with `GATE_STRICT_LIMITS=1`.
- **Mock-only checks** (they return early on a real server): invite expiry (needs `expire-invite`),
  the removed member's pushes, the retention purge (needs `housekeeping?aheadDays=`). The real
  service covers those in its own schema and task tests.
- Rerunning on the same database is mostly fine, but the household invite quota (20 a day per resident)
  and the invite history carry over: reseed for a clean run.
