# syntax=docker/dockerfile:1.7
#
# Pilot image for the society app: Condo + Gate service + address service in ONE image.
# Build from the repository root (the context must be the whole monorepo):
#
#   docker build -f apps/gate/Dockerfile -t society-app:$(git rev-parse --short HEAD) .
#
# It follows the root Dockerfile (same base: Python for kmigrator, Node 24, app user 999),
# but builds only the three apps the pilot runs instead of every app in the monorepo.
#
#   base → manifests → installer → builder → runtime
#
# Build args:
#   REGISTRY        image registry prefix (default docker.io)
#   APPS            turbo filters for what to build
#   YARN_IMMUTABLE  "true" (default) refuses a stale yarn.lock; set "false" only until the
#                   fork's yarn.lock has been regenerated with the new workspaces
#
# Estimates (4 vCPU / 16 GB VM, cold cache): install 6-10 min, build 15-25 min (the Condo
# Next.js build alone needs about 6 GB of heap). Final image about 4-5 GB uncompressed.

ARG REGISTRY=docker.io

FROM ${REGISTRY}/python:3.14-slim-bookworm AS python
FROM ${REGISTRY}/node:24-bookworm-slim AS node

FROM ${REGISTRY}/buildpack-deps:bookworm AS base

COPY --from=python /usr/local/ /usr/local/
COPY --from=node /usr/local/ /usr/local/
COPY --from=node /opt/ /opt/

ENV LANG=C.UTF-8 \
	NEXT_TELEMETRY_DISABLED=1 \
	TURBO_TELEMETRY_DISABLED=1

# Same as the root Dockerfile: app user, jemalloc, and Django + psycopg2 for kmigrator.
RUN set -ex \
	&& groupadd -r app --gid=999 \
	&& useradd --system --create-home --home /app --gid 999 --uid=999 --shell /bin/bash app \
	&& rm -f /usr/local/bin/docker-entrypoint.sh \
	&& apt-get update \
	&& apt-get install -y --no-install-recommends libjemalloc2 \
	&& rm -rf /var/lib/apt/lists/* \
	&& python3 -m pip install --no-cache-dir 'psycopg2-binary==2.9.10' 'Django==5.2' \
	&& node --version && python3 --version

# -----------------------------------------------------------------------------
# Only package manifests, so dependency install is cached until a manifest changes
# (the in-image equivalent of bin/prune.sh).
# -----------------------------------------------------------------------------
FROM base AS manifests
SHELL ["/bin/bash", "-o", "pipefail", "-c"]
WORKDIR /src
COPY . .
RUN mkdir -p /out \
	&& find . \( -name package.json -o -name yarn.lock \) -not -path '*/node_modules/*' -print0 \
	| xargs -0 cp --parents -t /out

# -----------------------------------------------------------------------------
FROM base AS installer
ARG YARN_IMMUTABLE=true
WORKDIR /app
COPY --from=manifests --chown=app:app /out /app
COPY --chown=app:app ./.yarn /app/.yarn
COPY --chown=app:app ./.yarnrc.yml /app/.yarnrc.yml
RUN --mount=type=cache,target=/usr/local/share/.cache/yarn \
	if [ "$YARN_IMMUTABLE" = "true" ]; then yarn install --immutable --inline-builds; \
	else YARN_ENABLE_IMMUTABLE_INSTALLS=false yarn install --inline-builds; fi

# -----------------------------------------------------------------------------
FROM base AS builder
ARG APPS="--filter=@app/condo --filter=@app/gate --filter=@app/address-service"
WORKDIR /app
COPY --chown=app:app . /app
COPY --from=installer --chown=app:app /app /app

# Build-time placeholders only (same idea as the root Dockerfile); real values come from
# the environment at runtime.
RUN printf '%s\n' \
	'COOKIE_SECRET=undefined' \
	'DATABASE_URL=undefined' \
	'REDIS_URL=undefined' \
	'FILE_FIELD_ADAPTER=local' \
	'NEXT_TELEMETRY_DISABLED=1' \
	'NODE_ENV=production' > /app/.env

# turbo.json makes "build" depend on "^build", so the @open-condo packages these apps use
# are built first.
RUN --mount=type=cache,target=/usr/local/share/.cache/yarn \
	--mount=type=cache,target=/app/.turbo \
	set -ex \
	&& yarn turbo run build ${APPS} \
	&& rm -f /app/.env \
	&& rm -rf /app/.config /app/.cache

# -----------------------------------------------------------------------------
FROM base AS runtime
ENV NODE_ENV=production
USER 999:999
WORKDIR /app
COPY --from=builder --chown=app:app /app /app
# Local file storage (FILE_FIELD_ADAPTER=local) writes here; mount a volume on it.
RUN mkdir -p /app/__media
# No default CMD: every service in deploy/pilot/docker-compose.yml sets its own command.
