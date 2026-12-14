/**
 * Plan and apply the Condo-side setup for a Gate pilot (used by bin/condo-setup.js).
 *
 * Everything goes through Condo's public GraphQL API with an admin or support token, using
 * Condo's real operation names (apps/condo/schema.graphql):
 *   Organization, allOrganizationEmployeeRoles / createOrganizationEmployeeRole,
 *   allOidcClients / createOidcClient / updateOidcClient,
 *   allB2BApps / createB2BApp / updateB2BApp, allB2BAppContexts / createB2BAppContext,
 *   allB2BAppRoles / createB2BAppRole, allOrganizationEmployees / inviteNewOrganizationEmployee,
 *   allProperties, authenticateUserWithEmailAndPassword.
 *
 * buildPlan() only reads. Each step it returns says what exists and what it would do;
 * applyPlan() runs the steps that need a change, in order. Running the script twice is safe:
 * the second plan finds everything in place.
 */
const crypto = require('crypto')

const SENDER = { dv: 1, sender: { dv: 1, fingerprint: 'gate-condo-setup' } }
const GUARD_ROLE_NAME = 'Guard'
const DEFAULT_APP_NAME = 'Society Gate'
const DEFAULT_OIDC_CLIENT_ID = 'gate'

// Every permission flag on OrganizationEmployeeRole (OrganizationEmployeeRoleCreateInput).
// The Guard role turns all of them off: guards only use the Gate service, never Condo's web app.
const ROLE_PERMISSION_FLAGS = [
    'canManageOrganization', 'canReadEmployees', 'canManageEmployees', 'canManageRoles', 'canManageIntegrations',
    'canReadProperties', 'canManageProperties', 'canReadDocuments', 'canManageDocuments', 'canReadTickets',
    'canManageTickets', 'canManageMeters', 'canManageMeterReadings', 'canReadContacts', 'canManageContacts',
    'canManageContactRoles', 'canManageTicketComments', 'canShareTickets', 'canReadBillingReceipts',
    'canImportBillingReceipts', 'canReadPayments', 'canInviteNewOrganizationEmployees', 'canBeAssignedAsResponsible',
    'canBeAssignedAsExecutor', 'canManageTicketPropertyHints', 'canManagePropertyScopes', 'canManageBankAccounts',
    'canManageBankAccountReportTasks', 'canManageBankIntegrationAccountContexts',
    'canManageBankIntegrationOrganizationContexts', 'canManageBankContractorAccounts', 'canManageBankTransactions',
    'canManageBankAccountReports', 'canReadIncidents', 'canManageIncidents', 'canReadNewsItems', 'canManageNewsItems',
    'canManageNewsItemTemplates', 'canManageCallRecords', 'canDownloadCallRecords', 'canManageMobileFeatureConfigs',
    'canManageB2BApps', 'canReadAnalytics', 'canReadInvoices', 'canManageInvoices', 'canReadMarketItems',
    'canManageMarketItems', 'canReadMeters', 'canReadSettings', 'canReadExternalReports', 'canReadServices',
    'canReadCallRecords', 'canReadMarketItemPrices', 'canManageMarketItemPrices', 'canReadMarketPriceScopes',
    'canManageMarketPriceScopes', 'canReadPaymentsWithInvoices', 'canReadMarketplace', 'canManageMarketplace',
    'canReadTour', 'canManageTour', 'canReadMarketSetting', 'canManageMarketSetting', 'canManageTicketAutoAssignments',
    'canManageOrganizationEmployeeRequests', 'canManageSubscriptions',
]

class CondoApiError extends Error {
    constructor (message, errors) {
        super(message)
        this.name = 'CondoApiError'
        this.errors = errors
    }
}

