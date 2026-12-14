/**
 * Specs for the Condo pilot setup (bin/condo-setup.plan.js), against a fake Condo.
 * The fake checks every document and its variables against Condo's real schema
 * (apps/condo/schema.graphql), so a renamed operation or field fails here.
 *
 *   node --test apps/gate/bin/condo-setup.spec.js
 */
const assert = require('assert/strict')
const fs = require('fs')
const { describe, it, before } = require('node:test')
const path = require('path')

const { buildSchema, parse, validate, coerceInputValue, typeFromAST } = require('graphql')

const {
    GUARD_ROLE_NAME,
    ROLE_PERMISSION_FLAGS,
    applyPlan,
    buildPlan,
    condoEnvChecklist,
    createCondoGql,
    gateOidcEnv,
    normalizePhone,
    parseGuardsCsv,
} = require('./condo-setup.plan')

const ORG = '11111111-1111-4111-8111-111111111111'
const PROPERTY = '22222222-2222-4222-8222-222222222222'
const GATE_URL = 'https://gate.example.com/'

let schema

function checkAgainstCondo (query, variables) {
    const document = parse(query)
    const errors = validate(schema, document)
    assert.deepEqual(errors.map(error => error.message), [], `invalid document:\n${query}`)
    for (const definition of document.definitions) {
        for (const variable of definition.variableDefinitions || []) {
            const type = typeFromAST(schema, variable.type)
            const value = variables[variable.variable.name.value]
            if (value === undefined) continue
            coerceInputValue(value, type, (pathParts, _invalid, error) => {
                throw new Error(`variable $${variable.variable.name.value}${pathParts.length ? '.' + pathParts.join('.') : ''}: ${error.message}`)
            })
        }
    }
}

