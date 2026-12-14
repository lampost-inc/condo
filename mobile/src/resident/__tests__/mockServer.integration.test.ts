/**
 * @jest-environment node
 *
 * The Resident app's API layer against the live mock server (contracts/mock-server).
 * Skipped when nothing listens on MOCK_GATE_URL (default http://localhost:4100/graphql).
 * Start it with: cd contracts/mock-server && npm start
 */
import http from 'node:http'

import { GraphQLClient } from '../../core/gql/client'
import { GateApi } from '../../core/gql/operations'
import { LiveClient } from '../../core/live'
import { CONTRACT_VERSION } from '../../core/types'
import { localIso, today } from '../invite'
import { REAL_GATE, sid } from '../../testing/seedIds'

const URL = process.env.MOCK_GATE_URL || 'http://localhost:4100/admin/api'
const BASE = URL.replace(/\/(graphql|admin\/api)$/, '')

// jest-expo's setup replaces global fetch with a mock, so talk HTTP directly.
function nodeFetch (url: string, init: { method?: string, headers?: Record<string, string>, body?: string } = {}): Promise<Response> {
    return new Promise((resolve, reject) => {
        const req = http.request(url, { method: init.method ?? 'GET', headers: init.headers }, res => {
            const chunks: Buffer[] = []
            res.on('data', c => chunks.push(c))
            res.on('end', () => {
                const text = Buffer.concat(chunks).toString('utf8')
                const status = res.statusCode ?? 0
                resolve({ ok: status >= 200 && status < 300, status, json: async () => JSON.parse(text), text: async () => text } as unknown as Response)
            })
        })
        req.on('error', reject)
        if (init.body) req.write(init.body)
        req.end()
    })
}

