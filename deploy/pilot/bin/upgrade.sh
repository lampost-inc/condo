#!/usr/bin/env bash
# Upgrades the pilot to the latest commit of the current branch:
#   1. git pull --ff-only (skip with --no-pull)
#   2. build the new image while the old containers keep serving
#   3. back up (skip with --no-backup)
#   4. `docker compose up -d`: the one-shot migrate services run, then the app containers are
#      recreated on the new image. Downtime is the container restart, usually 1-2 minutes.
#   5. wait for the health checks
#
#   sudo ./bin/upgrade.sh
set -euo pipefail
# shellcheck source=SCRIPTDIR/_lib.sh
source "$(dirname "$0")/_lib.sh"

pull=true
backup=true
for arg in "$@"; do
    case "$arg" in
        --no-pull) pull=false ;;
        --no-backup) backup=false ;;
        *) echo "usage: $0 [--no-pull] [--no-backup]" >&2; exit 2 ;;
    esac
done

repo_root=$(git -C "$PILOT_DIR" rev-parse --show-toplevel)
before=$(git -C "$repo_root" rev-parse --short HEAD)
if $pull; then
    log "pulling"
    git -C "$repo_root" pull --ff-only
fi
after=$(git -C "$repo_root" rev-parse --short HEAD)
log "upgrading $before -> $after"

log "building image (the running containers are not touched)"
docker compose build condo

if $backup; then
    "$PILOT_DIR/bin/backup.sh"
fi

log "applying: migrations, then app containers"
docker compose up -d --remove-orphans

log "waiting for the apps to report healthy"
for _ in $(seq 1 40); do
    if "$PILOT_DIR/bin/healthcheck.sh" --quiet; then
        log "upgrade to $after is healthy"
        exit 0
    fi
    sleep 15
done

log "NOT healthy after 10 minutes. Check: docker compose ps; docker compose logs --tail 200 gate condo"
log "Roll back: git checkout $before && sudo ./bin/upgrade.sh --no-pull (restore the backup if a migration changed data)"
exit 1
