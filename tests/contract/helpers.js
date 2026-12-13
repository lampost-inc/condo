// Shared helpers for the contract tests. Every test file gets its own server:
// GATE_URL if set (the real apps/gate service), otherwise a fresh in-process mock.

import WebSocket from 'ws'

const external = process.env.GATE_URL ? process.env.GATE_URL.replace(/\/graphql\/?$/, '').replace(/\/$/, '') : null

export async function startServer ({ seed = 'society', autoApproveMs = 0 } = {}) {
    if (external) return { url: external, external: true, close: async () => {} }
    const { startMockServer } = await import('../../contracts/mock-server/src/server.js')
    const s = await startMockServer({ port: 0, seed, autoApproveMs, quiet: true })
    return { url: s.url, external: false, close: s.close }
}

export class GqlError extends Error {
    constructor (errors) {
        super(errors.map(e => e.message).join('; '))
        this.errors = errors
        this.code = errors[0]?.extensions?.code
    }
}

export function client (url, token) {
    return async (query, variables = {}) => {
        const res = await fetch(`${url}/graphql`, {
            method: 'POST',
            headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) },
            body: JSON.stringify({ query, variables }),
        })
        const body = await res.json()
        if (body.errors?.length) throw new GqlError(body.errors)
        return body.data
    }
}

/** Expect a GraphQL call to fail with an error code (extensions.code). */
export async function expectCode (promise, code) {
    try {
        await promise
    } catch (err) {
        if (!(err instanceof GqlError)) throw err
        if (err.code !== code) throw new Error(`Expected ${code}, got ${err.code}: ${err.message}`)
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

export async function createVisit (g, hostLocationId, extra = {}) {
    const data = await g.gql(`mutation ($d: CreateVisitRequestInput!) { createVisitRequest(data: $d) { ${VISIT_FIELDS} } }`, {
        d: { gateId: g.gateId, hostLocationId, visitorName: 'Ravi Patel', visitorPhone: '+919800000000', purpose: 'guest', ...extra },
    })
    return data.createVisitRequest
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
            const msg = JSON.parse(raw.toString())
            if (msg.type === 'ready') {
                resolve({
                    events,
                    next: (type, ms = 3000) => new Promise((res, rej) => {
                        const found = events.find(e => e.type === type && !e.__taken)
                        if (found) { found.__taken = true; return res(found) }
                        const t = setTimeout(() => rej(new Error(`No ${type} event within ${ms} ms`)), ms)
                        waiters.push({ type, res: (e) => { clearTimeout(t); res(e) } })
                    }),
                    close: () => ws.close(),
                })
                return
            }
            const w = waiters.findIndex(x => x.type === msg.type)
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
