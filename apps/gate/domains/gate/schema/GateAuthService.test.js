const { faker } = require('@faker-js/faker')

const { makeLoggedInAdminClient, makeClient } = require('@open-condo/keystone/test.utils')

const condo = require('@gate/domains/gate/utils/condo')
const integrations = require('@gate/domains/gate/utils/integrations')
const {
    Host, HostLocation, PushDevice, GuardDevice,
    createTestSite, createTestGate, createTestGuardPin, updateTestSite, createTestHostLocation,
    authenticateWithCondoTokenByTestClient, guardDutyLoginByTestClient, registerPushDeviceByTestClient, meByTestClient,
    createVisitRequestByTestClient, makeGuardClient, expectGateError,
} = require('@gate/domains/gate/utils/testSchema')

describe('GateAuthService', () => {
    let admin

    beforeAll(async () => {
        admin = await makeLoggedInAdminClient()
    })

    beforeEach(() => {
        jest.spyOn(integrations, 'sendPush').mockResolvedValue({ sent: 0, skipped: 0 })
        jest.spyOn(integrations, 'enqueueEscalation').mockResolvedValue(null)
        jest.spyOn(integrations, 'publishSiteEvent').mockResolvedValue(null)
    })

    afterEach(() => jest.restoreAllMocks())

    describe('authenticateWithCondoToken', () => {
        test('creates the resident, their flats and host rows, and returns a working token', async () => {
            const propertyId = faker.datatype.uuid()
            const [site] = await createTestSite(admin, { condoPropertyId: propertyId })
            const condoUser = { id: faker.datatype.uuid(), name: 'Asha Rao', phone: '+919811112222', type: 'resident' }
            jest.spyOn(condo, 'getCondoUser').mockResolvedValue(condoUser)
            jest.spyOn(condo, 'getResidentUnits').mockResolvedValue([
                { residentId: faker.datatype.uuid(), property: { id: propertyId, address: 'x' }, organization: null, address: 'x', unitName: '12', unitType: 'flat' },
                { residentId: faker.datatype.uuid(), property: { id: faker.datatype.uuid(), address: 'y' }, organization: null, address: 'y', unitName: '9', unitType: 'flat' },
            ])

            const client = await makeClient()
            const [result] = await authenticateWithCondoTokenByTestClient(client, { condoToken: 'condo-token' })
            expect(condo.getCondoUser).toHaveBeenCalledWith('condo-token')
            expect(result.token.split('.')).toHaveLength(3)
            expect(result.me.role).toEqual('host')
            expect(result.me.site.id).toEqual(site.id)
            expect(result.me.hosts).toHaveLength(1) // the flat of the other property has no gate site

            const locations = await HostLocation.getAll(admin, { site: { id: site.id } })
            expect(locations).toHaveLength(1)
            expect(locations[0]).toEqual(expect.objectContaining({ name: '12', condoUnitName: '12', condoUnitType: 'flat' }))
            const [host] = await Host.getAll(admin, { hostLocation: { id: locations[0].id } })
            expect(host).toEqual(expect.objectContaining({ condoUserId: condoUser.id, escalationOrder: 1, phone: '+919811112222' }))

            // the JWT works as a bearer token on the API
            const authed = await makeClient()
            authed.setHeaders({ Authorization: `Bearer ${result.token}` })
            const me = await meByTestClient(authed)
            expect(me.hosts.map(h => h.id)).toEqual([host.id])

            // signing in again reuses the rows
            await authenticateWithCondoTokenByTestClient(await makeClient(), { condoToken: 'condo-token' })
            expect(await Host.getAll(admin, { hostLocation: { id: locations[0].id } })).toHaveLength(1)
        })

        test('a second resident of the same flat becomes escalation level 2', async () => {
            const propertyId = faker.datatype.uuid()
            await createTestSite(admin, { condoPropertyId: propertyId })
            const unit = { residentId: faker.datatype.uuid(), property: { id: propertyId, address: 'x' }, organization: null, address: 'x', unitName: '7', unitType: 'flat' }
            jest.spyOn(condo, 'getResidentUnits').mockResolvedValue([unit])
            const first = { id: faker.datatype.uuid(), name: 'First', phone: '+919800000001', type: 'resident' }
            const second = { id: faker.datatype.uuid(), name: 'Second', phone: '+919800000002', type: 'resident' }
            jest.spyOn(condo, 'getCondoUser').mockResolvedValueOnce(first).mockResolvedValueOnce(second)
            const [a] = await authenticateWithCondoTokenByTestClient(await makeClient(), { condoToken: 'a' })
            const [b] = await authenticateWithCondoTokenByTestClient(await makeClient(), { condoToken: 'b' })
            const hostsA = await Host.getAll(admin, { id: a.me.hosts[0].id })
            const hostsB = await Host.getAll(admin, { id: b.me.hosts[0].id })
            expect(hostsA[0].escalationOrder).toEqual(1)
            expect(hostsB[0].escalationOrder).toEqual(2)
        })

        test('an invalid Condo token is refused', async () => {
            jest.spyOn(condo, 'getCondoUser').mockResolvedValue(null)
            await expectGateError(
                async () => await authenticateWithCondoTokenByTestClient(await makeClient(), { condoToken: 'bad' }),
                { code: 'BAD_USER_INPUT', type: 'GATE_WRONG_CREDENTIALS' })
        })

        test('a resident with no flat at a gate site is refused', async () => {
            jest.spyOn(condo, 'getCondoUser').mockResolvedValue({ id: faker.datatype.uuid(), name: 'Nobody', phone: null, type: 'resident' })
            jest.spyOn(condo, 'getResidentUnits').mockResolvedValue([])
            await expectGateError(
                async () => await authenticateWithCondoTokenByTestClient(await makeClient(), { condoToken: 'x' }),
                { type: 'GATE_NO_SITE' })
        })
    })

    describe('guardDutyLogin', () => {
        let site, gate

        beforeAll(async () => {
            [site] = await createTestSite(admin)
            ;[gate] = await createTestGate(admin, site)
            await createTestGuardPin(admin, gate, '2468')
        })

        test('right PIN: guard session bound to the gate', async () => {
            const guard = await makeGuardClient(gate, '2468')
            expect(guard.me.role).toEqual('guard')
            expect(guard.me.guardDevice.gate.id).toEqual(gate.id)
            expect(guard.me.site.id).toEqual(site.id)
            const me = await meByTestClient(guard)
            expect(me.role).toEqual('guard')
        })

        test('same device logs in again and keeps its device row', async () => {
            const deviceId = `device-${faker.random.alphaNumeric(8)}`
            await guardDutyLoginByTestClient(await makeClient(), { gateId: gate.id, deviceId, pin: '2468', guardName: 'Day' })
            await guardDutyLoginByTestClient(await makeClient(), { gateId: gate.id, deviceId, pin: '2468', guardName: 'Night' })
            const devices = await GuardDevice.getAll(admin, { deviceId })
            expect(devices).toHaveLength(1)
            expect(devices[0].onDutyGuardName).toEqual('Night')
        })

        test('wrong PIN is refused', async () => {
            await expectGateError(
                async () => await guardDutyLoginByTestClient(await makeClient(), { gateId: gate.id, deviceId: 'd1', pin: '0000', guardName: 'X' }),
                { code: 'BAD_USER_INPUT', type: 'GATE_WRONG_CREDENTIALS' })
        })

        test('a PIN of another gate is refused', async () => {
            const [otherGate] = await createTestGate(admin, site)
            await createTestGuardPin(admin, otherGate, '1357')
            await expectGateError(
                async () => await guardDutyLoginByTestClient(await makeClient(), { gateId: gate.id, deviceId: 'd2', pin: '1357', guardName: 'X' }),
                { type: 'GATE_WRONG_CREDENTIALS' })
        })

        test('a removed device is refused, and its old token stops working', async () => {
            const deviceId = `device-${faker.random.alphaNumeric(8)}`
            const guard = await makeGuardClient(gate, '2468', { deviceId })
            const [device] = await GuardDevice.getAll(admin, { deviceId })
            await GuardDevice.update(admin, device.id, { dv: 1, sender: { dv: 1, fingerprint: 'test-remove' }, deletedAt: 'true' })
            await expectGateError(
                async () => await guardDutyLoginByTestClient(await makeClient(), { gateId: gate.id, deviceId, pin: '2468', guardName: 'X' }),
                { code: 'FORBIDDEN', type: 'GATE_NOT_ALLOWED' })
            const [flat] = await createTestHostLocation(admin, site)
            await expectGateError(
                async () => await createVisitRequestByTestClient(guard, gate, flat),
                { code: 'FORBIDDEN' })
        })

        test('guard pins are never readable', async () => {
            // pinHash is not even part of the read API
            const { errors } = await admin.query(require('graphql-tag')`query { allGuardPins(first: 1) { id pinHash } }`)
            expect(errors && errors[0].message).toMatch(/pinHash/)
        })
    })

    describe('registerPushDevice', () => {
        test('registers once per token and moves a shared phone to the new user', async () => {
            const [site] = await createTestSite(admin)
            const [gate] = await createTestGate(admin, site)
            await createTestGuardPin(admin, gate, '1111')
            const token = `fcm-${faker.random.alphaNumeric(20)}`
            const guard1 = await makeGuardClient(gate, '1111')
            const [device1] = await registerPushDeviceByTestClient(guard1, { token, platform: 'android', app: 'guard' })
            const [again] = await registerPushDeviceByTestClient(guard1, { token, platform: 'android', app: 'guard' })
            expect(again.id).toEqual(device1.id)

            const guard2 = await makeGuardClient(gate, '1111')
            const [device2] = await registerPushDeviceByTestClient(guard2, { token, platform: 'android', app: 'guard' })
            expect(device2.id).not.toEqual(device1.id)
            expect(await PushDevice.getAll(admin, { token })).toHaveLength(1)
            // each user sees only their own rows
            expect(await PushDevice.getAll(guard1, {})).toHaveLength(0)
        })

        test('anonymous is refused', async () => {
            await expectGateError(
                async () => await registerPushDeviceByTestClient(await makeClient(), { token: 'x', platform: 'ios', app: 'resident' }),
                { code: 'UNAUTHENTICATED' }) // contract 2.0: signed-out calls are UNAUTHENTICATED
        })
    })

    test('a site with a changed timeout keeps working', async () => {
        const [site] = await createTestSite(admin)
        const [updated] = await updateTestSite(admin, site.id, { approvalTimeoutSec: 30 })
        expect(updated.approvalTimeoutSec).toEqual(30)
    })
})