/** A minimal GraphQL caller for Condo's /admin/api. */
function createCondoGql ({ url, token, fetchImpl = globalThis.fetch }) {
    if (!url) throw new Error('Condo API url is required (e.g. https://condo.example.com/admin/api)')
    return async function gql (query, variables = {}) {
        const headers = { 'content-type': 'application/json' }
        if (token) headers.authorization = `Bearer ${token}`
        const response = await fetchImpl(url, { method: 'POST', headers, body: JSON.stringify({ query, variables }) })
        const text = await response.text()
        let body
        try {
            body = JSON.parse(text)
        } catch (err) {
            throw new CondoApiError(`Condo answered ${response.status} with non-JSON: ${text.slice(0, 200)}`)
        }
        if (body.errors && body.errors.length) {
            throw new CondoApiError(body.errors.map(error => error.message).join('; '), body.errors)
        }
        return body.data
    }
}

/** Signs a staff admin/support user in and returns their bearer token. */
async function signIn (gql, { email, password, captcha }) {
    const data = await gql(`mutation ($data: AuthenticateUserWithEmailAndPasswordInput!) {
        result: authenticateUserWithEmailAndPassword(data: $data) { token item { id name isAdmin isSupport } }
    }`, { data: { ...SENDER, userType: 'staff', email, password, ...(captcha ? { captcha } : {}) } })
    const result = data && data.result
    if (!result || !result.token) throw new Error('Condo sign-in returned no token')
    if (!result.item || !(result.item.isAdmin || result.item.isSupport)) {
        throw new Error('This Condo user is not an admin or support user; creating the mini-app and OIDC client needs one')
    }
    return result.token
}

/** E.164 for Indian numbers written the usual ways; other numbers must already carry a +. */
function normalizePhone (raw) {
    const digits = String(raw || '').replace(/[^\d+]/g, '')
    if (!digits) return null
    if (digits.startsWith('+')) return /^\+\d{8,15}$/.test(digits) ? digits : null
    if (/^0?\d{10}$/.test(digits)) return `+91${digits.slice(-10)}`
    if (/^91\d{10}$/.test(digits)) return `+${digits}`
    return null
}

/**
 * Guard list CSV: a header row with name and phone (email and position optional), any column order.
 * Returns { rows, problems }.
 */
function parseGuardsCsv (text) {
    const lines = String(text || '').replace(/^\uFEFF/, '').split(/\r?\n/).filter(line => line.trim())
    if (!lines.length) return { rows: [], problems: ['the guards file is empty'] }
    const split = (line) => line.split(',').map(cell => cell.trim().replace(/^"(.*)"$/, '$1'))
    const header = split(lines[0]).map(cell => cell.toLowerCase())
    const col = (name) => header.indexOf(name)
    if (col('name') < 0 || col('phone') < 0) return { rows: [], problems: ['the guards file needs "name" and "phone" columns'] }
    const rows = []
    const problems = []
    lines.slice(1).forEach((line, index) => {
        const cells = split(line)
        const phone = normalizePhone(cells[col('phone')])
        const name = cells[col('name')]
        if (!name || !phone) {
            problems.push(`row ${index + 2}: needs a name and a valid phone`)
            return
        }
        rows.push({
            name,
            phone,
            email: col('email') >= 0 && cells[col('email')] ? cells[col('email')] : null,
            position: col('position') >= 0 && cells[col('position')] ? cells[col('position')] : GUARD_ROLE_NAME,
        })
    })
    return { rows, problems }
}

function trimSlash (url) {
    return String(url || '').replace(/\/+$/, '')
}

/**
 * Reads Condo and returns the plan.
 *
 * options: {
 *   organizationId (required), gateUrl (required, the Gate service's public URL),
 *   appName?, oidcClientId?, oidcClientSecret?, propertyId?, guards?: [{ name, phone, email, position }],
 *   extraAppRoles?: [role name], site?: { name, siteType, timezone, gateName, adminEmail },
 *   gateSiteExists?: async (propertyId) => boolean | null   // null = could not check
 * }
 * Returns { facts, steps, warnings }. A step is { key, title, status: 'ok' | 'create' | 'update' | 'skip' | 'blocked', detail, apply? }.
 */
