const { makeLoggedInAdminClient } = require('@open-condo/keystone/test.utils')

const integrations = require('@gate/domains/gate/utils/integrations')
const {
    Delivery,
    createVisitRequestByTestClient, decideVisitRequestByTestClient,
    logDeliveryByTestClient, collectDeliveryByTestClient,
    makeSocietyFixture, expectGateError,
} = require('@gate/domains/gate/utils/testSchema')

describe('DeliveryService', () => {
    let admin, f, pushSpy, publishSpy

    beforeAll(async () => {
        admin = await makeLoggedInAdminClient()
        f = await makeSocietyFixture(admin)
    })

    beforeEach(() => {
        pushSpy = jest.spyOn(integrations, 'sendPush').mockResolvedValue({ sent: 1, skipped: 0 })
        publishSpy = jest.spyOn(integrations, 'publishSiteEvent').mockResolvedValue(null)
        jest.spyOn(integrations, 'enqueueEscalation').mockResolvedValue(null)
    })

    afterEach(() => jest.restoreAllMocks())

    test('leave at gate -> log with OTP -> host sees OTP, guard does not -> collect', async () => {
        const [visit] = await createVisitRequestByTestClient(f.guard, f.gate, f.flatA, { purpose: 'delivery', visitorName: 'Amazon' })
        await decideVisitRequestByTestClient(f.hostA1, visit, 'leave_at_gate')
        const [delivery] = await logDeliveryByTestClient(f.guard, f.gate, f.flatA, { visitId: visit.id, courier: 'Amazon' })
        expect(delivery.status).toEqual('at_gate')
        expect(delivery.visit.id).toEqual(visit.id)

        const push = pushSpy.mock.calls.map(c => c[0]).find(p => p.kind === 'delivery_received')
        expect(push.userIds).toEqual(expect.arrayContaining([f.hostA1.user.id, f.hostA2.user.id]))
        const published = publishSpy.mock.calls.map(c => c[1]).filter(e => e.type === 'delivery.updated')
        const forStaff = published.find(e => e.audience.includes('staff'))
        const forHosts = published.find(e => e.audience.includes('host'))
        expect(forStaff.audience).toEqual(['staff'])
        expect(forStaff.data.collectionOtp).toBeUndefined()
        expect(forHosts.audience).toEqual(['host'])
        expect(forHosts.data.collectionOtp).toMatch(/^\d{6}$/)

        const [forHost] = await Delivery.getAll(f.hostA1, { id: delivery.id })
        expect(forHost.collectionOtp).toMatch(/^\d{6}$/)
        expect(push.body).toContain(forHost.collectionOtp)

        const { errors } = await f.guard.query(require('graphql-tag')`query ($id: ID!) { allDeliveries(where: { id: $id }) { id collectionOtp } }`, { id: delivery.id })
        expect(errors && errors.some(e => /access/i.test(e.message))).toBe(true)
        expect(await Delivery.getAll(f.hostB, { id: delivery.id })).toHaveLength(0)

        await expectGateError(async () => await collectDeliveryByTestClient(f.guard, delivery, '000000'), { type: 'DELIVERY_WRONG_OTP' })
        const [collected] = await collectDeliveryByTestClient(f.guard, delivery, forHost.collectionOtp)
        expect(collected.status).toEqual('collected')
        expect(collected.collectedAt).toBeTruthy()
        await expectGateError(async () => await collectDeliveryByTestClient(f.guard, delivery, forHost.collectionOtp), { type: 'GATE_ALREADY_CLOSED' })
    })

    test('logDelivery is idempotent on clientRequestId', async () => {
        const clientRequestId = `req-${Date.now()}`
        const [a] = await logDeliveryByTestClient(f.guard, f.gate, f.flatB, { clientRequestId })
        const [b] = await logDeliveryByTestClient(f.guard, f.gate, f.flatB, { clientRequestId })
        expect(b.id).toEqual(a.id)
    })

    test('a visit that was not left at gate cannot be attached', async () => {
        const [visit] = await createVisitRequestByTestClient(f.guard, f.gate, f.flatA, { purpose: 'delivery' })
        await expectGateError(async () => await logDeliveryByTestClient(f.guard, f.gate, f.flatA, { visitId: visit.id }), { type: 'GATE_INVALID_INPUT' })
    })

    test('hosts cannot log deliveries; other flats cannot collect', async () => {
        await expectGateError(async () => await logDeliveryByTestClient(f.hostA1, f.gate, f.flatA), { code: 'FORBIDDEN' })
        const [delivery] = await logDeliveryByTestClient(f.guard, f.gate, f.flatA)
        await expectGateError(async () => await collectDeliveryByTestClient(f.hostB, delivery, '123456'), { code: 'NOT_FOUND' })
    })
})
