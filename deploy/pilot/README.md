# Pilot deployment: one VM

Runs the whole pilot on a single Ubuntu VM with Docker Compose: Condo (web + worker), the
Gate service (API + live WebSocket + worker), Condo's address service, PostgreSQL 16, Redis
and Caddy for HTTPS. Sized for one society or one plant with a few hundred hosts.

| Piece | Where |
| --- | --- |
| Image (one for every app) | `apps/gate/Dockerfile` |
| Services | `deploy/pilot/docker-compose.yml` |
| HTTPS and routing | `deploy/pilot/Caddyfile` |
| Settings | `deploy/pilot/.env.example` → `.env` |
| Operations | `deploy/pilot/bin/` (`gen-secrets`, `backup`, `restore`, `upgrade`, `healthcheck`) |

```
Internet ──443──> Caddy ──> condo:4006 ──┐
                       ├──> gate:4040 (/admin/api, /ws, /media) ──┐
                       └──> address-service:4100                  ├──> PostgreSQL (condo, gate, address)
                  condo-worker, gate-worker ──────────────────────┴──> Redis (db 0, 40, 20)
```

## Before you start

- **A VM:** 4 vCPU, 16 GB RAM, 100 GB SSD, Ubuntu 24.04 LTS, public IPv4. The first image
  build needs most of that memory (Condo's Next.js build uses about 6 GB of heap); after that
  the stack uses about 8-10 GB at pilot load.
- **Three DNS names** pointing at the VM's IP (A records), e.g. `condo.example.in`,
  `gate.example.in`, `address.example.in`.
- **The fork's `yarn.lock` regenerated.** The new workspaces (`apps/gate`,
  `packages/condo-client`) and gate dependencies must be in it. On a developer machine with
  normal internet access: `yarn install` on the branch, then commit `yarn.lock`. Until then,
  set `YARN_IMMUTABLE=false` in `.env` (the build then resolves the lockfile itself).
