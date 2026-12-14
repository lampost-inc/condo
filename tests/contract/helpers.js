// Shared helpers for the contract tests. Every test file gets its own server:
// GATE_URL if set (the real apps/gate service), otherwise a fresh in-process mock.

import { readFileSync } from 'node:fs'

import WebSocket from 'ws'

// GATE_URL may be given with or without the GraphQL path (/admin/api or /graphql).
const baseOf = (u) => u.replace(/\/(admin\/api|graphql)\/?$/, '').replace(/\/$/, '')
const external = process.env.GATE_URL ? baseOf(process.env.GATE_URL) : null

/*
 * The real service has UUIDs where the mock seed has readable ids (gate-main, hl-A-101, rv-sunita).
 * `node apps/gate/bin/seed.js contract` writes the mapping; point SEED_IDS at it (and
 * SEED_IDS_FACTORY at the factory one). Tests keep using the readable ids: requests are translated
 * on the way out and responses on the way back.
 */
function loadIds (file) {
    if (!file) return null
    const toReal = JSON.parse(readFileSync(file, 'utf8'))
    const toReadable = Object.fromEntries(Object.entries(toReal).map(([k, v]) => [v, k]))
    return { toReal, toReadable }
}
const idMaps = { society: loadIds(process.env.SEED_IDS), factory: loadIds(process.env.SEED_IDS_FACTORY) }
const urlIds = new Map()

function translate (value, map) {
    if (!map) return value
    if (typeof value === 'string') return map[value] ?? value
    if (Array.isArray(value)) return value.map(v => translate(v, map))
    if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, translate(v, map)]))
    return value
}

function translateQuery (query, ids) {
    if (!ids) return query
    return query.replace(/"([A-Za-z0-9-]+)"/g, (m, id) => (ids.toReal[id] ? `"${ids.toReal[id]}"` : m))
}

/*
 * Contract 2.1 limits sign-ins to 20 a minute per IP, and every test signs in from 127.0.0.1, so the
 * in-process mock raises only that limit unless a test asks for the contract's own limits
 * (strictLimits). A real server under test needs the same allowance (see the Gate README).
 */
export async function startServer ({ seed = 'society', autoApproveMs = 0, strictLimits = false } = {}) {
    if (external) {
        const url = seed === 'factory' && process.env.GATE_FACTORY_URL ? baseOf(process.env.GATE_FACTORY_URL) : external
        urlIds.set(url, idMaps[seed === 'factory' ? 'factory' : 'society'])
        return { url, external: true, close: async () => {} }
    }
    const { startMockServer } = await import('../../contracts/mock-server/src/server.js')
    const limits = strictLimits ? undefined : { authPerWindow: 100000 }
    const s = await startMockServer({ port: 0, seed, autoApproveMs, quiet: true, limits })
    return { url: s.url, external: false, close: s.close }
}

export class GqlError extends Error {
    constructor (errors) {
        super(errors.map(e => e.message).join('; '))
        this.errors = errors
        // gate rules carry a specific extensions.type; branch on it first, then on the broad code
        this.code = errors[0]?.extensions?.type || errors[0]?.extensions?.code
        this.codes = [errors[0]?.extensions?.type, errors[0]?.extensions?.code].filter(Boolean)
        // Keystone's generated lists and fields deny with AccessDeniedError (contract 2.0, "Field access")
        if (errors[0]?.name === 'AccessDeniedError' || /^You do not have access/.test(errors[0]?.message || '')) this.codes.push('FORBIDDEN')
    }
}

export function client (url, token) {
    const ids = urlIds.get(url)
    return async (query, variables = {}) => {
        const res = await fetch(`${url}/admin/api`, {
            method: 'POST',
            headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) },
            body: JSON.stringify({ query: translateQuery(query, ids), variables: translate(variables, ids?.toReal) }),
        })
        const body = await res.json()
        if (body.errors?.length) throw new GqlError(body.errors)
        return translate(body.data, ids?.toReadable)
    }
}

