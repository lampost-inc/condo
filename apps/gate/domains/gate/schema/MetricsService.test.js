const { faker } = require('@faker-js/faker')

const { getDatabaseAdapter } = require('@open-condo/keystone/databaseAdapters/utils')
const { getSchemaCtx } = require('@open-condo/keystone/schema')
const { makeLoggedInAdminClient, makeClient } = require('@open-condo/keystone/test.utils')

const condo = require('@gate/domains/gate/utils/condo')
const integrations = require('@gate/domains/gate/utils/integrations')
const {
    makeSocietyFixture, makeSiteAdminClient, createTestRegularVisitor,
    createVisitRequestByTestClient, decideVisitRequestByTestClient, cancelVisitRequestByTestClient,
    createGuestPassByTestClient, verifyPassByTestClient, checkInRegularVisitorByTestClient,
    logDeliveryByTestClient, collectDeliveryByTestClient, authenticateWithCondoTokenByTestClient,
    Delivery, Host, pilotMetricsByTestClient, expectGateError,
} = require('@gate/domains/gate/utils/testSchema')

const DAY = 24 * 60 * 60 * 1000

function knex () {
    return getDatabaseAdapter(getSchemaCtx('Visit').keystone).knex
}

/** Moves a visit back in time, keeping its decision delay. */
async function backdateVisit (visitId, createdAt, decideAfterSec = null) {
    await knex()('Visit').where('id', visitId).update({
        createdAt,
        ...(decideAfterSec === null ? {} : { decidedAt: new Date(new Date(createdAt).getTime() + decideAfterSec * 1000) }),
    })
}