/** An in-memory Condo that answers the operations the setup uses. */
function fakeCondo (seed = {}) {
    const db = {
        org: { id: ORG, name: 'Green Park RWA' },
        roles: seed.roles || [{ id: 'role-admin', name: 'Administrator', canManageB2BApps: true }, { id: 'role-mgr', name: 'Manager', canManageB2BApps: false }],
        clients: seed.clients || [],
        apps: seed.apps || [],
        contexts: seed.contexts || [],
        appRoles: seed.appRoles || [],
        employees: seed.employees || [],
        properties: seed.properties || [{ id: PROPERTY, address: 'Green Park, Bhuj', name: 'Green Park' }],
    }
    const calls = []
    let seq = 0
    const id = (prefix) => `${prefix}-${++seq}`

    const handlers = [
        [/Organization\(where/, () => ({ org: db.org })],
        [/allOrganizationEmployeeRoles/, () => ({ roles: db.roles })],
        [/createOrganizationEmployeeRole/, (v) => {
            const role = { id: id('role'), name: v.data.name, canManageB2BApps: v.data.canManageB2BApps, data: v.data }
            db.roles.push(role)
            return { role }
        }],
        [/allOidcClients/, (v) => ({ clients: db.clients.filter(c => c.clientId === v.clientId) })],
        [/createOidcClient/, (v) => {
            const client = { id: id('oidc'), clientId: v.data.clientId, isEnabled: v.data.isEnabled, payload: v.data.payload }
            db.clients.push(client)
            return { client }
        }],
        [/updateOidcClient/, (v) => {
            const client = db.clients.find(c => c.id === v.id)
            Object.assign(client, { isEnabled: v.data.isEnabled, payload: v.data.payload })
            return { client: { id: client.id } }
        }],
        [/allB2BApps/, (v) => ({ apps: db.apps.filter(a => a.name === v.name) })],
        [/createB2BApp\(/, (v) => {
            const app = { id: id('app'), name: v.data.name, appUrl: v.data.appUrl, oidcClient: v.data.oidcClient ? { id: v.data.oidcClient.connect.id } : null, contextDefaultStatus: v.data.contextDefaultStatus, data: v.data }
            db.apps.push(app)
            return { app: { id: app.id } }
        }],
        [/updateB2BApp\(/, (v) => {
            const app = db.apps.find(a => a.id === v.id)
            app.appUrl = v.data.appUrl
            if (v.data.oidcClient) app.oidcClient = { id: v.data.oidcClient.connect.id }
            return { app: { id: app.id } }
        }],
        [/allB2BAppContexts/, (v) => ({ contexts: db.contexts.filter(c => c.app === v.app && c.organization === v.org) })],
        [/createB2BAppContext/, (v) => {
            const context = { id: id('ctx'), app: v.data.app.connect.id, organization: v.data.organization.connect.id, status: v.data.status }
            db.contexts.push(context)
            return { context: { id: context.id } }
        }],
        [/allB2BAppRoles/, (v) => ({ appRoles: db.appRoles.filter(r => r.app === v.app && r.role === v.role) })],
        [/createB2BAppRole/, (v) => {
            const appRole = { id: id('approle'), app: v.data.app.connect.id, role: v.data.role.connect.id }
            db.appRoles.push(appRole)
            return { appRole: { id: appRole.id } }
        }],
        [/allOrganizationEmployees/, (v) => ({ employees: db.employees.filter(e => e.phone === v.phone) })],
        [/inviteNewOrganizationEmployee/, (v) => {
            const role = db.roles.find(r => r.id === v.data.role.id)
            const employee = { id: id('emp'), phone: v.data.phone, name: v.data.name, role: { id: role.id, name: role.name } }
            db.employees.push(employee)
            return { employee: { id: employee.id } }
        }],
        [/allProperties/, () => ({ properties: db.properties })],
    ]

    async function fetchImpl (url, init) {
        const { query, variables } = JSON.parse(init.body)
        checkAgainstCondo(query, variables)
        calls.push({ query, variables, auth: init.headers.authorization })
        const handler = handlers.find(([pattern]) => pattern.test(query))
        if (!handler) throw new Error(`fake Condo has no handler for:\n${query}`)
        const data = handler[1](variables)
        return { status: 200, text: async () => JSON.stringify({ data }) }
    }

    return { db, calls, gql: createCondoGql({ url: 'https://condo.example.com/admin/api', token: 'admin-token', fetchImpl }) }
}

const OPTIONS = {
    organizationId: ORG,
    gateUrl: GATE_URL,
    guards: [{ name: 'Ramesh Patel', phone: '+919876543210', position: 'Guard' }],
    extraAppRoles: ['Manager'],
    site: { name: 'Green Park', siteType: 'society', adminEmail: 'manager@example.com' },
}

describe('condo-setup', () => {
    before(() => {
        schema = buildSchema(fs.readFileSync(path.resolve(__dirname, '../../condo/schema.graphql'), 'utf8'), { assumeValidSDL: true })
    })

    it('plans every step for a fresh organization, without writing anything', async () => {
        const condo = fakeCondo()
        const plan = await buildPlan(condo.gql, OPTIONS)
        const byKey = Object.fromEntries(plan.steps.map(step => [step.key, step.status]))
        assert.deepEqual(byKey, {
            guardRole: 'create',
            oidcClient: 'create',
            b2bApp: 'create',
            b2bContext: 'create',
            'appRole:Manager': 'create',
            'guard:+919876543210': 'create',
            gateSite: 'create',
        })
        assert.equal(plan.facts.appUrl, 'https://gate.example.com/admin')
        assert.equal(plan.facts.propertyId, PROPERTY)
        assert.ok(condo.calls.every(call => !/^\s*mutation/.test(call.query)), 'a dry run must not call mutations')
        assert.ok(condo.calls.every(call => call.auth === 'Bearer admin-token'))
    })

    it('applies the plan, and a second run finds everything in place', async () => {
        const condo = fakeCondo()
        const created = []
        const plan = await buildPlan(condo.gql, OPTIONS)
        await applyPlan(plan, { runCreateSite: async (input) => { created.push(input); return '{"siteId":"s1"}' } })

        const guardRole = condo.db.roles.find(role => role.name === GUARD_ROLE_NAME)
        assert.ok(guardRole, 'Guard role created')
        for (const flag of ROLE_PERMISSION_FLAGS) assert.equal(guardRole.data[flag], false, `${flag} must be off for guards`)
        assert.equal(guardRole.data.ticketVisibilityType, 'assigned')

        const [client] = condo.db.clients
        assert.deepEqual(client.payload.redirect_uris, ['https://gate.example.com/oidc/callback'])
        const [app] = condo.db.apps
        assert.equal(app.oidcClient.id, client.id, 'the mini-app signs in with the new OIDC client')
        assert.equal(app.data.isHidden, true)
        assert.equal(app.data.contextDefaultStatus, 'Finished')
        assert.equal(condo.db.contexts.length, 1)
        assert.equal(condo.db.contexts[0].status, 'Finished')
        assert.deepEqual(condo.db.appRoles.map(r => r.role), ['role-mgr'], 'only the role without mini-app rights needs an explicit link')
        assert.equal(condo.db.employees[0].role.name, GUARD_ROLE_NAME)
        assert.deepEqual(created, [{
            name: 'Green Park', siteType: 'society', timezone: 'Asia/Kolkata', gateName: 'Main gate',
            adminEmail: 'manager@example.com', condoOrganizationId: ORG, condoPropertyId: PROPERTY,
        }])

        const again = await buildPlan(condo.gql, { ...OPTIONS, gateSiteExists: async () => true })
        assert.deepEqual(again.steps.filter(step => step.status !== 'ok').map(step => step.key), [], 'second run changes nothing')
        assert.equal(gateOidcEnv({ condoServerUrl: 'https://condo.example.com/', clientSecret: again.state.oidcClientSecret }),
            JSON.stringify({ serverUrl: 'https://condo.example.com', clientId: 'gate', clientSecret: client.payload.client_secret }))
    })

    it('repoints an existing mini-app and adds the redirect to an existing OIDC client', async () => {
        const condo = fakeCondo({
            clients: [{ id: 'oidc-old', clientId: 'gate', isEnabled: true, payload: { client_id: 'gate', client_secret: 's', redirect_uris: ['http://localhost:4040/oidc/callback'] } }],
            apps: [{ id: 'app-old', name: 'Society Gate', appUrl: 'http://localhost:4040/admin', oidcClient: { id: 'oidc-old' } }],
            contexts: [{ id: 'ctx-old', app: 'app-old', organization: ORG, status: 'Finished' }],
        })
        const plan = await buildPlan(condo.gql, { organizationId: ORG, gateUrl: GATE_URL })
        const byKey = Object.fromEntries(plan.steps.map(step => [step.key, step.status]))
        assert.equal(byKey.oidcClient, 'update')
        assert.equal(byKey.b2bApp, 'update')
        assert.equal(byKey.b2bContext, 'ok')
        await applyPlan(plan)
        assert.deepEqual(condo.db.clients[0].payload.redirect_uris, ['http://localhost:4040/oidc/callback', 'https://gate.example.com/oidc/callback'])
        assert.equal(condo.db.apps[0].appUrl, 'https://gate.example.com/admin')
    })

    it('leaves an existing employee alone and blocks the site when the property is ambiguous', async () => {
        const condo = fakeCondo({
            employees: [{ id: 'emp-1', phone: '+919876543210', role: { id: 'role-mgr', name: 'Manager' } }],
            properties: [{ id: 'p1', address: 'Tower A' }, { id: 'p2', address: 'Tower B' }],
        })
        const plan = await buildPlan(condo.gql, OPTIONS)
        const guardStep = plan.steps.find(step => step.key === 'guard:+919876543210')
        assert.equal(guardStep.status, 'ok')
        assert.match(guardStep.detail, /left unchanged/)
        assert.equal(plan.steps.find(step => step.key === 'gateSite').status, 'blocked')
        assert.ok(plan.warnings.some(warning => /--property-id/.test(warning)))
    })

    it('stops when the organization does not exist', async () => {
        const condo = fakeCondo()
        condo.db.org = null
        await assert.rejects(buildPlan(condo.gql, OPTIONS), /not found/)
    })

    it('surfaces Condo GraphQL errors', async () => {
        const gql = createCondoGql({
            url: 'https://condo.example.com/admin/api',
            fetchImpl: async () => ({ status: 200, text: async () => JSON.stringify({ errors: [{ message: 'You do not have access to this resource' }] }) }),
        })
        await assert.rejects(gql('{ __typename }'), /do not have access/)
    })

    it('reads a guards CSV and normalises Indian numbers', () => {
        const { rows, problems } = parseGuardsCsv('﻿Phone,Name,Email\n98765 43210,Ramesh Patel,\n"+91 91234 56789",Suresh,s@example.com\n,No Phone,\n')
        assert.deepEqual(rows, [
            { name: 'Ramesh Patel', phone: '+919876543210', email: null, position: 'Guard' },
            { name: 'Suresh', phone: '+919123456789', email: 's@example.com', position: 'Guard' },
        ])
        assert.deepEqual(problems, ['row 4: needs a name and a valid phone'])
        assert.equal(normalizePhone('09876543210'), '+919876543210')
        assert.equal(normalizePhone('919876543210'), '+919876543210')
        assert.equal(normalizePhone('12345'), null)
        assert.deepEqual(parseGuardsCsv('name,email\nx,y').problems, ['the guards file needs "name" and "phone" columns'])
    })

    it('flags Condo settings a production pilot must not run with', () => {
        const items = condoEnvChecklist({
            SMS_PROVIDER: 'TWILIO',
            TWILIO_API_CONFIG: '{"accountSid":"a","authToken":"b","fromNumber":"+1"}',
            SMS_ALLOWED_PHONE_PREFIXES: '+7',
            DISABLE_CAPTCHA: 'true',
        })
        const state = Object.fromEntries(items.map(item => [item.key, item.state]))
        assert.equal(state.TWILIO_API_CONFIG, 'ok')
        assert.equal(state.SMS_ALLOWED_PHONE_PREFIXES, 'missing', '+91 must be allowed')
        assert.equal(state.DISABLE_CAPTCHA, 'missing', 'captcha must stay on in production')
        assert.equal(state.FIREBASE_CONFIG_JSON, 'missing')
        const dev = Object.fromEntries(condoEnvChecklist({ DISABLE_CAPTCHA: 'true', SMS_ALLOWED_PHONE_PREFIXES: '*' }, { production: false }).map(item => [item.key, item.state]))
        assert.equal(dev.DISABLE_CAPTCHA, 'ok')
        assert.equal(dev.SMS_ALLOWED_PHONE_PREFIXES, 'ok')
        assert.ok(condoEnvChecklist({}).every(item => item.state === 'check' || item.state === 'optional'), 'unknown env: everything is "check"')
    })
})