async function buildPlan (gql, options) {
    const {
        organizationId,
        gateUrl,
        appName = DEFAULT_APP_NAME,
        oidcClientId = DEFAULT_OIDC_CLIENT_ID,
        propertyId,
        guards = [],
        extraAppRoles = [],
        site,
        gateSiteExists,
    } = options
    if (!organizationId) throw new Error('organizationId is required')
    if (!gateUrl) throw new Error('gateUrl is required')

    const base = trimSlash(gateUrl)
    const appUrl = `${base}/admin`
    const redirectUri = `${base}/oidc/callback`
    const steps = []
    const warnings = []
    const state = {}
    const facts = { organizationId, appUrl, redirectUri }

    // 1. Organization
    const orgData = await gql('query ($id: ID!) { org: Organization(where: { id: $id }) { id name } }', { id: organizationId })
    if (!orgData || !orgData.org) throw new Error(`Condo organization ${organizationId} not found, or this user cannot read it`)
    facts.organizationName = orgData.org.name

    // 2. Guard role
    const roles = (await gql(`query ($org: ID!) {
        roles: allOrganizationEmployeeRoles(where: { organization: { id: $org }, deletedAt: null }, first: 100) { id name canManageB2BApps }
    }`, { org: organizationId })).roles || []
    const guardRole = roles.find(role => role.name === GUARD_ROLE_NAME)
    if (guardRole) {
        state.guardRoleId = guardRole.id
        steps.push({ key: 'guardRole', title: `Employee role "${GUARD_ROLE_NAME}"`, status: 'ok', detail: `exists (${guardRole.id})` })
    } else {
        steps.push({
            key: 'guardRole',
            title: `Employee role "${GUARD_ROLE_NAME}"`,
            status: 'create',
            detail: 'create with every Condo permission off (guards only use the Gate app)',
            apply: async () => {
                const flags = Object.fromEntries(ROLE_PERMISSION_FLAGS.map(flag => [flag, false]))
                const data = await gql(`mutation ($data: OrganizationEmployeeRoleCreateInput!) {
                    role: createOrganizationEmployeeRole(data: $data) { id name }
                }`, { data: {
                    ...SENDER,
                    ...flags,
                    organization: { connect: { id: organizationId } },
                    name: GUARD_ROLE_NAME,
                    description: 'Security guards at the gate. Uses the Society Guard app only.',
                    ticketVisibilityType: 'assigned',
                } })
                state.guardRoleId = data.role.id
                return data.role.id
            },
        })
    }

    // 3. OIDC client, so the admin pages can sign staff in through Condo
    const clients = (await gql(`query ($clientId: String) {
        clients: allOidcClients(where: { clientId: $clientId, deletedAt: null }, first: 1) { id clientId isEnabled payload }
    }`, { clientId: oidcClientId })).clients || []
    const client = clients[0]
    if (!client) {
        const secret = options.oidcClientSecret || crypto.randomBytes(24).toString('base64url')
        steps.push({
            key: 'oidcClient',
            title: `OIDC client "${oidcClientId}"`,
            status: 'create',
            detail: `create with redirect ${redirectUri}`,
            apply: async () => {
                const data = await gql('mutation ($data: OidcClientCreateInput!) { client: createOidcClient(data: $data) { id } }', { data: {
                    ...SENDER,
                    clientId: oidcClientId,
                    name: appName,
                    isEnabled: true,
                    payload: {
                        client_id: oidcClientId,
                        client_secret: secret,
                        redirect_uris: [redirectUri],
                        response_types: ['code id_token', 'code', 'id_token'],
                        grant_types: ['implicit', 'authorization_code', 'refresh_token'],
                        token_endpoint_auth_method: 'client_secret_basic',
                    },
                } })
                state.oidcClientDbId = data.client.id
                state.oidcClientSecret = secret
                return data.client.id
            },
        })
    } else {
        state.oidcClientDbId = client.id
        const payload = client.payload || {}
        state.oidcClientSecret = payload.client_secret || null
        const uris = Array.isArray(payload.redirect_uris) ? payload.redirect_uris : []
        if (uris.includes(redirectUri) && client.isEnabled) {
            steps.push({ key: 'oidcClient', title: `OIDC client "${oidcClientId}"`, status: 'ok', detail: `exists (${client.id})` })
        } else {
            steps.push({
                key: 'oidcClient',
                title: `OIDC client "${oidcClientId}"`,
                status: 'update',
                detail: `${client.isEnabled ? '' : 'enable it; '}add redirect ${redirectUri}`,
                apply: async () => {
                    await gql('mutation ($id: ID!, $data: OidcClientUpdateInput!) { client: updateOidcClient(id: $id, data: $data) { id } }', {
                        id: client.id,
                        data: { ...SENDER, isEnabled: true, payload: { ...payload, redirect_uris: Array.from(new Set([...uris, redirectUri])) } },
                    })
                    return client.id
                },
            })
        }
    }

    // 4. The Gate admin as a B2B mini-app
    const apps = (await gql(`query ($name: String) {
        apps: allB2BApps(where: { name: $name, deletedAt: null }, first: 1) { id name appUrl oidcClient { id } contextDefaultStatus }
    }`, { name: appName })).apps || []
    const app = apps[0]
    const appFields = {
        appUrl,
        shortDescription: 'Visitor approvals, guest passes, daily help, parcels and gate logs',
        developer: 'Lampost',
        isHidden: true,
        isGlobal: false,
        isPublic: false,
        hasDynamicTitle: false,
        category: 'OTHER',
        menuCategory: 'PROPERTIES',
        icon: 'DoorOpen',
        contextDefaultStatus: 'Finished',
    }
    if (!app) {
        steps.push({
            key: 'b2bApp',
            title: `Mini-app "${appName}"`,
            status: 'create',
            detail: `create, hidden from the catalogue, opening ${appUrl}`,
            apply: async () => {
                const data = await gql('mutation ($data: B2BAppCreateInput!) { app: createB2BApp(data: $data) { id } }', { data: {
                    ...SENDER,
                    name: appName,
                    ...appFields,
                    ...(state.oidcClientDbId ? { oidcClient: { connect: { id: state.oidcClientDbId } } } : {}),
                } })
                state.appId = data.app.id
                return data.app.id
            },
        })
    } else {
        state.appId = app.id
        const needsUrl = app.appUrl !== appUrl
        const needsOidc = !app.oidcClient || (client && app.oidcClient.id !== client.id)
        if (!needsUrl && !needsOidc) {
            steps.push({ key: 'b2bApp', title: `Mini-app "${appName}"`, status: 'ok', detail: `exists (${app.id})` })
        } else {
            steps.push({
                key: 'b2bApp',
                title: `Mini-app "${appName}"`,
                status: 'update',
                detail: [needsUrl ? `appUrl ${app.appUrl} → ${appUrl}` : null, needsOidc ? 'link the OIDC client' : null].filter(Boolean).join('; '),
                apply: async () => {
                    await gql('mutation ($id: ID!, $data: B2BAppUpdateInput!) { app: updateB2BApp(id: $id, data: $data) { id } }', {
                        id: app.id,
                        data: { ...SENDER, appUrl, ...(state.oidcClientDbId ? { oidcClient: { connect: { id: state.oidcClientDbId } } } : {}) },
                    })
                    return app.id
                },
            })
        }
    }

    // 5. Connect the mini-app to the organization
    const contexts = app
        ? ((await gql(`query ($app: ID!, $org: ID!) {
            contexts: allB2BAppContexts(where: { app: { id: $app }, organization: { id: $org }, deletedAt: null }, first: 1) { id status }
        }`, { app: app.id, org: organizationId })).contexts || [])
        : []
    if (contexts[0]) {
        steps.push({ key: 'b2bContext', title: 'Mini-app connected to the organization', status: 'ok', detail: `context ${contexts[0].id} (${contexts[0].status})` })
    } else {
        steps.push({
            key: 'b2bContext',
            title: 'Mini-app connected to the organization',
            status: 'create',
            detail: 'create the B2BAppContext (status Finished). Condo gives every role with "Manage mini-apps" access automatically.',
            apply: async () => {
                const data = await gql('mutation ($data: B2BAppContextCreateInput!) { context: createB2BAppContext(data: $data) { id } }', { data: {
                    ...SENDER,
                    app: { connect: { id: state.appId } },
                    organization: { connect: { id: organizationId } },
                    status: 'Finished',
                } })
                return data.context.id
            },
        })
    }

    // 6. Extra roles that should see the Gate admin (roles with canManageB2BApps get it from Condo)
    for (const roleName of extraAppRoles) {
        const role = roles.find(item => item.name === roleName)
        if (!role) {
            steps.push({ key: `appRole:${roleName}`, title: `Gate admin for role "${roleName}"`, status: 'blocked', detail: 'no such role in this organization' })
            continue
        }
        if (role.canManageB2BApps) {
            steps.push({ key: `appRole:${roleName}`, title: `Gate admin for role "${roleName}"`, status: 'ok', detail: 'role can manage mini-apps, Condo grants access itself' })
            continue
        }
        const existing = app
            ? ((await gql(`query ($app: ID!, $role: ID!) {
                appRoles: allB2BAppRoles(where: { app: { id: $app }, role: { id: $role }, deletedAt: null }, first: 1) { id }
            }`, { app: app.id, role: role.id })).appRoles || [])
            : []
        if (existing[0]) {
            steps.push({ key: `appRole:${roleName}`, title: `Gate admin for role "${roleName}"`, status: 'ok', detail: `exists (${existing[0].id})` })
        } else {
            steps.push({
                key: `appRole:${roleName}`,
                title: `Gate admin for role "${roleName}"`,
                status: 'create',
                detail: 'create a B2BAppRole',
                apply: async () => {
                    const data = await gql('mutation ($data: B2BAppRoleCreateInput!) { appRole: createB2BAppRole(data: $data) { id } }', { data: {
                        ...SENDER,
                        app: { connect: { id: state.appId } },
                        role: { connect: { id: role.id } },
                        permissions: {},
                    } })
                    return data.appRole.id
                },
            })
        }
    }

    // 7. Guards as Condo employees with the Guard role
    for (const guard of guards) {
        const found = (await gql(`query ($org: ID!, $phone: String) {
            employees: allOrganizationEmployees(where: { organization: { id: $org }, phone: $phone, deletedAt: null }, first: 1) { id role { id name } }
        }`, { org: organizationId, phone: guard.phone })).employees || []
        const key = `guard:${guard.phone}`
        if (found[0]) {
            const roleName = found[0].role && found[0].role.name
            steps.push({
                key,
                title: `Guard ${guard.name} (${guard.phone})`,
                status: 'ok',
                detail: roleName === GUARD_ROLE_NAME ? 'already an employee with the Guard role' : `already an employee (role "${roleName || 'none'}"); left unchanged`,
            })
            continue
        }
        steps.push({
            key,
            title: `Guard ${guard.name} (${guard.phone})`,
            status: 'create',
            detail: 'invite as an employee with the Guard role',
            apply: async () => {
                const data = await gql('mutation ($data: InviteNewOrganizationEmployeeInput!) { employee: inviteNewOrganizationEmployee(data: $data) { id } }', { data: {
                    ...SENDER,
                    organization: { id: organizationId },
                    role: { id: state.guardRoleId },
                    name: guard.name,
                    phone: guard.phone,
                    ...(guard.email ? { email: guard.email } : {}),
                    position: guard.position || GUARD_ROLE_NAME,
                } })
                return data.employee.id
            },
        })
    }

    // 8. Property the Gate site maps to
    const properties = (await gql(`query ($org: ID!) {
        properties: allProperties(where: { organization: { id: $org }, deletedAt: null }, first: 200, sortBy: [createdAt_ASC]) { id address name }
    }`, { org: organizationId })).properties || []
    let property = null
    if (propertyId) {
        property = properties.find(item => item.id === propertyId) || null
        if (!property) warnings.push(`property ${propertyId} is not one of this organization's ${properties.length} properties`)
    } else if (properties.length === 1) {
        property = properties[0]
    } else if (properties.length > 1) {
        warnings.push(`the organization has ${properties.length} properties: pass --property-id to choose the one the Gate site covers`)
    } else {
        warnings.push('the organization has no properties yet: import the society\'s buildings in Condo first')
    }
    facts.properties = properties.map(item => ({ id: item.id, address: item.address }))
    facts.propertyId = property ? property.id : null

    // 9. The Gate site for that property
    if (site) {
        if (!property) {
            steps.push({ key: 'gateSite', title: `Gate site "${site.name}"`, status: 'blocked', detail: 'needs a Condo property (see the warning above)' })
        } else {
            const exists = gateSiteExists ? await gateSiteExists(property.id) : null
            if (exists === true) {
                steps.push({ key: 'gateSite', title: `Gate site "${site.name}"`, status: 'ok', detail: `a Gate site already covers property ${property.id}` })
            } else {
                steps.push({
                    key: 'gateSite',
                    title: `Gate site "${site.name}"`,
                    status: 'create',
                    detail: exists === null
                        ? `run bin/create-site.js for property ${property.id} (could not check the Gate for an existing site: pass --gate-token, or skip with --skip-site if it exists)`
                        : `run bin/create-site.js for property ${property.id}`,
                    createSiteInput: {
                        name: site.name,
                        siteType: site.siteType || 'society',
                        timezone: site.timezone || 'Asia/Kolkata',
                        gateName: site.gateName || 'Main gate',
                        adminEmail: site.adminEmail,
                        condoOrganizationId: organizationId,
                        condoPropertyId: property.id,
                        ...(site.pin ? { pin: site.pin } : {}),
                    },
                })
            }
        }
    }

    return { facts, steps, warnings, state }
}

