#!/usr/bin/env bash
# Restores a backup made by bin/backup.sh: databases and file volumes. DESTRUCTIVE: current
# data in the three databases and both file volumes is replaced.
#
#   sudo ./bin/restore.sh /var/backups/society/20261214T023000Z
#   sudo ./bin/restore.sh /var/backups/society/20261214T023000Z --yes   # no prompt
set -euo pipefail
# shellcheck source=SCRIPTDIR/_lib.sh
source "$(dirname "$0")/_lib.sh"

src=${1:-}
if [ -z "$src" ] || [ ! -d "$src" ]; then
    echo "usage: $0 <backup directory> [--yes]" >&2
    exit 2
fi
src=$(cd "$src" && pwd)

( cd "$src" && sha256sum --check --quiet SHA256SUMS ) || { echo "checksum mismatch in $src" >&2; exit 1; }

if [ "${2:-}" != "--yes" ]; then
    read -r -p "Replace ALL current data with $src? Type 'restore' to continue: " answer
    [ "$answer" = "restore" ] || { echo "aborted"; exit 1; }
fi

log "stopping app containers (databases keep running)"
docker compose stop caddy condo condo-worker gate gate-worker address-service

for pair in "${DB_SERVICES[@]}"; do
    db=${pair%%:*}
    service=${pair#*:}
    [ -f "$src/$db.dump" ] || { log "no $db.dump, skipping"; continue; }
    url=$(service_env "$service" DATABASE_URL)
    log "restoring $db"
    pg pg_restore --clean --if-exists --no-owner --no-privileges --single-transaction \
        --dbname "$url" < "$src/$db.dump"
done

for volume in "${MEDIA_VOLUMES[@]}"; do
    [ -f "$src/$volume.tgz" ] || { log "no $volume.tgz, skipping"; continue; }
    log "restoring volume $volume"
    docker run --rm \
        -v "${PROJECT}_${volume}:/data" \
        -v "$src:/backup:ro" \
        alpine:3.21 sh -c 'find /data -mindepth 1 -delete && tar xzf "/backup/$1.tgz" -C /data' _ "$volume"
done

log "starting everything again (migrations run first)"
docker compose up -d
log "restore finished; run bin/healthcheck.sh in a minute"
