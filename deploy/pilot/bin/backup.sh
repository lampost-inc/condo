#!/usr/bin/env bash
# Backs up the three databases (pg_dump custom format) and the two file volumes into
# $BACKUP_DIR/<UTC timestamp>/, deletes backups older than $BACKUP_KEEP_DAYS, and copies the
# new backup to $BACKUP_S3_URI when it is set (needs the aws CLI on the host).
#
#   sudo ./bin/backup.sh            # from cron, e.g. 30 2 * * *  (see README)
set -euo pipefail
# shellcheck source=SCRIPTDIR/_lib.sh
source "$(dirname "$0")/_lib.sh"

backup_root=$(env_get BACKUP_DIR /var/backups/society)
keep_days=$(env_get BACKUP_KEEP_DAYS 14)
s3_uri=$(env_get BACKUP_S3_URI)
s3_endpoint=$(env_get BACKUP_S3_ENDPOINT)

stamp=$(date -u +%Y%m%dT%H%M%SZ)
dest="$backup_root/$stamp"
mkdir -p "$dest"
chmod 700 "$backup_root" "$dest"

for pair in "${DB_SERVICES[@]}"; do
    db=${pair%%:*}
    service=${pair#*:}
    url=$(service_env "$service" DATABASE_URL)
    log "dumping $db"
    pg pg_dump --format=custom --no-owner --no-privileges "$url" > "$dest/$db.dump"
    # A dump smaller than 1 KB means pg_dump failed silently or the DB is empty: say so.
    if [ "$(stat -c %s "$dest/$db.dump")" -lt 1024 ]; then
        log "WARNING: $db.dump is under 1 KB"
    fi
done

for volume in "${MEDIA_VOLUMES[@]}"; do
    log "archiving volume $volume"
    docker run --rm \
        -v "${PROJECT}_${volume}:/data:ro" \
        -v "$dest:/backup" \
        alpine:3.21 tar czf "/backup/$volume.tgz" -C /data .
done

( cd "$dest" && sha256sum ./* > SHA256SUMS )
log "backup written to $dest ($(du -sh "$dest" | cut -f1))"

if [ -n "$s3_uri" ]; then
    if command -v aws > /dev/null; then
        endpoint_args=()
        if [ -n "$s3_endpoint" ]; then endpoint_args=(--endpoint-url "$s3_endpoint"); fi
        log "uploading to $s3_uri/$stamp/"
        aws "${endpoint_args[@]}" s3 cp --recursive --only-show-errors "$dest" "$s3_uri/$stamp/"
    else
        log "WARNING: BACKUP_S3_URI is set but the aws CLI is not installed; skipped upload"
    fi
fi

log "removing local backups older than $keep_days days"
find "$backup_root" -mindepth 1 -maxdepth 1 -type d -mtime +"$keep_days" -print -exec rm -rf {} +

touch "$backup_root/.last-success"
log "done"