/** Expect a GraphQL call to fail with an error code (extensions.code). */
export async function expectCode (promise, code) {
    try {
        await promise
    } catch (err) {
        if (!(err instanceof GqlError)) throw err
        if (!err.codes.includes(code)) throw new Error(`Expected ${code}, got ${err.codes.join('/')}: ${err.message}`)
        return err
    }
    throw new Error(`Expected ${code}, but the call succeeded`)
}

export async function resident (url, n) {
    const data = await client(url)(`mutation ($t: String!) {
        authenticateWithCondoToken(data: { condoToken: $t }) { token me { role name hosts { id hostLocation { id name } } site { id } } }
    }`, { t: `demo-resident-${n}` })
    const { token, me } = data.authenticateWithCondoToken
    return { token, me, gql: client(url, token) }
}

export async function guard (url, gateId = 'gate-main', name = 'Test Guard') {
    const data = await client(url)(`mutation ($g: ID!, $d: String!, $n: String!) {
        guardDutyLogin(data: { gateId: $g, deviceId: $d, pin: "1234", guardName: $n }) { token me { role guardDevice { id } site { id } } }
    }`, { g: gateId, d: `test-${gateId}-${Math.random().toString(36).slice(2, 8)}`, n: name })
    const { token, me } = data.guardDutyLogin
    return { token, me, gateId, gql: client(url, token) }
}

export async function control (url, path, method = 'POST') {
    const res = await fetch(`${url}/__control/${path}`, { method })
    if (!res.ok) throw new Error(`control ${path}: ${res.status} ${await res.text()}`)
    return res.json()
}

/** The real service may not have the test controls; tests that need them are skipped there. */
export async function hasControls (url) {
    try { return (await fetch(`${url}/__control/state`)).ok } catch { return false }
}

export const VISIT_FIELDS = 'id status escalationLevel purpose visitorName hostLocation { id name } gate { id } decidedBy { id name } createdAt'

// Visits created through createVisit, so a test that leaves one pending can be cleaned up
// (on the real service a pending visit keeps escalating in the worker and reveals phone numbers).
const createdVisits = []

export async function createVisit (g, hostLocationId, extra = {}) {
    const data = await g.gql(`mutation ($d: CreateVisitRequestInput!) { createVisitRequest(data: $d) { ${VISIT_FIELDS} } }`, {
        d: { gateId: g.gateId, hostLocationId, visitorName: 'Ravi Patel', visitorPhone: '+919800000000', purpose: 'guest', ...extra },
    })
    if (g.me?.role === 'guard') createdVisits.push({ gql: g.gql, id: data.createVisitRequest.id })
    return data.createVisitRequest
}

/** Cancel every visit this test created that is still pending (setup.js runs it after each test). */
export async function cancelLeftoverVisits () {
    const list = createdVisits.splice(0)
    for (const { gql, id } of list) {
        try {
            await gql('mutation ($id: ID!) { cancelVisitRequest(data: { visitId: $id }) { id } }', { id })
        } catch {
            // already decided, cancelled or escalated to the end: nothing to clean up
        }
    }
}

export async function decide (r, visitId, decision) {
    const data = await r.gql(`mutation ($id: ID!, $dec: VisitDecision!) { decideVisitRequest(data: { visitId: $id, decision: $dec }) { ${VISIT_FIELDS} } }`, { id: visitId, dec: decision })
    return data.decideVisitRequest
}

/** Open a live-event socket and authenticate. Returns { events, next(type, ms), close }. */
export function socket (url, token) {
    return new Promise((resolve, reject) => {
        const ws = new WebSocket(`${url.replace(/^http/, 'ws')}/ws`)
        const events = []
        const waiters = []
        ws.on('message', (raw) => {
            const msg = translate(JSON.parse(raw.toString()), urlIds.get(url)?.toReadable)
            if (msg.type === 'ready') {
                resolve({
                    events,
                    // next(type, ms, match): the next unseen event of that type (and, if given, for which match(event) is true)
                    next: (type, ms = 3000, match = () => true) => new Promise((res, rej) => {
                        const found = events.find(e => e.type === type && !e.__taken && match(e))
                        if (found) { found.__taken = true; return res(found) }
                        const t = setTimeout(() => rej(new Error(`No ${type} event within ${ms} ms`)), ms)
                        waiters.push({ type, match, res: (e) => { clearTimeout(t); res(e) } })
                    }),
                    close: () => ws.close(),
                })
                return
            }
            const w = waiters.findIndex(x => x.type === msg.type && x.match(msg))
            if (w >= 0) { msg.__taken = true; events.push(msg); waiters.splice(w, 1)[0].res(msg) } else events.push(msg)
        })
        ws.on('open', () => ws.send(JSON.stringify({ type: 'auth', token })))
        ws.on('error', reject)
        ws.on('close', (code) => { if (code === 4401) reject(new Error('socket auth refused')) })
    })
}

