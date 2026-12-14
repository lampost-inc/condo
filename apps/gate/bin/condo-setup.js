#!/usr/bin/env node
/**
 * Prepares a Condo organization for a Gate pilot. Dry run by default: it reads Condo and
 * prints what it would do. Add --apply to make the changes. Safe to run again.
 *
 *   node apps/gate/bin/condo-setup.js \
 *     --condo-url https://condo.example.com \
 *     --organization-id <uuid> \
 *     --gate-url https://gate.example.com \
 *     [--property-id <uuid>] [--guards guards.csv] [--app-role "Manager"]... \
 *     [--site-name "Green Park" --site-type society --admin-email manager@example.com [--gate-name "Main gate"] [--timezone Asia/Kolkata]] \
 *     [--gate-token <Gate admin bearer token>] [--skip-site] \
 *     [--condo-env path/to/apps/condo/.env] [--dev] \
 *     [--apply]
 *
 * Condo credentials (an admin or support user; never pass them as arguments):
 *   CONDO_TOKEN=<bearer token>   or   CONDO_EMAIL=… CONDO_PASSWORD=… [CONDO_CAPTCHA=…]
 *
 * What it sets up (see condo-setup.plan.js for the exact Condo operations):
 *   1. the "Guard" employee role, with every Condo permission off;
 *   2. the OIDC client the Gate admin pages sign in with;
 *   3. the Gate admin as a hidden B2B mini-app, connected to the organization;
 *   4. optional extra roles that should see the Gate admin;
 *   5. optional guard employees from a CSV (name, phone[, email, position]);
 *   6. optional Gate site for the organization's property (runs bin/create-site.js);
 * and prints the Condo settings a pilot needs (SMS to +91, captcha, push).
 */
const { execFile } = require('child_process')
const fs = require('fs')
const path = require('path')
const { promisify } = require('util')

const {
    applyPlan,
    buildPlan,
    condoEnvChecklist,
    createCondoGql,
    formatChecklist,
    formatPlan,
    gateOidcEnv,
    parseGuardsCsv,
    signIn,
} = require('./condo-setup.plan')

const run = promisify(execFile)

function parseArgs (argv) {
    const args = { appRoles: [] }
    const flags = new Set(['--apply', '--skip-site', '--dev', '--help'])
    for (let i = 0; i < argv.length; i++) {
        const arg = argv[i]
        if (flags.has(arg)) {
            args[arg.slice(2)] = true
            continue
        }
        if (!arg.startsWith('--')) throw new Error(`unexpected argument: ${arg}`)
        const value = argv[i + 1]
        if (value === undefined || value.startsWith('--')) throw new Error(`${arg} needs a value`)
        i++
        if (arg === '--app-role') args.appRoles.push(value)
        else args[arg.slice(2)] = value
    }
    return args
}

function readEnvFile (file) {
    const env = {}
    for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
        const match = /^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/.exec(line)
        if (!match) continue
        env[match[1]] = match[2].replace(/^'(.*)'$/, '$1').replace(/^"(.*)"$/, '$1')
    }
    return env
}

/** Asks the Gate service whether a site already covers a Condo property (needs a Gate admin/support token). */
function gateSiteChecker (gateUrl, gateToken) {
    if (!gateToken) return null
    const gateGql = createCondoGql({ url: `${gateUrl.replace(/\/+$/, '')}/admin/api`, token: gateToken })
    return async (propertyId) => {
        try {
            const data = await gateGql('query ($p: ID) { sites: allSites(where: { condoPropertyId: $p, deletedAt: null }, first: 1) { id } }', { p: propertyId })
            return Boolean(data.sites && data.sites.length)
        } catch (err) {
            console.warn(`  (could not check the Gate for an existing site: ${err.message})`)
            return null
        }
    }
}

async function runCreateSite (input) {
    // Runs inside the gate workspace so @gate/* imports and apps/gate/.env resolve.
    const { stdout } = await run('yarn', ['workspace', '@app/gate', 'node', './bin/create-site.js', JSON.stringify(input)], {
        cwd: path.resolve(__dirname, '..', '..', '..'),
        maxBuffer: 10 * 1024 * 1024,
    })
    return stdout.trim()
}

