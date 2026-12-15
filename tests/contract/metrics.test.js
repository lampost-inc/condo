// Contract 2.1: pilot metrics for the week-14 decision. A known set of gate events, then the
// numbers pilotMetrics must give for exactly that period. The period starts when this file
// starts, so on a shared real server earlier test files don't count.

import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { admin, createVisit, decide, escalate, expectCode, guard, resident, startServer } from './helpers.js'

let server, g, kiran, imran, boss, from

const METRICS = `siteId from to visitsTotal visitsByPurpose visitsByOutcome approvalResponseP50Sec approvalResponseP90Sec
    decidedWithinTimeoutShare noResponseShare passEntries regularVisitorEntries deliveriesLogged deliveriesCollected
    hostsTotal hostsSignedIn activeGuardDevices entriesByDay`

const metrics = (who, siteId, a = from, b = new Date(Date.now() + 60000).toISOString()) =>
    who.gql(`query ($s: ID!, $a: String!, $b: String!) { pilotMetrics(siteId: $s, from: $a, to: $b) { ${METRICS} } }`, { s: siteId, a, b })
        .then(r => r.pilotMetrics)

// Exact on the in-process mock. On a shared real server, other files' activity can land on the
// same site, so counts there are checked as lower bounds (run this file alone for exact numbers).
const count = (actual, n) => (server.external ? expect(actual).toBeGreaterThanOrEqual(n) : expect(actual).toBe(n))