- **Accounts and keys** (can come later; the stack starts without them):
  - Google Maps Platform key with the Places API (address lookup when creating properties).
  - SMS for phone sign-in: a Twilio account with an Indian sender (or another provider added
    to Condo's `smsAdapter.js`). Indian DLT registration applies to transactional SMS.
  - Push: a Firebase project (Android) and an APNs auth key (iOS).
  - hCaptcha keys for the sign-in captcha.

## 1. Prepare the VM

```bash
# as a sudo user
sudo apt-get update && sudo apt-get -y upgrade
sudo apt-get install -y ca-certificates curl git ufw unattended-upgrades python3

# firewall: SSH, HTTP (certificate challenges, redirect) and HTTPS (TCP + UDP for HTTP/3)
sudo ufw allow OpenSSH
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw allow 443/udp
sudo ufw enable

# Docker Engine + Compose plugin (official repository)
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker "$USER"   # log out and back in

# swap helps the first image build
sudo fallocate -l 8G /swapfile && sudo chmod 600 /swapfile && sudo mkswap /swapfile && sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
```

Docker publishes ports past `ufw`; only Caddy publishes any (80, 443), and PostgreSQL and
Redis stay on the internal Docker network.

## 2. Get the code and configure

```bash
git clone https://github.com/pratiksardar/condo.git ~/condo
cd ~/condo && git checkout society/main
cd deploy/pilot
cp .env.example .env
./bin/gen-secrets.sh >> .env
chmod 600 .env
nano .env    # hosts, ACME_EMAIL, GOOGLE_API_KEY, SMS, push keys (blanks are fine for a first boot)
```

Keep a copy of `.env` somewhere safe (a password manager). Losing the `DATA_ENCRYPTION`
secrets makes encrypted fields unreadable; losing `GATE_JWT_SECRET` signs everyone out of the
apps.

## 3. First boot

```bash
docker compose build            # 20-35 min the first time; later builds reuse the cache
docker compose up -d            # create-dbs -> migrations -> apps -> caddy
docker compose ps               # all running, web services "healthy" after ~2 min
docker compose logs -f caddy    # certificates are issued on the first request to each host
./bin/healthcheck.sh
```

Image size: about 4-5 GB (Node, Python for migrations, the built apps and their
dependencies). PostgreSQL, Redis, Caddy and Alpine are pulled as-is.

## 4. Create the first users and connect the Gate service to Condo

Run these once, in order. Each `docker compose run --rm <service> ...` starts a throwaway
container with that app's settings.

```bash
# 4.1 Condo super-admin (prints a random password once; store it)
docker compose run --rm condo-migrate yarn workspace @app/condo node ./bin/create-user.js \
  admin@example.in '{"isAdmin": true, "name": "Pilot admin"}'

# 4.2 OIDC client so gate staff pages can sign in through Condo
SECRET=$(openssl rand -hex 20)
docker compose run --rm condo-migrate yarn workspace @app/condo node ./bin/create-oidc-client.js \
  gate "$SECRET" "https://$(grep ^GATE_HOST= .env | cut -d= -f2)/oidc/callback"
#  then in .env:
#  OIDC_CONDO_CLIENT_CONFIG={"serverUrl":"https://<CONDO_HOST>","clientId":"gate","clientSecret":"<SECRET>"}

# 4.3 Register the gate admin pages as a Condo B2B mini-app (prints the app id)
docker compose run --rm condo-migrate yarn workspace @app/condo node ./bin/create-b2bapp.js \
  gate '{"appUrl":"https://<GATE_HOST>/launch","displayPriority":2}' gate '{}'
#  then in .env: CONDO_B2B_APP_ID=<printed id>

docker compose up -d gate gate-worker    # pick up the new settings
```

Then in the Condo web UI (`https://<CONDO_HOST>`), signed in as the admin:

1. Create the organization for the society or plant, and its property (the address search
   uses the address service and your Google key).
2. Add the managers as employees. Create a role named **Guard** for guard staff (the Gate
   service checks for that name).
3. Connect the "gate" mini-app to the organization.

Finally, create the gate site (support-only script; prints the admin credentials and the
first gate's PIN once):

```bash
docker compose run --rm gate-migrate yarn workspace @app/gate node ./bin/create-site.js '{
  "name": "Green Park Society", "siteType": "society",
  "condoOrganizationId": "<organization id>", "condoPropertyId": "<property id>",
  "timezone": "Asia/Kolkata", "gateName": "Main gate", "pin": "<4-6 digits>",
  "adminEmail": "manager@example.in", "adminName": "Site manager"
}'
```

Point the mobile apps at the gate API with `EXPO_PUBLIC_GATE_URL=https://<GATE_HOST>/admin/api`
and Condo with `https://<CONDO_HOST>` (see `mobile/` docs).

## 5. Routine operations

| Task | Command |
| --- | --- |
| Status | `docker compose ps` |
| Logs | `docker compose logs -f --tail 200 gate gate-worker` (every service: `docker compose logs -f`) |
| Health report | `./bin/healthcheck.sh` |
| Back up now | `sudo ./bin/backup.sh` |
| Restore | `sudo ./bin/restore.sh /var/backups/society/<stamp>` |
| Upgrade to the latest commit | `sudo ./bin/upgrade.sh` |
| Restart one app | `docker compose restart gate` |
| Shell in an app | `docker compose exec gate bash` |
| psql | `docker compose exec postgres psql -U postgres gate` |

Cron (as root, `sudo crontab -e`):

```cron
30 2 * * *   /home/<user>/condo/deploy/pilot/bin/backup.sh      >> /var/log/society-backup.log 2>&1
*/5 * * * *  /home/<user>/condo/deploy/pilot/bin/healthcheck.sh --quiet >> /var/log/society-health.log 2>&1
```

- **Backups** keep `BACKUP_KEEP_DAYS` (14) days locally, plus an off-site copy when
  `BACKUP_S3_URI` is set (install the AWS CLI: `sudo snap install aws-cli --classic`). Test a
  restore on a spare VM once before the pilot goes live.
- **Alerts:** set `HEALTH_ALERT_WEBHOOK` to a Slack/Google Chat/Discord webhook. The health
  check covers the three public URLs, container state, disk use above 85 %, the last backup's
  age and the TLS certificate.
- **Disk:** container logs are capped at 100 MB per service. Docker images pile up across
  upgrades: `docker image prune -f` monthly.
- **Upgrades** build the new image while the old one serves, back up, run migrations, then
  restart the apps: expect 1-2 minutes when gate screens show "offline" (guard phones keep
  working from their offline cache and resend queued entries).

## Photos (privacy)

With `FILE_FIELD_ADAPTER=local`, visitor, parcel and daily-help photos sit in the `gate-media`
volume and Caddy serves them at `https://<GATE_HOST>/media/...`. File names are random, but
**anyone with a URL can open it**, and the gate app itself does not serve or sign these URLs
yet. That is acceptable for a short pilot; before a wider launch, switch to
`FILE_FIELD_ADAPTER=aws` with a private bucket (Condo's adapter serves signed, permission-
checked URLs) and add the file middleware to `apps/gate/index.js`. Retention
(`Site.visitorDataRetentionDays`) still applies to local files.

## Managed PostgreSQL instead of the local one

Remove `COMPOSE_PROFILES=localdb` from `.env`, create databases `condo`, `gate` and `address`
on the managed server (PostgreSQL 16), and set `CONDO_DATABASE_URL`, `GATE_DATABASE_URL` and
`ADDRESS_DATABASE_URL`. Backups still work (`backup.sh` runs `pg_dump` against the URLs);
also keep the provider's own point-in-time recovery on.

## Costs (estimates, India regions, December 2026; check current prices)

| Item | Estimate per month |
| --- | --- |
| VM 4 vCPU / 16 GB / 100 GB SSD (DigitalOcean Bangalore, AWS Mumbai, GCP Mumbai, Hetzner is cheaper but not in India) | ₹6,000-12,000 (about US$70-140) |
| Managed PostgreSQL instead of local (optional) | ₹2,500-6,000 |
| Off-site backup storage (50 GB S3-compatible) | ₹100-300 |
| SMS sign-in codes | about ₹0.15-0.30 per SMS in India (DLT route), more via international senders |
| Google Places (address search when creating properties) | Usually within the free monthly credit at pilot volume |
| Firebase push, Let's Encrypt, Caddy | Free |
| Apple Developer Program / Google Play | US$99 per year / US$25 once |

## What has and has not been tested

Checked when this was written: `docker compose config` with a generated `.env`, shellcheck
on every script, hadolint on the Dockerfile, the image's manifest step and the turbo build
scope (22 tasks: the three apps and their packages). **Not yet run on a Docker host:** the
image build, first boot, migrations in containers, TLS issuance, and the backup/restore
round trip. Do one full dry run on a throwaway VM before the pilot.
