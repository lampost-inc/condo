/**
 * List-level isolation: who reads and writes what through the generated CRUD API.
 */
const { makeLoggedInAdminClient, makeClient, expectToThrowAuthenticationErrorToObjects } = require('@open-condo/keystone/test.utils')

const integrations = require('@gate/domains/gate/utils/integrations')
const {
    Site, Gate, HostLocation, Host, Visit, GuardPin,
    createTestSite, createTestGate, createTestHostLocation, createTestGuardPin,
    createVisitRequestByTestClient, makeSocietyFixture, makeSiteAdminClient,
} = require('@gate/domains/gate/utils/testSchema')

describe('Gate access rules', () => {
    let admin, f, other

    beforeAll(async () => {
        admin = await makeLoggedInAdminClient()
        f = await makeSocietyFixture(admin)
        other = await makeSocietyFixture(admin)
    })

    beforeEach(() => {
        jest.spyOn(integrations, 'sendPush').mockResolvedValue({ sent: 0, skipped: 0 })
        jest.spyOn(integrations, 'publishSiteEvent').mockResolvedValue(null)
        jest.spyOn(integrations, 'enqueueEscalation').mockResolvedValue(null)
    })

    afterEach(() => jest.restoreAllMocks())

    test('anonymous reads nothing', async () => {
        const anonymous = await makeClient()
        await expectToThrowAuthenticationErrorToObjects(async () => await Site.getAll(anonymous, {}))
        await expectToThrowAuthenticationErrorToObjects(async () => await Visit.getAll(anonymous, {}))
    })

    test('hosts see their own site, flats and visits only', async () => {
        await createVisitRequestByTestClient(f.guard, f.gate, f.flatA)
        await createVisitRequestByTestClient(other.guard, other.gate, other.flatA)
        const sites = await Site.getAll(f.hostA1, {})
        expect(sites.map(s => s.id)).toEqual([f.site.id])
        const locations = await HostLocation.getAll(f.hostA1, {})
        expect(locations.map(l => l.id)).toEqual([f.flatA.id])
        const hosts = await Host.getAll(f.hostA1, {})
        expect(hosts.map(h => h.id).sort()).toEqual([f.hostA1.host.id, f.hostA2.host.id].sort())
        const visits = await Visit.getAll(f.hostA1, {})
        expect(visits.length).toBeGreaterThan(0)
        expect(visits.every(v => v.hostLocation.id === f.flatA.id)).toBe(true)
    })

    test('guards see their site\'s flats and visits, not another site\'s', async () => {
        const locations = await HostLocation.getAll(f.guard, {})
        expect(locations.map(l => l.id).sort()).toEqual([f.flatA.id, f.flatB.id].sort())
        const visits = await Visit.getAll(f.guard, {})
        expect(visits.every(v => v.gate.id === f.gate.id)).toBe(true)
        expect(await Site.getAll(f.guard, { id: other.site.id })).toHaveLength(0)
    })

    test('guards and hosts cannot create visits or gates directly', async () => {
        const data = { dv: 1, sender: { dv: 1, fingerprint: 'test-direct' }, gate: { connect: { id: f.gate.id } }, hostLocation: { connect: { id: f.flatA.id } }, visitorName: 'X', purpose: 'guest' }
        for (const client of [f.guard, f.hostA1]) {
            const { errors } = await client.mutate(require('@gate/domains/gate/gql').Visit.CREATE_OBJ_MUTATION, { data })
            expect(errors && errors.some(e => /access/i.test(e.message))).toBe(true)
        }
        const { errors } = await f.hostA1.mutate(require('@gate/domains/gate/gql').Gate.CREATE_OBJ_MUTATION, {
            data: { dv: 1, sender: { dv: 1, fingerprint: 'test-gate' }, site: { connect: { id: f.site.id } }, name: 'Back gate' },
        })
        expect(errors && errors.some(e => /access/i.test(e.message))).toBe(true)
    })

    test('a site admin manages their site only', async () => {
        const siteAdmin = await makeSiteAdminClient(admin, f.site)
        const [gate] = await createTestGate(siteAdmin, f.site, { name: 'Service gate' })
        expect(gate.id).toBeTruthy()
        await createTestHostLocation(siteAdmin, f.site, { name: 'C-303' })
        await createTestGuardPin(siteAdmin, gate, '8080')
        expect((await Site.getAll(siteAdmin, {})).map(s => s.id)).toEqual([f.site.id])
        const { errors } = await siteAdmin.mutate(require('@gate/domains/gate/gql').Gate.CREATE_OBJ_MUTATION, {
            data: { dv: 1, sender: { dv: 1, fingerprint: 'test-gate' }, site: { connect: { id: other.site.id } }, name: 'Not mine' },
        })
        expect(errors && errors.some(e => /access/i.test(e.message))).toBe(true)
        expect(await GuardPin.getAll(siteAdmin, { gate: { id: other.gate.id } }).catch(() => [])).toHaveLength(0)
    })

    test('only admins create sites', async () => {
        const siteAdmin = await makeSiteAdminClient(admin, f.site)
        await expect(createTestSite(siteAdmin)).rejects.toThrow()
        const [site] = await createTestSite(admin, { siteType: 'factory' })
        expect(site.siteType).toEqual('factory')
    })
})
