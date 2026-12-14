/**
 * Contract 2.1 section 3: Redis-backed abuse limits.
 */
const { faker } = require('@faker-js/faker')

const { makeLoggedInAdminClient, makeClient } = require('@open-condo/keystone/test.utils')

const condo = require('@gate/domains/gate/utils/condo')
const integrations = require('@gate/domains/gate/utils/integrations')
const {
    Delivery,
    makeSocietyFixture, guardDutyLoginByTestClient, authenticateWithCondoTokenByTestClient,
    logDeliveryByTestClient, collectDeliveryByTestClient, regenerateCollectionOtpByTestClient,
    verifyPassByTestClient, checkInRegularVisitorByTestClient, checkOutRegularVisitorByTestClient,
    expectGateError,
} = require('@gate/domains/gate/utils/testSchema')

const TOO_MANY = { code: 'TOO_MANY_REQUESTS', type: 'GATE_TOO_MANY_REQUESTS' }

/** Extracts extensions of the first error of a failing call. */
async function errorOf (fn) {
    try {
        await fn()
    } catch (err) {
        return (err.errors && err.errors[0]) || err
    }
    throw new Error('expected an error')
}

describe('abuse limits', () => {
    let admin, f

    beforeAll(async () => {
        admin = await makeLoggedInAdminClient()
    })

    beforeEach(async () => {
        jest.spyOn(integrations, 'sendPush').mockResolvedValue({ sent: 1, skipped: 0 })
        jest.spyOn(integrations, 'publishSiteEvent').mockResolvedValue(null)
        jest.spyOn(integrations, 'enqueueEscalation').mockResolvedValue(null)
        f = await makeSocietyFixture(admin)
    })

    afterEach(() => jest.restoreAllMocks())

    test('guardDutyLogin: 5 wrong PINs lock that phone at that gate for the window', async () => {
        const client = await makeClient()
        const deviceId = `device-${faker.random.alphaNumeric(10)}`
        const login = (pin) => guardDutyLoginByTestClient(client, { gateId: f.gate.id, deviceId, pin, guardName: 'Ravi' })
        for (let i = 0; i < 4; i++) {
            await expectGateError(async () => await login('0000'), { type: 'GATE_WRONG_CREDENTIALS' })
        }
        const fifth = await errorOf(() => login('0000'))
        expect(fifth.extensions).toEqual(expect.objectContaining(TOO_MANY))
        expect(fifth.extensions.retryAfterSec).toBeGreaterThan(14 * 60)
        expect(fifth.extensions.retryAfterSec).toBeLessThanOrEqual(15 * 60)
        // even the right PIN is refused from that phone now
        await expectGateError(async () => await login(f.pin), TOO_MANY)
        // another phone at the same gate is not affected
        const [ok] = await guardDutyLoginByTestClient(await makeClient(), { gateId: f.gate.id, deviceId: `device-${faker.random.alphaNumeric(10)}`, pin: f.pin, guardName: 'Sita' })
        expect(ok.token).toBeTruthy()
    })

    test('guardDutyLogin: a right PIN clears earlier failures', async () => {
        const client = await makeClient()
        const deviceId = `device-${faker.random.alphaNumeric(10)}`
        const login = (pin) => guardDutyLoginByTestClient(client, { gateId: f.gate.id, deviceId, pin, guardName: 'Ravi' })
        for (let i = 0; i < 4; i++) await expectGateError(async () => await login('0000'), { type: 'GATE_WRONG_CREDENTIALS' })
        await login(f.pin)
        for (let i = 0; i < 4; i++) await expectGateError(async () => await login('0000'), { type: 'GATE_WRONG_CREDENTIALS' })
    })

    test('collectDelivery: the 5th wrong code voids it; a host gets a new one with regenerateCollectionOtp', async () => {
        const [delivery] = await logDeliveryByTestClient(f.guard, f.gate, f.flatA)
        const [{ collectionOtp }] = await Delivery.getAll(f.hostA1, { id: delivery.id })
        const wrong = collectionOtp === '000000' ? '111111' : '000000'
        for (let i = 0; i < 4; i++) {
            await expectGateError(async () => await collectDeliveryByTestClient(f.guard, delivery, wrong), { type: 'DELIVERY_WRONG_OTP' })
        }
        await expectGateError(async () => await collectDeliveryByTestClient(f.guard, delivery, wrong), TOO_MANY)
        await expectGateError(async () => await collectDeliveryByTestClient(f.guard, delivery, collectionOtp), TOO_MANY)

        // only the parcel's hosts can ask for a new code
        await expectGateError(async () => await regenerateCollectionOtpByTestClient(f.guard, delivery), { code: 'NOT_FOUND' })
        await expectGateError(async () => await regenerateCollectionOtpByTestClient(f.hostB, delivery), { code: 'NOT_FOUND' })
        const [renewed] = await regenerateCollectionOtpByTestClient(f.hostA2, delivery)
        expect(renewed.collectionOtp).toMatch(/^\d{6}$/)

        // the counter starts again with the new code
        const fresh = renewed.collectionOtp === '000000' ? '111111' : '000000'
        await expectGateError(async () => await collectDeliveryByTestClient(f.guard, delivery, fresh), { type: 'DELIVERY_WRONG_OTP' })
        const [collected] = await collectDeliveryByTestClient(f.guard, delivery, renewed.collectionOtp)
        expect(collected.status).toEqual('collected')
        await expectGateError(async () => await regenerateCollectionOtpByTestClient(f.hostA1, delivery), { type: 'GATE_ALREADY_CLOSED' })
    })

    test('verifyPass / check-in / check-out share a 30 not-found budget per guard phone', async () => {
        const code = () => String(faker.datatype.number({ min: 100000, max: 999999 }))
        for (let i = 0; i < 10; i++) {
            const [result] = await verifyPassByTestClient(f.guard, f.gate, { code: code() })
            expect(result).toEqual(expect.objectContaining({ ok: false, reason: 'not_found' }))
        }
        for (let i = 0; i < 10; i++) {
            const [result] = await checkInRegularVisitorByTestClient(f.guard, f.gate, { code: code() })
            expect(result.reason).toEqual('not_found')
        }
        for (let i = 0; i < 10; i++) await checkOutRegularVisitorByTestClient(f.guard, f.gate, { code: code() })
        await expectGateError(async () => await verifyPassByTestClient(f.guard, f.gate, { code: code() }), TOO_MANY)
        await expectGateError(async () => await checkInRegularVisitorByTestClient(f.guard, f.gate, { code: code() }), TOO_MANY)
    })

    test('authenticateWithCondoToken: 20 a minute per client address', async () => {
        jest.spyOn(condo, 'getCondoUser').mockResolvedValue(null)
        const client = await makeClient()
        for (let i = 0; i < 20; i++) {
            await expectGateError(async () => await authenticateWithCondoTokenByTestClient(client, { condoToken: `bad-${i}` }), { type: 'GATE_WRONG_CREDENTIALS' })
        }
        const error = await errorOf(() => authenticateWithCondoTokenByTestClient(client, { condoToken: 'bad-21' }))
        expect(error.extensions).toEqual(expect.objectContaining(TOO_MANY))
        expect(error.extensions.retryAfterSec).toBeLessThanOrEqual(60)
        // another address is not affected
        await expectGateError(async () => await authenticateWithCondoTokenByTestClient(await makeClient(), { condoToken: 'bad' }), { type: 'GATE_WRONG_CREDENTIALS' })
    })
})