/**
 * Runs every step that needs a change, in order, and stops at the first failure.
 * runCreateSite(input) is injected by the CLI (it spawns bin/create-site.js).
 */
async function applyPlan (plan, { runCreateSite, log = () => null } = {}) {
    const results = []
    for (const step of plan.steps) {
        if (step.status === 'ok' || step.status === 'skip') continue
        if (step.status === 'blocked') {
            results.push({ key: step.key, status: 'blocked', detail: step.detail })
            continue
        }
        if (step.key === 'gateSite') {
            if (!runCreateSite) {
                results.push({ key: step.key, status: 'skipped', detail: 'no create-site runner' })
                continue
            }
            log(`→ ${step.title}`)
            const output = await runCreateSite(step.createSiteInput)
            results.push({ key: step.key, status: 'done', detail: output })
            continue
        }
        log(`→ ${step.title}`)
        const id = await step.apply()
        results.push({ key: step.key, status: 'done', id })
    }
    return results
}

/** The OIDC_CONDO_CLIENT_CONFIG value for apps/gate/.env, once the client secret is known. */
function gateOidcEnv ({ condoServerUrl, oidcClientId = DEFAULT_OIDC_CLIENT_ID, clientSecret }) {
    if (!clientSecret) return null
    return JSON.stringify({ serverUrl: trimSlash(condoServerUrl), clientId: oidcClientId, clientSecret })
}