export const sleep = (ms) => new Promise(r => setTimeout(r, ms))

/** ISO weekday (1 = Monday) for a date in Asia/Kolkata. */
export function kolkataWeekday (date = new Date()) {
    const wd = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', weekday: 'short' }).format(date)
    return { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 7 }[wd]
}

/**
 * Move a pending visit to its next escalation level. The mock does it at once through its test
 * control; the real service does it in its worker when the site's approvalTimeoutSec runs out
 * (the contract seed sets it short with SEED_APPROVAL_TIMEOUT_SEC), so wait for the change.
 * `reader` is any client that can read the visit (the guard who created it).
 */
export async function escalate (server, reader, visitId, timeoutMs = 20000) {
    if (!server.external) return control(server.url, `escalate/${visitId}`)
    const read = async () => (await reader.gql('query ($id: ID!) { Visit(where: { id: $id }) { id status escalationLevel } }', { id: visitId })).Visit
    const before = await read()
    const end = Date.now() + timeoutMs
    while (Date.now() < end) {
        await sleep(500)
        const now = await read()
        if (now.escalationLevel !== before.escalationLevel || now.status !== before.status) return now
    }
    throw new Error(`visit ${visitId} did not escalate within ${timeoutMs} ms`)
}

/** The id the server itself uses for a seed id (the real UUID on the real service). */
export function realId (url, id) {
    return urlIds.get(url)?.toReal[id] ?? id
}

/**
 * A site admin (contract 2.1 pilot metrics). The mock accepts the Condo token demo-admin. The real
 * service has no development sign-in for admins: give it a staff user that may read the society's
 * metrics (a platform admin made with `apps/gate/bin/create-user.js`, or a SiteAdmin) through
 * GATE_ADMIN_EMAIL and GATE_ADMIN_PASSWORD; it signs in with authenticateUserWithPassword.
 */
export async function admin (url) {
    if (process.env.GATE_ADMIN_EMAIL && urlIds.has(url)) {
        const data = await client(url)('mutation ($e: String, $p: String) { authenticateUserWithPassword(email: $e, password: $p) { token } }', {
            e: process.env.GATE_ADMIN_EMAIL, p: process.env.GATE_ADMIN_PASSWORD,
        })
        const { token } = data.authenticateUserWithPassword
        // the society seed's site, by its readable id (translated to the real one on the way out)
        return { token, me: { role: 'site_admin', site: { id: 'site-society' } }, gql: client(url, token) }
    }
    const data = await client(url)(`mutation {
        authenticateWithCondoToken(data: { condoToken: "demo-admin" }) { token me { role site { id } } }
    }`)
    const { token, me } = data.authenticateWithCondoToken
    return { token, me, gql: client(url, token) }
}

/** Expect a contract 2.1 abuse-limit refusal; returns extensions.retryAfterSec (may be undefined). */
export async function expectTooMany (promise) {
    const err = await expectCode(promise, 'TOO_MANY_REQUESTS')
    return err.errors[0]?.extensions?.retryAfterSec
}

/** A refusal, whether the server hides the record (NOT_FOUND) or refuses it (FORBIDDEN / AccessDeniedError). */
export async function expectRefused (promise) {
    try {
        await promise
    } catch (err) {
        if (!(err instanceof GqlError)) throw err
        if (!err.codes.some(c => c === 'FORBIDDEN' || c === 'NOT_FOUND')) throw new Error(`Expected a refusal, got ${err.codes.join('/')}: ${err.message}`)
        return err
    }
    throw new Error('Expected a refusal, but the call succeeded')
}