const kolkataDate = (d = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(d)

beforeAll(async () => {
    server = await startServer()
    from = new Date(Date.now() - 1000).toISOString()
    g = await guard(server.url)
    kiran = await resident(server.url, 3) // A-102, only member
    imran = await resident(server.url, 4) // B-101, only member
    boss = await admin(server.url)

    // five visits with five outcomes
    const v1 = await createVisit(g, 'hl-A-102', { visitorName: 'M Guest', purpose: 'guest' })
    await decide(kiran, v1.id, 'approve')
    const v2 = await createVisit(g, 'hl-A-102', { visitorName: 'M Courier', purpose: 'delivery' })
    await decide(kiran, v2.id, 'deny')
    const v3 = await createVisit(g, 'hl-B-101', { visitorName: 'M Cab', purpose: 'cab' })
    await decide(imran, v3.id, 'leave_at_gate')
    const v4 = await createVisit(g, 'hl-B-101', { visitorName: 'M Nobody Home', purpose: 'guest' })
    await escalate(server, g, v4.id) // B-101 has one member: the first escalation ends in no_response
    const v5 = await createVisit(g, 'hl-A-102', { visitorName: 'M Plumber', purpose: 'service' })
    await g.gql('mutation ($id: ID!) { cancelVisitRequest(data: { visitId: $id }) { id } }', { id: v5.id })

    // one pass entry
    const hour = 3600 * 1000
    const { createGuestPass } = await kiran.gql(`mutation ($d: CreateGuestPassInput!) { createGuestPass(data: $d) { code } }`, {
        d: { hostLocationId: 'hl-A-102', visitorName: 'M Pass Guest', kind: 'one_time', validFrom: new Date(Date.now() - hour).toISOString(), validTo: new Date(Date.now() + hour).toISOString() },
    })
    const { verifyPass } = await g.gql('mutation ($c: String!) { verifyPass(data: { gateId: "gate-main", code: $c }) { ok } }', { c: createGuestPass.code })
    expect(verifyPass.ok).toBe(true)

    // one daily-help entry (and out again, so other files find Sunita outside)
    await g.gql('mutation { checkInRegularVisitor(data: { gateId: "gate-main", code: "731905" }) { ok } }')
    await g.gql('mutation { checkOutRegularVisitor(data: { gateId: "gate-main", code: "731905" }) { ok } }')

    // one parcel, logged and collected
    const { logDelivery } = await g.gql('mutation { logDelivery(data: { gateId: "gate-main", hostLocationId: "hl-A-102", courier: "Metrics Courier" }) { id } }')
    const { allDeliveries } = await kiran.gql('query ($id: ID!) { allDeliveries(where: { id: $id }) { collectionOtp } }', { id: logDelivery.id })
    await g.gql('mutation ($d: ID!, $o: String!) { collectDelivery(data: { deliveryId: $d, otp: $o }) { status } }', { d: logDelivery.id, o: allDeliveries[0].collectionOtp })
})
afterAll(() => server.close())

describe('pilot metrics', () => {
    it('counts visits by purpose and outcome for the period', async () => {
        const m = await metrics(boss, boss.me.site.id)
        count(m.visitsTotal, 5)
        const purpose = (k) => m.visitsByPurpose[k] ?? 0
        ;[['guest', 2], ['delivery', 1], ['cab', 1], ['service', 1]].forEach(([k, n]) => count(purpose(k), n))
        const outcome = (k) => m.visitsByOutcome[k] ?? 0
        ;['approved', 'denied', 'leave_at_gate', 'no_response', 'cancelled'].forEach(k => count(outcome(k), 1))
    })

    it('gives response times and shares for the decided and closed visits', async () => {
        const m = await metrics(boss, boss.me.site.id)
        expect(m.approvalResponseP50Sec).toBeGreaterThanOrEqual(0)
        expect(m.approvalResponseP50Sec).toBeLessThanOrEqual(m.approvalResponseP90Sec)
        expect(m.approvalResponseP90Sec).toBeLessThan(30)
        if (server.external) {
            // other files' visits on the same site shift the shares: check they are shares and not zero
            expect(m.decidedWithinTimeoutShare).toBeGreaterThan(0)
            expect(m.decidedWithinTimeoutShare).toBeLessThanOrEqual(1)
            expect(m.noResponseShare).toBeGreaterThan(0)
            expect(m.noResponseShare).toBeLessThanOrEqual(1)
            return
        }
        // all three decisions came at the first escalation level
        expect(m.decidedWithinTimeoutShare).toBeCloseTo(1, 5)
        // one no_response among five closed visits
        expect(m.noResponseShare).toBeCloseTo(0.2, 5)
    })

    it('counts entries, parcels, hosts and guard phones', async () => {
        const m = await metrics(boss, boss.me.site.id)
        count(m.passEntries, 1)
        count(m.regularVisitorEntries, 1)
        count(m.deliveriesLogged, 1)
        count(m.deliveriesCollected, 1)
        expect(m.hostsSignedIn).toBeGreaterThanOrEqual(2) // Kiran and Imran
        expect(m.hostsTotal).toBeGreaterThanOrEqual(m.hostsSignedIn)
        expect(m.activeGuardDevices).toBeGreaterThanOrEqual(1)
        if (!server.external) {
            expect(m.hostsSignedIn).toBe(2)
            expect(m.activeGuardDevices).toBe(1)
        }
    })

    it('splits activity by site-local day', async () => {
        const m = await metrics(boss, boss.me.site.id)
        const today = m.entriesByDay.find(d => d.date === kolkataDate())
        count(today.visits, 5)
        count(today.passes, 1)
        count(today.regular, 1)
        count(today.deliveries, 1)
    })

    it('gives zeros and nulls for a quiet period', async () => {
        const m = await metrics(boss, boss.me.site.id, '2025-01-01T00:00:00Z', '2025-01-08T00:00:00Z')
        expect(m.visitsTotal).toBe(0)
        expect(m.approvalResponseP50Sec).toBeNull()
        expect(m.noResponseShare).toBeNull()
        expect(m.passEntries + m.regularVisitorEntries + m.deliveriesLogged).toBe(0)
    })

    it('is for site admins only, and checks the period', async () => {
        await expectCode(metrics(kiran, boss.me.site.id), 'FORBIDDEN')
        await expectCode(metrics(g, boss.me.site.id), 'FORBIDDEN')
        await expectCode(metrics(boss, boss.me.site.id, new Date().toISOString(), from), 'BAD_USER_INPUT')
    })
})
