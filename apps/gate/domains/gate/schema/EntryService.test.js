const crypto = require('crypto')

const { makeLoggedInAdminClient } = require('@open-condo/keystone/test.utils')

const integrations = require('@gate/domains/gate/utils/integrations')
const {
    createVisitRequestByTestClient, decideVisitRequestByTestClient, createGuestPassByTestClient, createTestRegularVisitor,
    markExitByTestClient, insideNowByTestClient, offlineSnapshotByTestClient,
    makeSocietyFixture, expectGateError,
} = require('@gate/domains/gate/utils/testSchema')

const sha = (siteId, value) => crypto.createHash('sha256').update(`${siteId}:${value}`).digest('hex')

describe('EntryService', () => {
    let admin, f

    beforeAll(async () => {
        admin = await makeLoggedInAdminClient()
        f = await makeSocietyFixture(admin)
    })

    beforeEach(() => {
        jest.spyOn(integrations, 'sendPush').mockResolvedValue({ sent: 1, skipped: 0 })
        jest.spyOn(integrations, 'publishSiteEvent').mockResolvedValue(null)
        jest.spyOn(integrations, 'enqueueEscalation').mockResolvedValue(null)
    })

    afterEach(() => jest.restoreAllMocks())

    async function admitVisitor (location, host) {
        const [visit] = await createVisitRequestByTestClient(f.guard, f.gate, location)
        await decideVisitRequestByTestClient(host, visit, 'approve')
        return visit
    }

    test('insideNow: guards see the whole site, hosts only their flat', async () => {
        const visitA = await admitVisitor(f.flatA, f.hostA1)
        const visitB = await admitVisitor(f.flatB, f.hostB)
        const forGuard = await insideNowByTestClient(f.guard, f.gate)
        expect(forGuard.map(e => e.sourceId)).toEqual(expect.arrayContaining([visitA.id, visitB.id]))
        const forHostB = await insideNowByTestClient(f.hostB, f.gate)
        expect(forHostB.map(e => e.sourceId)).toContain(visitB.id)
        expect(forHostB.map(e => e.sourceId)).not.toContain(visitA.id)
    })

    test('markExit closes the entry; a replay with the same clientRequestId returns it unchanged', async () => {
        const visit = await admitVisitor(f.flatA, f.hostA1)
        const inside = await insideNowByTestClient(f.guard, f.gate)
        const entry = inside.find(e => e.sourceId === visit.id)
        const [closed] = await markExitByTestClient(f.guard, f.gate, entry, { clientRequestId: `exit-${entry.id}` })
        expect(closed.outAt).toBeTruthy()
        expect(closed.exitGate.id).toEqual(f.gate.id)
        const [replayed] = await markExitByTestClient(f.guard, f.gate, entry, { clientRequestId: `exit-${entry.id}` })
        expect(replayed.outAt).toEqual(closed.outAt)
        await expectGateError(async () => await markExitByTestClient(f.guard, f.gate, entry), { type: 'GATE_ALREADY_CLOSED' })
        const after = await insideNowByTestClient(f.guard, f.gate)
        expect(after.map(e => e.id)).not.toContain(entry.id)
    })

    test('hosts cannot mark exits', async () => {
        const visit = await admitVisitor(f.flatA, f.hostA1)
        const entry = (await insideNowByTestClient(f.guard, f.gate)).find(e => e.sourceId === visit.id)
        await expectGateError(async () => await markExitByTestClient(f.hostA1, f.gate, entry), { code: 'FORBIDDEN' })
    })

    test('offlineSnapshot: hashed codes of valid passes and active regular visitors', async () => {
        const [pass] = await createGuestPassByTestClient(f.hostA1, f.flatA)
        const [rv] = await createTestRegularVisitor(f.hostA1, f.site, [f.flatA])
        const snapshot = await offlineSnapshotByTestClient(f.guard, f.gate)
        expect(snapshot.gate.id).toEqual(f.gate.id)
        const p = snapshot.passes.find(x => x.passId === pass.id)
        expect(p.codeHash).toEqual(sha(f.site.id, pass.code))
        expect(p.qrHash).toEqual(sha(f.site.id, pass.qrToken))
        expect(p.usesLeft).toEqual(1)
        const r = snapshot.regularVisitors.find(x => x.regularVisitorId === rv.id)
        expect(r.codeHash).toEqual(sha(f.site.id, rv.accessCode))
        expect(r.hostLocationIds).toEqual([f.flatA.id])
        expect(snapshot.hostLocations.map(l => l.id)).toEqual(expect.arrayContaining([f.flatA.id, f.flatB.id]))
        expect(JSON.stringify(snapshot)).not.toContain(pass.code)
    })

    test('offlineSnapshot is for gate staff only', async () => {
        await expectGateError(async () => await offlineSnapshotByTestClient(f.hostA1, f.gate), { code: 'FORBIDDEN' })
    })
})
