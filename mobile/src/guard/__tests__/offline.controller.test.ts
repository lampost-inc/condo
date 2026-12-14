import { GuardOffline } from '../offline/controller'
import { codeHash } from '../offline/sha256'

import type { GuardApi } from '../api'
import type { OfflineSnapshot } from '../types'

const SITE = 's-1'
const netErr = () => Object.assign(new Error('Network request failed'), { name: 'NetworkError' })

function mem () {
    const data = new Map<string, string>()
    return { getItem: async (k: string) => data.get(k) ?? null, setItem: async (k: string, v: string) => { data.set(k, v) } }
}

const snap = (generatedAt = '2026-12-14T03:00:00Z'): OfflineSnapshot => ({
    gate: { id: 'g1', name: 'Main gate', site: { id: SITE, timezone: 'Asia/Kolkata' } },
    generatedAt,
    validUntil: '2026-12-14T23:00:00Z',
    passes: [{
        passId: 'p1', codeHash: codeHash(SITE, '482913'), qrHash: codeHash(SITE, 'q'), visitorName: 'Asha',
        hostLocationId: 'hl1', validFrom: '2026-12-14T00:00:00Z', validTo: '2026-12-14T20:00:00Z', usesLeft: 1,
    }],
    regularVisitors: [{ regularVisitorId: 'rv1', codeHash: codeHash(SITE, '123456'), qrHash: 'x', name: 'Kamla', role: 'maid', hostLocationIds: ['hl1'] }],
    hostLocations: [{ id: 'hl1', name: 'A-101' }],
})

function fakeApi () {
    let online = true
    const calls: string[] = []
    const guard = <T>(name: string, value: T) => jest.fn(async () => {
        calls.push(name)
        if (!online) throw netErr()
        return value
    })
    const api = {
        offlineSnapshot: guard('offlineSnapshot', snap()),
        verifyPass: guard('verifyPass', { ok: true, reason: null, pass: { id: 'p1', visitorName: 'Asha', hostLocation: { id: 'hl1', name: 'A-101' } } }),
        checkIn: guard('checkIn', { ok: true, reason: null, regularVisitor: { id: 'rv1', name: 'Kamla', hostLocations: [{ id: 'hl1', name: 'A-101' }] } }),
        checkOut: guard('checkOut', { ok: true }),
        createVisitRequest: guard('createVisitRequest', { id: 'v1', status: 'pending' }),
        logDelivery: guard('logDelivery', { id: 'd1' }),
        markExit: guard('markExit', { id: 'e1' }),
    }
    return { api: api as unknown as GuardApi, raw: api, calls, setOnline: (v: boolean) => { online = v } }
}

const now = () => new Date('2026-12-14T04:00:00Z')

async function started () {
    const f = fakeApi()
    const g = new GuardOffline(f.api, 'g1', mem(), null, { durable: false, now })
    await g.start()
    g.stop()
    return { g, ...f }
}

describe('GuardOffline', () => {
    it('verifies online when the server answers', async () => {
        const { g, raw } = await started()
        const r = await g.verifyPass({ code: '482913' })
        expect(r).toMatchObject({ ok: true, offline: false, visitorName: 'Asha', hostLocationName: 'A-101' })
        expect(raw.verifyPass).toHaveBeenCalledWith(expect.objectContaining({ gateId: 'g1', code: '482913', clientRequestId: expect.any(String) }))
        expect(g.state().pendingCount).toBe(0)
    })

    it('falls back to the snapshot when offline, queues the entry and counts the use', async () => {
        const { g, setOnline } = await started()
        setOnline(false)
        const first = await g.verifyPass({ code: '482913' })
        expect(first).toMatchObject({ ok: true, offline: true, visitorName: 'Asha', hostLocationName: 'A-101' })
        expect(g.state()).toMatchObject({ online: false, pendingCount: 1 })
        // one-time pass: a second try on the same device is refused locally
        const second = await g.verifyPass({ code: '482913' })
        expect(second).toMatchObject({ ok: false, reason: 'used_up', offline: true })
        expect(g.state().pendingCount).toBe(1)
    })

    it('does not queue a refused code', async () => {
        const { g, setOnline } = await started()
        setOnline(false)
        expect(await g.verifyPass({ code: '999999' })).toMatchObject({ ok: false, reason: 'not_found' })
        expect(g.state().pendingCount).toBe(0)
    })

    it('replays queued actions in order once the server answers again', async () => {
        const { g, setOnline, calls } = await started()
        setOnline(false)
        await g.verifyPass({ code: '482913' })
        await g.regularVisitor({ code: '123456' }, 'in')
        const visit = await g.createVisit({ hostLocationId: 'hl1', visitorName: 'Courier', purpose: 'delivery' })
        expect(visit.queued).toBe(true)
        expect(g.state().pendingCount).toBe(3)

        setOnline(true)
        calls.length = 0
        const sent = await g.sync(true)
        expect(sent).toBe(3)
        expect(calls).toEqual(['verifyPass', 'checkIn', 'createVisitRequest', 'offlineSnapshot'])
        expect(g.state()).toMatchObject({ online: true, pendingCount: 0 })
    })

    it('replays a queued exit with the clientRequestId it was queued with (contract 1.1)', async () => {
        const { g, setOnline, raw } = await started()
        setOnline(false)
        const r = await g.markExit('e1', 'Courier')
        expect(r.queued).toBe(true)
        const queuedId = (raw.markExit.mock.calls[0] as unknown as [{ clientRequestId: string }])[0].clientRequestId
        expect(queuedId).toEqual(expect.any(String))

        setOnline(true)
        await g.sync(true)
        const replayed = (raw.markExit.mock.calls.at(-1) as unknown as [{ clientRequestId: string, entryLogId: string, gateId: string }])[0]
        expect(replayed).toEqual({ entryLogId: 'e1', gateId: 'g1', clientRequestId: queuedId })
    })

    it('surfaces a server refusal instead of treating it as offline', async () => {
        const { g, raw } = await started()
        raw.createVisitRequest.mockRejectedValueOnce(Object.assign(new Error('Unknown flat'), { name: 'GraphQLError', status: 200 }))
        await expect(g.createVisit({ hostLocationId: 'nope', visitorName: 'X', purpose: 'guest' })).rejects.toThrow('Unknown flat')
        expect(g.state()).toMatchObject({ online: true, pendingCount: 0 })
    })

    it('keeps working from the cached snapshot after a restart with no network', async () => {
        const storage = mem()
        const f1 = fakeApi()
        const g1 = new GuardOffline(f1.api, 'g1', storage, null, { durable: true, now })
        await g1.start()
        g1.stop()

        const f2 = fakeApi()
        f2.setOnline(false)
        const g2 = new GuardOffline(f2.api, 'g1', storage, null, { durable: true, now })
        await g2.start()
        g2.stop()
        expect(g2.state()).toMatchObject({ online: false, snapshotAt: '2026-12-14T03:00:00Z', snapshotStale: false })
        expect(await g2.regularVisitor({ code: '123456' }, 'in')).toMatchObject({ ok: true, offline: true, name: 'Kamla', hostLocationNames: ['A-101'] })
    })
})