describe('MetricsService.pilotMetrics', () => {
    let admin, f, siteAdmin, weekStart

    beforeAll(async () => {
        admin = await makeLoggedInAdminClient()
        jest.spyOn(integrations, 'sendPush').mockResolvedValue({ sent: 1, skipped: 0 })
        jest.spyOn(integrations, 'publishSiteEvent').mockResolvedValue(null)
        jest.spyOn(integrations, 'enqueueEscalation').mockResolvedValue(null)

        f = await makeSocietyFixture(admin, { timezone: 'Asia/Kolkata' })
        siteAdmin = await makeSiteAdminClient(admin, f.site)

        // a seeded week: one visitor request a day, decided after (day + 1) * 10 seconds
        weekStart = new Date(Date.now() - 7 * DAY)
        weekStart.setUTCHours(6, 0, 0, 0) // 11:30 in Kolkata, safely inside the local day
        const decisions = ['approve', 'approve', 'deny', 'leave_at_gate', 'approve', 'approve', 'approve']
        for (let day = 0; day < 7; day++) {
            const [visit] = await createVisitRequestByTestClient(f.guard, f.gate, f.flatA, { purpose: day === 3 ? 'delivery' : 'guest' })
            await decideVisitRequestByTestClient(f.hostA1, visit, decisions[day])
            await backdateVisit(visit.id, new Date(weekStart.getTime() + day * DAY).toISOString(), (day + 1) * 10)
        }
        // still open, and one cancelled: both count as visits, neither has a response time
        await createVisitRequestByTestClient(f.guard, f.gate, f.flatB)
        const [cancelled] = await createVisitRequestByTestClient(f.guard, f.gate, f.flatB)
        await cancelVisitRequestByTestClient(f.guard, cancelled)

        // a pass entry (not a visitor request), a regular visitor, a parcel logged and collected
        const [pass] = await createGuestPassByTestClient(f.hostA1, f.flatA)
        await verifyPassByTestClient(f.guard, f.gate, { code: pass.code })
        const [rv] = await createTestRegularVisitor(admin, f.site, [f.flatA])
        await checkInRegularVisitorByTestClient(f.guard, f.gate, { code: rv.accessCode })
        const [delivery] = await logDeliveryByTestClient(f.guard, f.gate, f.flatB)
        const [withOtp] = await Delivery.getAll(f.hostB, { id: delivery.id })
        await collectDeliveryByTestClient(f.guard, delivery, withOtp.collectionOtp)

        // one resident signs in to the app (adoption)
        const condoUser = { id: faker.datatype.uuid(), name: 'App user', phone: '+919866600006' }
        await Host.update(admin, f.hostB.host.id, { dv: 1, sender: { dv: 1, fingerprint: 'metrics-test' }, condoUserId: condoUser.id })
        jest.spyOn(condo, 'getCondoUser').mockResolvedValue(condoUser)
        jest.spyOn(condo, 'getResidentUnits').mockResolvedValue([])
        await authenticateWithCondoTokenByTestClient(await makeClient(), { condoToken: 'app-token' })
    })

    afterAll(() => jest.restoreAllMocks())

    test('counts a seeded week and the extras correctly', async () => {
        const from = new Date(weekStart.getTime() - DAY).toISOString()
        const to = new Date(Date.now() + DAY).toISOString()
        const m = await pilotMetricsByTestClient(siteAdmin, f.site, from, to)

        expect(m.siteId).toEqual(f.site.id)
        expect(m.visitsTotal).toEqual(9) // 7 seeded + 1 pending + 1 cancelled; the pass entry is not a visit
        expect(m.visitsByPurpose).toEqual({ guest: 8, delivery: 1 })
        expect(m.visitsByOutcome).toEqual({ approved: 5, denied: 1, leave_at_gate: 1, pending: 1, cancelled: 1 })
        // response times 10..70 s: median 40, 90th percentile 64 (linear interpolation)
        expect(m.approvalResponseP50Sec).toBeCloseTo(40, 0)
        expect(m.approvalResponseP90Sec).toBeCloseTo(64, 0)
        expect(m.decidedWithinTimeoutShare).toEqual(1)
        expect(m.noResponseShare).toEqual(0)
        expect(m.passEntries).toEqual(1)
        expect(m.regularVisitorEntries).toEqual(1)
        expect(m.deliveriesLogged).toEqual(1)
        expect(m.deliveriesCollected).toEqual(1)
        expect(m.hostsTotal).toEqual(3)
        expect(m.hostsSignedIn).toEqual(1)
        expect(m.activeGuardDevices).toEqual(1)

        // one row per local day, zeros included, adding up to the totals
        expect(m.entriesByDay.length).toBeGreaterThanOrEqual(9)
        expect(m.entriesByDay.reduce((s, d) => s + d.visits, 0)).toEqual(9)
        expect(m.entriesByDay.reduce((s, d) => s + d.passes, 0)).toEqual(1)
        expect(m.entriesByDay.reduce((s, d) => s + d.regular, 0)).toEqual(1)
        expect(m.entriesByDay.reduce((s, d) => s + d.deliveries, 0)).toEqual(1)
        const firstSeededDay = m.entriesByDay.find(d => d.visits > 0)
        expect(firstSeededDay.date).toEqual(new Date(weekStart.getTime() + 5.5 * 3600 * 1000).toISOString().slice(0, 10))
    })

    test('the range is half-open and filters by time', async () => {
        const from = new Date(weekStart.getTime() + 2 * DAY).toISOString()
        const to = new Date(weekStart.getTime() + 4 * DAY).toISOString()
        const m = await pilotMetricsByTestClient(siteAdmin, f.site, from, to)
        expect(m.visitsTotal).toEqual(2) // days 2 and 3
        expect(m.visitsByOutcome).toEqual({ denied: 1, leave_at_gate: 1 })
        expect(m.passEntries).toEqual(0)
    })

    test('site admins and platform admins only', async () => {
        const from = new Date(Date.now() - DAY).toISOString()
        const to = new Date(Date.now() + DAY).toISOString()
        expect((await pilotMetricsByTestClient(admin, f.site, from, to)).siteId).toEqual(f.site.id)
        await expectGateError(async () => await pilotMetricsByTestClient(f.hostA1, f.site, from, to), { code: 'FORBIDDEN' })
        await expectGateError(async () => await pilotMetricsByTestClient(f.guard, f.site, from, to), { code: 'FORBIDDEN' })
        const other = await makeSocietyFixture(admin)
        const otherAdmin = await makeSiteAdminClient(admin, other.site)
        await expectGateError(async () => await pilotMetricsByTestClient(otherAdmin, f.site, from, to), { code: 'NOT_FOUND' })
        await expectGateError(async () => await pilotMetricsByTestClient(await makeClient(), f.site, from, to), { code: 'UNAUTHENTICATED' })
    })

    test('bad ranges are refused', async () => {
        const now = new Date().toISOString()
        await expectGateError(async () => await pilotMetricsByTestClient(siteAdmin, f.site, now, now), { type: 'GATE_INVALID_INPUT' })
        await expectGateError(async () => await pilotMetricsByTestClient(siteAdmin, f.site, 'yesterday', now), { type: 'GATE_INVALID_INPUT' })
        await expectGateError(async () => await pilotMetricsByTestClient(siteAdmin, f.site, '2020-01-01T00:00:00Z', now), { type: 'GATE_INVALID_INPUT' })
    })
})
