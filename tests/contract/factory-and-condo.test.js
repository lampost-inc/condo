// Factory site type (same flows, different escalation chain and permits) and the
// Condo-owned P0 features (tickets, notices), which are tested against Condo itself.

import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { createVisit, escalate, guard, resident, startServer } from './helpers.js'

describe('factory site', () => {
    let server, g, available
    beforeAll(async () => {
        // In-process mock, or a factory-seeded real server (GATE_FACTORY_URL + SEED_IDS_FACTORY)
        available = !process.env.GATE_URL || !!process.env.GATE_FACTORY_URL
        if (!available) return
        server = await startServer({ seed: 'factory' })
        g = await guard(server.url)
    })
    afterAll(() => server?.close())

    it('escalates employee → department head → reception → no_response', async (ctx) => {
        if (!available) ctx.skip()
        // HR: employees (order 1), head (order 2), Reception (order 3)
        const v = await createVisit(g, 'hl-HR', { visitorName: 'Interview candidate', purpose: 'meeting' })
        expect((await escalate(server, g, v.id)).escalationLevel).toBe(2)
        expect((await escalate(server, g, v.id)).escalationLevel).toBe(3)
        expect((await escalate(server, g, v.id)).status).toBe('no_response')
    })

    it('the department head can answer for the department', async (ctx) => {
        if (!available) ctx.skip()
        const head = await resident(server.url, 1) // Production Head
        const v = await createVisit(g, 'hl-Production', { purpose: 'meeting' })
        const { decideVisitRequest } = await head.gql('mutation ($id: ID!) { decideVisitRequest(data: { visitId: $id, decision: approve }) { status decidedBy { name isLocationHead } } }', { id: v.id })
        expect(decideVisitRequest).toEqual({ status: 'approved', decidedBy: { name: 'Production Head', isLocationHead: true } })
    })

    it('refuses a contract worker whose permit has expired', async (ctx) => {
        if (!available) ctx.skip()
        const { checkInRegularVisitor } = await g.gql('mutation { checkInRegularVisitor(data: { gateId: "gate-main", code: "660001" }) { ok reason } }')
        expect(checkInRegularVisitor).toEqual({ ok: false, reason: 'permit_expired' })
        const ok = await g.gql('mutation { checkInRegularVisitor(data: { gateId: "gate-main", code: "552871" }) { ok } }')
        expect(ok.checkInRegularVisitor.ok).toBe(true)
    })

    it('uses the factory wording in shared pass text', async (ctx) => {
        if (!available) ctx.skip()
        const emp = await resident(server.url, 12) // Quality employee
        const { createGuestPass } = await emp.gql(`mutation { createGuestPass(data: { hostLocationId: "hl-Quality", visitorName: "Auditor",
            kind: one_time, validFrom: "2026-01-01T00:00:00Z", validTo: "2035-01-01T00:00:00Z" }) { shareText } }`)
        expect(createGuestPass.shareText).toMatch(/appointment at Riverside Plant, Quality/)
    })
})

// Tickets and notices are Condo's own features. These run only against a real Condo
// (CONDO_API_URL + CONDO_TOKEN) and are skipped otherwise.
describe.skipIf(!process.env.CONDO_API_URL)('Condo-owned features', () => {
    const condo = async (query, variables = {}) => {
        const res = await fetch(`${process.env.CONDO_API_URL.replace(/\/$/, '')}/admin/api`, {
            method: 'POST',
            headers: { 'content-type': 'application/json', authorization: `Bearer ${process.env.CONDO_TOKEN}` },
            body: JSON.stringify({ query, variables }),
        })
        return res.json()
    }

    it('lists the resident\'s tickets', async () => {
        const body = await condo('query { allTickets(first: 5) { id number status { type } } }')
        expect(body.errors).toBeUndefined()
        expect(Array.isArray(body.data.allTickets)).toBe(true)
    })

    it('lists published news items (notices)', async () => {
        const body = await condo('query { allNewsItems(first: 5, where: { isPublished: true }) { id title type } }')
        expect(body.errors).toBeUndefined()
        expect(Array.isArray(body.data.allNewsItems)).toBe(true)
    })
})
