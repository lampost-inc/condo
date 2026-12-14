/**
 * @jest-environment node
 */
// Runs the guard's API path (shell GraphQLClient + GateApi -> guardApiFrom -> GuardOffline)
// against the contract mock server when it is running (contracts/mock-server, port 4100).
// Skipped otherwise, so the unit suite stays offline.

import http from 'http'

import { GraphQLClient } from '../../core/gql/client'
import { GateApi } from '../../core/gql/operations'
import { guardApiFrom } from '../api'
import { GuardOffline } from '../offline/controller'
import { checkRegularVisitorOffline } from '../offline/verifier'
import { sid } from '../../testing/seedIds'

const URL = process.env.GATE_MOCK_URL || 'http://localhost:4100/admin/api'

// jest-expo replaces global fetch with a stub, so talk HTTP directly (JSON only).
const nodeFetch = ((url: string, init: { method?: string, headers?: Record<string, string>, body?: string }) => new Promise((resolve, reject) => {
    const req = http.request(url, { method: init.method ?? 'GET', headers: init.headers }, (res) => {
        let text = ''
        res.setEncoding('utf8')
        res.on('data', (c: string) => { text += c })
        res.on('end', () => resolve({
            ok: (res.statusCode ?? 0) >= 200 && (res.statusCode ?? 0) < 300,
            status: res.statusCode ?? 0,
            json: async () => JSON.parse(text),
        }))
    })
    req.on('error', reject)
    if (init.body) req.write(init.body)
    req.end()
})) as unknown as typeof fetch

async function reachable (): Promise<boolean> {
    try {
        const r = await nodeFetch(URL, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{"query":"{ __typename }"}' })
        return r.ok
    } catch {
        return false
    }
}

const mem = () => {
    const d = new Map<string, string>()
    return { getItem: async (k: string) => d.get(k) ?? null, setItem: async (k: string, v: string) => { d.set(k, v) } }
}

describe('guard flows against the mock server', () => {
    let up = false
    let token: string | null = null
    const gate = new GateApi(new GraphQLClient({ url: URL, getToken: () => token, fetchImpl: nodeFetch }))
    const api = guardApiFrom(gate)

    beforeAll(async () => {
        up = await reachable()
        if (!up && process.env.GATE_MOCK_REQUIRED) throw new Error(`mock server not reachable at ${URL}`)
        if (!up) return
        const auth = await gate.guardDutyLogin({ gateId: sid('gate-main'), deviceId: 'w5-test-device', pin: '1234', guardName: 'W5 test' })
        token = auth.token
        expect(auth.me.role).toBe('guard')
        expect(auth.me.guardDevice?.gate.id).toBe(sid('gate-main'))
    })

    it('downloads a snapshot, checks daily help in and out, verifies codes, creates a visit', async () => {
        if (!up) return
        const g = new GuardOffline(api, sid('gate-main'), mem(), null, { durable: false })
        await g.start()
        g.stop()
        const snap = g.getSnapshot()
        expect(snap?.gate.id).toBe(sid('gate-main'))
        expect(snap?.regularVisitors.length).toBeGreaterThan(0)

        // The snapshot's hashes follow the contract rule, so a real code matches offline.
        const local = checkRegularVisitorOffline(snap!, { code: '482913' }, 'out', new Date())
        expect(local.regularVisitor).not.toBeNull()

        const inRes = await g.regularVisitor({ code: '731905' }, 'in')
        expect(inRes.offline).toBe(false)
        if (inRes.ok) {
            const outRes = await g.regularVisitor({ code: '731905' }, 'out')
            expect(outRes.ok).toBe(true)
        } else {
            expect(inRes.reason).toBe('already_inside')
        }

        const inactive = await g.regularVisitor({ code: '100200' }, 'in')
        expect(inactive).toMatchObject({ ok: false, offline: false })

        const unknown = await g.verifyPass({ code: '000001' })
        expect(unknown).toMatchObject({ ok: false, reason: 'not_found', offline: false })

        const siteId = snap!.gate.site.id
        const locs = await api.searchHostLocations(siteId, '')
        expect(locs.length).toBeGreaterThan(0)
        const created = await g.createVisit({ hostLocationId: locs[0].id, visitorName: 'Guard test visitor', purpose: 'guest' })
        expect(created.queued).toBe(false)
        if (!created.queued) expect(created.value.status).toBe('pending')

        const inside = await api.insideNow(sid('gate-main'))
        expect(Array.isArray(inside)).toBe(true)
    })
})