async function main (argv) {
    const args = parseArgs(argv)
    if (args.help) {
        console.info(fs.readFileSync(__filename, 'utf8').split('*/')[0])
        return
    }
    const condoUrl = (args['condo-url'] || process.env.CONDO_URL || '').replace(/\/+$/, '')
    if (!condoUrl) throw new Error('--condo-url (or CONDO_URL) is required')
    if (!args['organization-id']) throw new Error('--organization-id is required')
    if (!args['gate-url']) throw new Error('--gate-url is required (the Gate service\'s public URL)')
    const apiUrl = condoUrl.endsWith('/admin/api') ? condoUrl : `${condoUrl}/admin/api`
    const condoServerUrl = apiUrl.replace(/\/admin\/api$/, '')

    let token = process.env.CONDO_TOKEN
    if (!token) {
        if (!process.env.CONDO_EMAIL || !process.env.CONDO_PASSWORD) throw new Error('set CONDO_TOKEN, or CONDO_EMAIL and CONDO_PASSWORD, for a Condo admin or support user')
        token = await signIn(createCondoGql({ url: apiUrl }), {
            email: process.env.CONDO_EMAIL,
            password: process.env.CONDO_PASSWORD,
            captcha: process.env.CONDO_CAPTCHA,
        })
    }
    const gql = createCondoGql({ url: apiUrl, token })

    let guards = []
    if (args.guards) {
        const { rows, problems } = parseGuardsCsv(fs.readFileSync(args.guards, 'utf8'))
        for (const problem of problems) console.warn(`guards: ${problem}`)
        guards = rows
    }

    const wantsSite = !args['skip-site'] && args['site-name']
    if (wantsSite && !args['admin-email']) throw new Error('--admin-email is required with --site-name (the site\'s first administrator)')
    const plan = await buildPlan(gql, {
        organizationId: args['organization-id'],
        gateUrl: args['gate-url'],
        appName: args['app-name'],
        oidcClientId: args['oidc-client-id'],
        propertyId: args['property-id'],
        guards,
        extraAppRoles: args.appRoles,
        site: wantsSite ? {
            name: args['site-name'],
            siteType: args['site-type'],
            timezone: args.timezone,
            gateName: args['gate-name'],
            adminEmail: args['admin-email'],
        } : null,
        gateSiteExists: gateSiteChecker(args['gate-url'], args['gate-token']),
    })

    console.info(formatPlan(plan))

    if (args.apply) {
        console.info('\nApplying…')
        const results = await applyPlan(plan, { runCreateSite, log: (line) => console.info(line) })
        for (const result of results) console.info(`  ${result.status}: ${result.key}${result.id ? ` (${result.id})` : ''}${result.detail ? `\n${result.detail}` : ''}`)
    } else {
        console.info('\nDry run: nothing changed. Run again with --apply to make these changes.')
    }

    const oidcEnv = gateOidcEnv({ condoServerUrl, oidcClientId: args['oidc-client-id'], clientSecret: plan.state.oidcClientSecret })
    if (oidcEnv && (args.apply || plan.steps.some(step => step.key === 'oidcClient' && step.status === 'ok'))) {
        console.info('\nPut this in the Gate service\'s environment (apps/gate/.env), then restart it:')
        console.info(`OIDC_CONDO_CLIENT_CONFIG='${oidcEnv}'`)
    }

    const condoEnv = args['condo-env'] ? readEnvFile(args['condo-env']) : {}
    console.info(`\nCondo settings for the pilot${args['condo-env'] ? ` (from ${args['condo-env']})` : ' (pass --condo-env to check them)'}:`)
    console.info(formatChecklist(condoEnvChecklist(condoEnv, { production: !args.dev })))
}

if (require.main === module) {
    main(process.argv.slice(2)).then(() => process.exit(0)).catch((err) => {
        console.error(`condo-setup: ${err.message}`)
        process.exit(1)
    })
}

module.exports = { parseArgs, readEnvFile }
