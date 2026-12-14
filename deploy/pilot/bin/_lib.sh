#!/usr/bin/env bash
# Shared helpers for the pilot ops scripts. Source it; don't run it.
# shellcheck shell=bash
# Variables below are used by the scripts that source this file.
# shellcheck disable=SC2034

PILOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
export PILOT_DIR
cd "$PILOT_DIR" || exit 1

if [ ! -f .env ]; then
    echo "No $PILOT_DIR/.env. Copy .env.example and run bin/gen-secrets.sh first." >&2
    exit 1
fi

# Compose project name (volume names are <project>_<volume>).
PROJECT="society-pilot"

log () { printf '%s %s\n' "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$*"; }

# env_get KEY [default]: a value from .env without sourcing it (values hold JSON).
env_get () {
    local line
    line=$(grep -E "^$1=" .env | tail -n 1 || true)
    if [ -n "$line" ]; then printf '%s' "${line#*=}"; else printf '%s' "${2:-}"; fi
}

# service_env SERVICE KEY: a service's resolved environment value from `docker compose config`.
service_env () {
    docker compose config --format json \
        | python3 -c 'import json,sys; print(json.load(sys.stdin)["services"][sys.argv[1]]["environment"][sys.argv[2]])' "$1" "$2"
}

# pg TOOL ARGS...: run a PostgreSQL 16 client tool on the compose network (reaches the local
# "postgres" service or a managed database). Uses the create-dbs service's image only.
pg () {
    local tool=$1
    shift
    docker compose run --rm --no-deps -T --entrypoint "$tool" create-dbs "$@"
}

# Database name -> compose service whose DATABASE_URL points at it.
DB_SERVICES=("condo:condo" "gate:gate" "address:address-service")
MEDIA_VOLUMES=("condo-media" "gate-media")
