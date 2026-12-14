#!/usr/bin/env bash
# Checks the pilot from the outside and the inside; exits non-zero on any problem and, if
# HEALTH_ALERT_WEBHOOK is set in .env, posts the problems to it (Slack/Google Chat/Discord
# style JSON {"text": ...}). Meant for cron every 5 minutes (see README).
#
#   ./bin/healthcheck.sh            # prints a report
#   ./bin/healthcheck.sh --quiet    # prints only problems
set -uo pipefail
# shellcheck source=SCRIPTDIR/_lib.sh
source "$(dirname "$0")/_lib.sh"

quiet=false
[ "${1:-}" = "--quiet" ] && quiet=true

problems=()
ok () { $quiet || log "ok: $*"; }
bad () { problems+=("$*"); log "PROBLEM: $*"; }

# 1. Public endpoints through Caddy (TLS, DNS, proxy, app, database, redis).
for host_key in CONDO_HOST GATE_HOST ADDRESS_HOST; do
    host=$(env_get "$host_key")
    if curl -fsS --max-time 15 "https://$host/server-health?checks=postgres,redis" > /dev/null; then
        ok "https://$host"
    else
        bad "https://$host/server-health is failing"
    fi
done

# 2. Containers: anything long-running that is not running, or unhealthy.
while IFS='|' read -r name state health; do
    [ -z "$name" ] && continue
    case "$name" in *migrate*|*create-dbs*) continue ;; esac
    if [ "$state" != "running" ]; then
        bad "container $name is $state"
    elif [ "$health" = "unhealthy" ]; then
        bad "container $name is unhealthy"
    fi
done < <(docker compose ps --all --format '{{.Service}}|{{.State}}|{{.Health}}')
ok "containers"

# 3. Disk space on / and on the Docker data root.
for path in / /var/lib/docker; do
    [ -d "$path" ] || continue
    used=$(df --output=pcent "$path" | tail -n 1 | tr -dc '0-9')
    if [ "${used:-0}" -ge 85 ]; then bad "disk $path is ${used}% full"; else ok "disk $path ${used}%"; fi
done

# 4. Last successful backup within 26 hours.
marker="$(env_get BACKUP_DIR /var/backups/society)/.last-success"
if [ -f "$marker" ] && [ -n "$(find "$marker" -mmin -1560)" ]; then
    ok "backup"
else
    bad "no successful backup in the last 26 hours"
fi

# 5. TLS certificate for the gate host expires in more than 14 days.
gate_host=$(env_get GATE_HOST)
expiry=$(echo | openssl s_client -servername "$gate_host" -connect "$gate_host:443" 2> /dev/null \
    | openssl x509 -noout -enddate 2> /dev/null | cut -d= -f2)
if [ -n "$expiry" ] && [ "$(date -d "$expiry" +%s)" -gt "$(date -d '+14 days' +%s)" ]; then
    ok "certificate valid until $expiry"
else
    bad "TLS certificate for $gate_host expires soon or could not be read (${expiry:-unknown})"
fi

if [ "${#problems[@]}" -eq 0 ]; then
    exit 0
fi

webhook=$(env_get HEALTH_ALERT_WEBHOOK)
if [ -n "$webhook" ]; then
    text="Society pilot on $(hostname): $(printf '%s; ' "${problems[@]}")"
    payload=$(python3 -c 'import json,sys; print(json.dumps({"text": sys.argv[1]}))' "$text")
    curl -fsS --max-time 10 -H 'Content-Type: application/json' -d "$payload" "$webhook" > /dev/null \
        || log "could not post to HEALTH_ALERT_WEBHOOK"
fi
exit 1