let reachable = false
beforeAll(async () => {
    try {
        // the mock and the real Gate both answer a typename query; only the mock has /health
        const r = await nodeFetch(URL, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{"query":"{ __typename }"}' })
        reachable = r.ok
        if (reachable && !REAL_GATE) await nodeFetch(`${BASE}/__control/reset`, { method: 'POST' })
    } catch { reachable = false }
})

function apiWith (token: () => string | null): GateApi {
    return new GateApi(new GraphQLClient({ url: URL, getToken: token, fetchImpl: nodeFetch as unknown as typeof fetch }))
}

const maybe = (name: string, fn: () => Promise<void>) => it(name, async () => {
    if (!reachable) { console.warn(`mock server not running at ${URL}; skipped: ${name}`); return }
    await fn()
})

describe(`resident flows against the mock server (contract v${CONTRACT_VERSION})`, () => {
    maybe('sign in, approve a visitor the guard sent, and see it in history', async () => {
        let residentToken: string | null = null
        const resident = apiWith(() => residentToken)
        const auth = await resident.authenticateWithCondoToken('demo-resident-3')
        residentToken = auth.token
        const host = auth.me.hosts[0]
        expect(host.hostLocation.name).toBe('A-102')
        expect(host.site.siteType).toBe('society')

        let guardToken: string | null = null
        const guard = apiWith(() => guardToken)
        guardToken = (await guard.guardDutyLogin({ gateId: sid('gate-main'), deviceId: 'w4-test', pin: '1234', guardName: 'Test Guard' })).token

        const v = await guard.createVisitRequest({ gateId: sid('gate-main'), hostLocationId: host.hostLocation.id, visitorName: 'Integration Visitor', purpose: 'guest' })
        expect(v.status).toBe('pending')

        const pending = await resident.visits({ hostLocationId: host.hostLocation.id, status: 'pending' })
        expect(pending.map(x => x.id)).toContain(v.id)

        const decided = await resident.decideVisitRequest(v.id, 'approve')
        expect(decided.status).toBe('approved')
        expect(decided.decidedBy?.name).toBeTruthy()

        const seenByGuard = await guard.visit(v.id)
        expect(seenByGuard?.status).toBe('approved')
        const history = await resident.visits({ hostLocationId: host.hostLocation.id })
        expect(history.find(x => x.id === v.id)?.status).toBe('approved')
    })

    maybe('create a guest pass the guard can verify, then revoke it', async () => {
        let token: string | null = null
        const resident = apiWith(() => token)
        const auth = await resident.authenticateWithCondoToken('demo-resident-1')
        token = auth.token
        expect(auth.me.hosts.length).toBe(2) // Asha: A-101 and B-102 -> the app shows the flat picker
        const host = auth.me.hosts.find(h => h.hostLocation.name === 'A-101')!

        const now = new Date()
        const hhmm = (d: Date) => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
        const pass = await resident.createGuestPass({
            hostLocationId: host.hostLocation.id, visitorName: 'Pass Guest', kind: 'one_time', maxUses: 1,
            validFrom: localIso(today(now), hhmm(new Date(now.getTime() - 60000))),
            validTo: new Date(now.getTime() + 3600000).toISOString(),
        })
        expect(pass.code).toMatch(/^\d{6}$/)
        expect(pass.shareText).toContain(pass.code)
        expect((await resident.passes(host.hostLocation.id)).map(p => p.id)).toContain(pass.id)

        let guardToken: string | null = null
        const guard = apiWith(() => guardToken)
        guardToken = (await guard.guardDutyLogin({ gateId: sid('gate-main'), deviceId: 'w4-test', pin: '1234', guardName: 'Test Guard' })).token
        const verified = await guard.verifyPass({ gateId: sid('gate-main'), code: pass.code })
        expect(verified.ok).toBe(true)
        const again = await guard.verifyPass({ gateId: sid('gate-main'), code: pass.code })
        expect(again.ok).toBe(false)
        expect(again.reason).toBe('used_up')

        const inside = await resident.entryLogs({ hostLocationId: host.hostLocation.id, insideOnly: true })
        expect(inside.some(e => e.personName === 'Pass Guest')).toBe(true)

        const revoked = await resident.revokeGuestPass(pass.id)
        expect(revoked.isRevoked).toBe(true)
    })

    maybe('daily help, parcels and attendance month load for a flat', async () => {
        let token: string | null = null
        const resident = apiWith(() => token)
        const auth = await resident.authenticateWithCondoToken('demo-resident-2')
        token = auth.token
        const hl = auth.me.hosts[0].hostLocation.id
        const help = await resident.regularVisitors(hl)
        expect(help.map(h => h.name)).toEqual(expect.arrayContaining(['Sunita Ben']))
        const month = await resident.attendanceMonth(help[0].id, new Date().toISOString().slice(0, 7))
        expect(Array.isArray(month.days)).toBe(true)
        expect(Array.isArray(await resident.deliveries({ hostLocationId: hl }))).toBe(true)
    })

    maybe('live events reach the resident over WebSocket when a guard sends a visitor', async () => {
        const WS = (globalThis as { WebSocket?: typeof WebSocket }).WebSocket
        if (!WS) { console.warn('no WebSocket in this Node; skipped live test'); return }
        let token: string | null = null
        const resident = apiWith(() => token)
        const auth = await resident.authenticateWithCondoToken('demo-resident-4')
        token = auth.token
        const hl = auth.me.hosts[0].hostLocation.id

        const live = new LiveClient({ url: URL.replace(/^http/, 'ws').replace(/\/(graphql|admin\/api)$/, '/ws'), getToken: () => token, WebSocketImpl: WS })
        const ready = new Promise<void>(resolve => live.onStatus(st => { if (st === 'ready') resolve() }))
        const created = new Promise<{ visitorName: string, status: string }>(resolve => live.on('visit.created', e => resolve(e.data as never)))
        live.start()
        await ready

        let guardToken: string | null = null
        const guard = apiWith(() => guardToken)
        guardToken = (await guard.guardDutyLogin({ gateId: sid('gate-back'), deviceId: 'w4-live', pin: '1234', guardName: 'Live Guard' })).token
        await guard.createVisitRequest({ gateId: sid('gate-back'), hostLocationId: hl, visitorName: 'Socket Visitor', purpose: 'delivery' })

        const event = await created
        expect(event.visitorName).toBe('Socket Visitor')
        expect(event.status).toBe('pending')
        live.stop()
    })
})
