const { faker } = require('@faker-js/faker')

const { makeLoggedInAdminClient, UUID_RE } = require('@open-condo/keystone/test.utils')

const integrations = require('@gate/domains/gate/utils/integrations')
const {
    Visit, EntryLog,
    createVisitRequestByTestClient, decideVisitRequestByTestClient, cancelVisitRequestByTestClient, hostsForLocationByTestClient,
    makeSocietyFixture, expectGateError,
} = require('@gate/domains/gate/utils/testSchema')

describe('VisitService', () => {
    let admin, f
    let pushSpy, escalationSpy, publishSpy

    beforeAll(async () => {
        admin = await makeLoggedInAdminClient()
        f = await makeSocietyFixture(admin)
    })

    beforeEach(() => {
        pushSpy = jest.spyOn(integrations, 'sendPush').mockResolvedValue({ sent: 1, skipped: 0 })
        escalationSpy = jest.spyOn(integrations, 'enqueueEscalation').mockResolvedValue(null)
        publishSpy = jest.spyOn(integrations, 'publishSiteEvent').mockResolvedValue(null)
    })

    afterEach(() => jest.restoreAllMocks())

    describe('createVisitRequest', () => {
        test('guard registers a visitor; level-1 hosts are pushed and escalation is scheduled', async () => {
            const [visit] = await createVisitRequestByTestClient(f.guard, f.gate, f.flatA)
            expect(visit.id).toMatch(UUID_RE)
            expect(visit.status).toEqual('pending')
            expect(visit.escalationLevel).toEqual(1)
            expect(visit.nextEscalationAt).toBeTruthy()

            expect(pushSpy).toHaveBeenCalledTimes(1)
            const push = pushSpy.mock.calls[0][0]
            expect(push.kind).toEqual('visit_approval')
            expect(push.userIds).toEqual([f.hostA1.user.id]) // level 1 only, not hostA2
            expect(push.data.visitId).toEqual(visit.id)

            expect(escalationSpy).toHaveBeenCalledWith(visit.id, 45 * 1000)
            expect(publishSpy).toHaveBeenCalledWith(f.site.id, expect.objectContaining({ type: 'visit.created', hostLocationIds: [f.flatA.id] }))
        })

        test('is idempotent on clientRequestId', async () => {
            const clientRequestId = faker.datatype.uuid()
            const [first] = await createVisitRequestByTestClient(f.guard, f.gate, f.flatA, { clientRequestId })
            const [second] = await createVisitRequestByTestClient(f.guard, f.gate, f.flatA, { clientRequestId })
            expect(second.id).toEqual(first.id)
            const all = await Visit.getAll(admin, { clientRequestId })
            expect(all).toHaveLength(1)
        })

        test('a host cannot register visitors', async () => {
            await expectGateError(
                async () => await createVisitRequestByTestClient(f.hostA1, f.gate, f.flatA),
                { code: 'FORBIDDEN', type: 'GATE_NOT_ALLOWED' })
        })

        test('a guard of another site cannot use this gate', async () => {
            const other = await makeSocietyFixture(admin)
            await expectGateError(
                async () => await createVisitRequestByTestClient(other.guard, f.gate, f.flatA),
                { code: 'FORBIDDEN', type: 'GATE_NOT_ALLOWED' })
        })

        test('the location must belong to the gate\'s site', async () => {
            const other = await makeSocietyFixture(admin)
            await expectGateError(
                async () => await createVisitRequestByTestClient(f.guard, f.gate, other.flatA),
                { code: 'NOT_FOUND', type: 'GATE_NOT_FOUND' })
        })
    })

    describe('decideVisitRequest', () => {
        test('approve: status, decidedBy and an open inside-list entry', async () => {
            const [visit] = await createVisitRequestByTestClient(f.guard, f.gate, f.flatA)
            const [decided] = await decideVisitRequestByTestClient(f.hostA1, visit, 'approve')
            expect(decided.status).toEqual('approved')
            expect(decided.decidedBy.id).toEqual(f.hostA1.host.id)
            expect(decided.decidedAt).toBeTruthy()
            const entries = await EntryLog.getAll(admin, { sourceId: visit.id })
            expect(entries).toHaveLength(1)
            expect(entries[0]).toEqual(expect.objectContaining({ kind: 'visit', outAt: null }))
            expect(publishSpy).toHaveBeenCalledWith(f.site.id, expect.objectContaining({ type: 'visit.updated' }))
        })

        test('deny and leave at gate create no entry', async () => {
            for (const decision of ['deny', 'leave_at_gate']) {
                const [visit] = await createVisitRequestByTestClient(f.guard, f.gate, f.flatA)
                const [decided] = await decideVisitRequestByTestClient(f.hostA2, visit, decision)
                expect(decided.status).toEqual(decision === 'deny' ? 'denied' : 'leave_at_gate')
                expect(await EntryLog.getAll(admin, { sourceId: visit.id })).toHaveLength(0)
            }
        })

        test('the first decision wins', async () => {
            const [visit] = await createVisitRequestByTestClient(f.guard, f.gate, f.flatA)
            await decideVisitRequestByTestClient(f.hostA1, visit, 'deny')
            await expectGateError(
                async () => await decideVisitRequestByTestClient(f.hostA2, visit, 'approve'),
                { code: 'BAD_USER_INPUT', type: 'VISIT_ALREADY_DECIDED', message: 'This visit is already denied' })
            const [stored] = await Visit.getAll(admin, { id: visit.id })
            expect(stored.status).toEqual('denied')
        })

        test('a host of another flat cannot decide or even read the visit', async () => {
            const [visit] = await createVisitRequestByTestClient(f.guard, f.gate, f.flatA)
            await expectGateError(
                async () => await decideVisitRequestByTestClient(f.hostB, visit, 'approve'),
                { code: 'NOT_FOUND', type: 'GATE_NOT_FOUND' }) // hidden from them, so answered as missing
            expect(await Visit.getAll(f.hostB, { id: visit.id })).toHaveLength(0)
            expect(await Visit.getAll(f.hostA1, { id: visit.id })).toHaveLength(1)
        })

        test('the guard cannot decide', async () => {
            const [visit] = await createVisitRequestByTestClient(f.guard, f.gate, f.flatA)
            await expectGateError(
                async () => await decideVisitRequestByTestClient(f.guard, visit, 'approve'),
                { code: 'FORBIDDEN', type: 'GATE_NOT_ALLOWED' })
        })
    })

    describe('cancelVisitRequest', () => {
        test('guard cancels a pending visit; later decisions are rejected', async () => {
            const [visit] = await createVisitRequestByTestClient(f.guard, f.gate, f.flatA)
            const [cancelled] = await cancelVisitRequestByTestClient(f.guard, visit)
            expect(cancelled.status).toEqual('cancelled')
            await expectGateError(
                async () => await decideVisitRequestByTestClient(f.hostA1, visit, 'approve'),
                { code: 'BAD_USER_INPUT', type: 'VISIT_ALREADY_DECIDED' })
        })
    })

    describe('hostsForLocation', () => {
        test('guards get hosts in escalation order without phones until escalation', async () => {
            const hosts = await hostsForLocationByTestClient(f.guard, f.flatA)
            expect(hosts.map(h => h.id)).toEqual([f.hostA1.host.id, f.hostA2.host.id])
            expect(hosts.every(h => h.phone === null)).toBe(true)
        })

        test('guards get phones once a visit there escalated past level 1', async () => {
            const [site2] = [f.site]
            const [visit] = await createVisitRequestByTestClient(f.guard, f.gate, f.flatA)
            await Visit.update(admin, visit.id, { dv: 1, sender: { dv: 1, fingerprint: 'test-escalate' }, escalationLevel: 2 })
            const hosts = await hostsForLocationByTestClient(f.guard, f.flatA)
            expect(hosts.every(h => typeof h.phone === 'string' && h.phone.startsWith('+91'))).toBe(true)
            await cancelVisitRequestByTestClient(f.guard, visit)
            expect(site2.id).toEqual(f.site.id)
        })

        test('guards get phones after a recent no_response', async () => {
            const other = await makeSocietyFixture(admin)
            const [visit] = await createVisitRequestByTestClient(other.guard, other.gate, other.flatA)
            expect((await hostsForLocationByTestClient(other.guard, other.flatA)).every(h => h.phone === null)).toBe(true)
            await Visit.update(admin, visit.id, { dv: 1, sender: { dv: 1, fingerprint: 'test-no-response' }, status: 'no_response' })
            expect((await hostsForLocationByTestClient(other.guard, other.flatA)).every(h => h.phone)).toBe(true)
        })

        test('a host of another flat is refused', async () => {
            await expectGateError(
                async () => await hostsForLocationByTestClient(f.hostB, f.flatA),
                { code: 'FORBIDDEN', type: 'GATE_NOT_ALLOWED' })
        })
    })
})