/**
 * Condo settings a pilot needs, as Condo reads them (apps/condo/domains/notification/adapters/smsAdapter.js,
 * domains/user/utils/hCaptcha.js, domains/user/schema/ConfirmPhoneActionService.js, notification constants).
 * env: the Condo .env values if the operator passed --condo-env, else {} (then everything shows "check").
 */
function condoEnvChecklist (env = {}, { production = true } = {}) {
    const has = (key) => Boolean(env[key] && String(env[key]).trim())
    const known = Object.keys(env).length > 0
    const state = (ok) => (!known ? 'check' : ok ? 'ok' : 'missing')
    const items = []
    const provider = env.SMS_PROVIDER || 'SMS'
    const providerConfigKey = { SMS: 'SMSRU_API_CONFIG', SMSC: 'SMSCRU_API_CONFIG', TWILIO: 'TWILIO_API_CONFIG', INSTASENT: 'INSTASENT_API_CONFIG' }[provider]
    items.push({ key: 'SMS_PROVIDER', state: state(has('SMS_PROVIDER')), note: 'SMS | SMSC | TWILIO | INSTASENT. Unset means "SMS" (sms.ru, Russia only). For India use TWILIO or INSTASENT.' })
    if (providerConfigKey) items.push({ key: providerConfigKey, state: state(has(providerConfigKey)), note: provider === 'TWILIO' ? 'JSON with accountSid, authToken, fromNumber' : 'JSON credentials for the chosen provider' })
    const prefixes = String(env.SMS_ALLOWED_PHONE_PREFIXES || '')
    items.push({
        key: 'SMS_ALLOWED_PHONE_PREFIXES',
        state: !known ? 'check' : (!prefixes.trim() || prefixes.split(',').map(p => p.trim()).some(p => p === '*' || p === '+91' || p === '+9')) ? 'ok' : 'missing',
        note: 'comma-separated; must allow +91 (unset allows every prefix)',
    })
    items.push({ key: 'SMS_WHITE_LIST', state: known ? (has('SMS_WHITE_LIST') ? (production ? 'review' : 'ok') : (production ? 'ok' : 'check')) : 'check', note: 'JSON {"+91…": "code"}: fixed codes and no real SMS for test phones. Keep only test numbers in production.' })
    items.push({ key: 'SMS_TEST_PHONE', state: 'optional', note: 'phone used by Condo\'s SMS adapter self-test' })
    items.push({ key: 'MAX_SMS_FOR_PHONE_BY_DAY / MAX_SMS_FOR_IP_BY_DAY', state: 'optional', note: 'raise for a gate office that signs many residents up from one IP' })
    const captchaOff = String(env.DISABLE_CAPTCHA) === 'true'
    items.push({
        key: 'DISABLE_CAPTCHA',
        state: !known ? 'check' : production ? (captchaOff ? 'missing' : 'ok') : 'ok',
        note: production ? 'must NOT be "true" in production' : '"true" is fine for local and test only',
    })
    items.push({ key: 'HCAPTCHA_CONFIG', state: !known ? 'check' : (captchaOff || has('HCAPTCHA_CONFIG') ? 'ok' : 'missing'), note: 'hCaptcha keys; the Resident app sends the captcha token at phone sign-in' })
    items.push({ key: 'FIREBASE_CONFIG_JSON', state: state(has('FIREBASE_CONFIG_JSON')), note: 'Condo\'s own pushes (notices, ticket updates) to Android' })
    items.push({ key: 'APPLE_CONFIG_JSON', state: state(has('APPLE_CONFIG_JSON')), note: 'Condo\'s own pushes to iOS' })
    items.push({ key: 'PUSH_ADAPTER_SETTINGS / PUSH_MESSAGE_OVERRIDES', state: 'optional', note: 'push transport tuning' })
    return items
}

function formatPlan (plan) {
    const icon = { ok: '✓', create: '+', update: '~', blocked: '!', skip: '-' }
    const lines = [`Organization: ${plan.facts.organizationName} (${plan.facts.organizationId})`, `Gate admin URL: ${plan.facts.appUrl}`, '']
    for (const step of plan.steps) lines.push(`${icon[step.status] || '?'} ${step.title}: ${step.detail}`)
    if (plan.warnings.length) {
        lines.push('', 'Warnings:')
        for (const warning of plan.warnings) lines.push(`  ! ${warning}`)
    }
    return lines.join('\n')
}

function formatChecklist (items) {
    return items.map(item => `  [${item.state}] ${item.key}: ${item.note}`).join('\n')
}

module.exports = {
    GUARD_ROLE_NAME,
    ROLE_PERMISSION_FLAGS,
    CondoApiError,
    createCondoGql,
    signIn,
    normalizePhone,
    parseGuardsCsv,
    buildPlan,
    applyPlan,
    gateOidcEnv,
    condoEnvChecklist,
    formatPlan,
    formatChecklist,
}
