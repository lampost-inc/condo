# CI on the fork (lampost-inc/condo)

`.github/workflows/society.ci.yml` runs on every push and pull request to `main` and
`society/**`, and on demand (Actions → society CI → Run workflow). Runners are GitHub's
`ubuntu-latest`; the fork is public, so the minutes are free. A newer push to the same
branch cancels the run in progress.

## Jobs

| Job | What it checks | Expected time |
| --- | --- | --- |
| `gate` | Postgres 16 + Redis (64 databases), `yarn install`, builds the gate's packages with turbo, condo-client typecheck + tests, migrates a test database, runs every gate test project (schema, unit, admin, pages), then starts two real gate servers with their workers (society on :4040, factory on :4041, development sign-in, contract seeds with a 4 s approval timeout) and runs the contract suite against them | 20–30 min cold, 12–18 min with the yarn and turbo caches |
| `lint` | ESLint on `apps/gate` and `packages/condo-client` (errors fail; up to 50 warnings allowed) | 6–10 min |
| `contract-mock` | The contract suite against the in-process mock server, plus the 50-visit load script | 2–3 min |
| `mobile` | `npm ci`, `tsc`, `expo lint`, jest (the live tests must reach the mock server, which the job starts), and bundles: resident + guard for Android, resident for iOS | 8–12 min |

All four run in parallel. On failure each job uploads its logs (test output, gate API and
worker logs, mock log) as an artifact kept for 7 days.

Local equivalents (build workspace, 14 Dec 2026): contract-mock 52 passed / 2 skipped and
load p95 ≈ 200 ms, 0 errors; mobile tsc and lint clean, 97/97 tests with the mock required,
all three bundles built. The gate job's commands follow `apps/gate/README.md` and the G3/G4
run recorded in `docs/plan/society-build.md`.

## Upstream workflows

The fork inherits Condo's own workflows. They need Condo's secrets, Docker registry,
self-hosted runners and private submodules, so each job that would start on the fork
(pushes to `main`, schedules, branch deletes, PRs to `main`) now begins with
`if: github.repository == 'open-condo-software/condo'`. Upstream behaviour is unchanged.
Guarded: `nodejs.condo.ci.yml` (its `authorize` job; every other job depends on it),
`packages.release.yml`, `packages.ui.sync-baseline.yml`, `gitexporter.yml`,
`nodejs.condo.k6.yml`, `deploy_cleanup.yml`, `remove_review.yaml`, `remove_review_cron.yml`.
Manual-only workflows (`deploy_*`) and the Figma token branches were left alone.

## Turning it on

1. On GitHub: the fork → **Settings → Actions → General** → "Allow all actions and reusable
   workflows" → Save. Forks start with Actions disabled; the **Actions** tab shows a button
   "I understand my workflows, go ahead and enable them". Press it once.
2. Push `society/main` (or any `society/*` branch). The run appears under **Actions → society CI**.
3. Scheduled upstream workflows stay off on forks by default; with the guards they would
   skip anyway.

## Follow-ups

- **yarn.lock (done, 15 Dec 2026).** Regenerated for the fork: it lists `@app/gate` and
  `@society/condo-client` and drops upstream's private submodule apps (callcenter, eps,
  insurance, …), which the fork can't check out. CI installs immutable again. After an upstream
  merge or a dependency change, run `yarn install --mode=update-lockfile` and commit the result;
  on a `yarn.lock` merge conflict take either side and regenerate the same way.
- **Lint debt:** at the time CI was added, `yarn eslint apps/gate packages/condo-client`
  reported 31 import-order/comma errors, all auto-fixable (`--fix`). The `lint` job fails
  until they're fixed; the test jobs are independent of it.
- **condo-client dev dependencies:** the package now declares `jest`, `ts-jest`,
  `typescript` and their types (from the yarn catalog), so its `yarn workspace` scripts and
  the turbo build find `tsc` and `jest` in CI.
- **actionlint** was not run on these files: installing it was blocked in the build
  workspace. The workflows were checked by YAML parsing, a structure check (runs-on, needs,
  pinned actions) and `bash -n` on every `run:` script. Running `actionlint` locally
  (`brew install actionlint`) before the first push is worthwhile.

## Self-hosted runners (lampost-inc, opt-in since 15 Dec 2026)

From 14 Dec 2026 every job defaulted to Lampost's self-hosted runners. No runner ever picked the
jobs up (every run from b5b7751 on sat in "Queued"), so on 15 Dec 2026 the defaults went back
to GitHub's `ubuntu-latest`, which is free for this public repository. The self-hosted runners
are now opt-in, one repository variable per job group, each holding a JSON array of labels
(Settings → Secrets and variables → Actions → Variables):

| Variable | Jobs | Self-hosted labels | Why |
| --- | --- | --- | --- |
| `SOCIETY_LINUX_RUNNER` | gate | `["self-hosted","Linux","X64","vps425"]` | needs Docker for the Postgres service and Redis |
| `SOCIETY_POOL_RUNNER` | lint, contract-mock | `["self-hosted","lampost-pool"]` | any free MacBook or vps425 runner |
| `SOCIETY_MAC_RUNNER` | mobile | `["self-hosted","macOS","ARM64","lampost-mac"]` | Expo bundling, fastest on the MacBook |

Unset (or `["ubuntu-latest"]`) means GitHub-hosted. Set a variable only after the checks below
pass, then watch one run: if its jobs stay "Queued", delete the variable again.

Before setting a variable:
1. **Runner group access:** in lampost-inc → Settings → Actions → Runner groups, the group that
   holds the MacBook and vps425 runners must allow this repository, and **"Allow public
   repositories"** must be on (the repo is a public fork). Otherwise jobs wait forever in "Queued".
2. **Outside contributors:** every job skips pull requests opened from other forks, so nobody
   outside the org can run code on these machines. Keep it that way; also keep "Require approval
   for all outside collaborators" on in the repository's Actions settings.
3. **vps425** needs Docker (it has it) and python3 with pip; `actions/setup-python` is tried first and
   only works on Ubuntu. The jobs pick random ports and remove their containers and processes at
   the end, so they can share the machine with sokoflow and construction-app jobs.
