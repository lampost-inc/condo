// Contract 2.1 abuse limits on the guard phone: a rate-limited replay holds the queue
// for retryAfterSec, even when the network comes back (force), and an online check that
// is rate-limited never falls back to the local snapshot.

import { RateLimitError } from '../../core/gql/client'
import { GuardOffline } from '../offline/controller'
import { codeHash } from '../offline/sha256'
import { SyncQueue } from '../offline/syncQueue'

import type { GuardApi } from '../api'
import type { OfflineSnapshot } from '../types'

function memoryStorage () {
    const data = new Map<string, string>()
    return { getItem: async (k: string) => data.get(k) ?? null, setItem: async (k: string, v: string) => { data.set(k, v) } }
}

function clock (start = '2026-12-14T04:00:00Z') {
    let t = Date.parse(start)
    return { now: () => new Date(t), advance: (ms: number) => { t += ms } }
}

const limited = (sec: number) => new RateLimitError('Too many attempts', [{ message: 'Too many attempts', extensions: { code: 'TOO_MANY_REQUESTS', retryAfterSec: sec } }], 200, sec)

describe('SyncQueue under a rate limit', () => {
    it('holds the queue for retryAfterSec, even when forced, then carries on in order', async () => {
        const c = clock()
        const q = new SyncQueue(memoryStorage(), 'k', c.now)
        await q.enqueue({ clientRequestId: 'a', kind: 'verifyPass', data: {}, label: 'a' })
        await q.enqueue({ clientRequestId: 'b', kind: 'markExit', data: {}, label: 'b' })
        const exec = jest.fn().mockRejectedValueOnce(limited(120)).mockResolvedValue(undefined)

        const r1 = await q.flush(exec)
        expect(r1).toEqual({ sent: 0, failed: 0, remaining: 2, stoppedByNetwork: false, rateLimited: true })
        expect(q.snapshot()[0].holdUntil).toBe('2026-12-14T04:02:00.000Z')

        // Network "comes back": a forced flush must still wait.
        c.advance(60_000)
        const r2 = await q.flush(exec, { force: true })
        expect(r2.rateLimited).toBe(true)
        expect(exec).toHaveBeenCalledTimes(1)

        c.advance(61_000)
        const r3 = await q.flush(exec)
        expect(r3).toEqual({ sent: 2, failed: 0, remaining: 0, stoppedByNetwork: false, rateLimited: false })
        expect(exec.mock.calls.map(([a]) => a.clientRequestId)).toEqual(['a', 'a', 'b'])
    })

    it('keeps the hold across an app restart', async () => {
        const c = clock()
        const storage = memoryStorage()
        const q1 = new SyncQueue(storage, 'k', c.now)
        await q1.enqueue({ clientRequestId: 'a', kind: 'verifyPass', data: {}, label: 'a' })
        await q1.flush(jest.fn().mockRejectedValue(limited(300)))

        const q2 = new SyncQueue(storage, 'k', c.now)
        const exec = jest.fn()
        expect((await q2.flush(exec, { force: true })).rateLimited).toBe(true)
        expect(exec).not.toHaveBeenCalled()
    })
})

describe('GuardOffline under a rate limit', () => {
    const SITE = 's-1'
    const snap: OfflineSnapshot = {
        gate: { id: 'g1', name: 'Main gate', site: { id: SITE, timezone: 'Asia/Kolkata' } },
        generatedAt: '2026-12-14T03:00:00Z',
        validUntil: '2026-12-14T23:00:00Z',
        passes: [{
            passId: 'p1', codeHash: codeHash(SITE, '482913'), qrHash: codeHash(SITE, 'q'), visitorName: 'Asha',
            hostLocationId: 'hl1', validFrom: '2026-12-14T00:00:00Z', validTo: '2026-12-14T20:00:00Z', usesLeft: 1,
        }],
        regularVisitors: [],
        hostLocations: [{ id: 'hl1', name: 'A-101' }],
    } as unknown as OfflineSnapshot

    it('shows the refusal instead of checking the code locally, and stays online', async () => {
        const api = {
            offlineSnapshot: jest.fn().mockResolvedValue(snap),
            verifyPass: jest.fn().mockRejectedValue(limited(600)),
        } as unknown as GuardApi
        const g = new GuardOffline(api, 'g1', memoryStorage(), null, { durable: false, now: () => new Date('2026-12-14T04:00:00Z') })
        await g.start()
        g.stop()

        await expect(g.verifyPass({ code: '482913' })).rejects.toBeInstanceOf(RateLimitError)
        expect(g.state().online).toBe(true)
        expect(g.state().pendingCount).toBe(0)
    })
})
