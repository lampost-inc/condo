import { backoffMs, isRetryable, newClientRequestId, RetryableError, SyncQueue } from '../offline/syncQueue'

import type { KeyValueStorage, QueuedAction } from '../offline/syncQueue'

function memoryStorage (): KeyValueStorage & { data: Map<string, string> } {
    const data = new Map<string, string>()
    return {
        data,
        getItem: async (k) => data.get(k) ?? null,
        setItem: async (k, v) => { data.set(k, v) },
    }
}

function clock (start = '2026-12-14T04:00:00Z') {
    let t = Date.parse(start)
    return { now: () => new Date(t), advance: (ms: number) => { t += ms } }
}

const act = (id: string, kind: QueuedAction['kind'] = 'verifyPass') => ({ clientRequestId: id, kind, data: { gateId: 'g1' }, label: id })

describe('SyncQueue', () => {
    it('replays actions in the order they were taken', async () => {
        const q = new SyncQueue(memoryStorage())
        await q.enqueue(act('a'))
        await q.enqueue(act('b', 'markExit'))
        await q.enqueue(act('c', 'logDelivery'))
        const seen: string[] = []
        const r = await q.flush(async (a) => { seen.push(a.clientRequestId) })
        expect(seen).toEqual(['a', 'b', 'c'])
        expect(r).toEqual({ sent: 3, failed: 0, remaining: 0, stoppedByNetwork: false, rateLimited: false })
    })

    it('ignores a second enqueue with the same clientRequestId and sends the id to the server', async () => {
        const q = new SyncQueue(memoryStorage())
        await q.enqueue(act('a'))
        await q.enqueue(act('a'))
        expect(q.pendingCount).toBe(1)
        const sent: QueuedAction[] = []
        await q.flush(async (a) => { sent.push(a) })
        expect(sent[0].data).toEqual({ gateId: 'g1', clientRequestId: 'a' })
    })

    it('stops at a network failure, keeps the head and backs off', async () => {
        const c = clock()
        const q = new SyncQueue(memoryStorage(), 'k', c.now)
        await q.enqueue(act('a'))
        await q.enqueue(act('b'))
        const exec = jest.fn().mockRejectedValueOnce(new RetryableError('offline'))
        const r1 = await q.flush(exec)
        expect(r1).toMatchObject({ sent: 0, remaining: 2, stoppedByNetwork: true, rateLimited: false })
        expect(exec).toHaveBeenCalledTimes(1)
        const head = q.snapshot()[0]
        expect(head).toMatchObject({ clientRequestId: 'a', attempts: 1, lastError: 'offline', status: 'pending' })

        // still within backoff: nothing is tried
        exec.mockResolvedValue(undefined)
        const r2 = await q.flush(exec)
        expect(r2.sent).toBe(0)
        expect(exec).toHaveBeenCalledTimes(1)

        c.advance(backoffMs(1) + 1)
        const r3 = await q.flush(exec)
        expect(r3).toMatchObject({ sent: 2, remaining: 0 })
        expect(exec.mock.calls.map(([a]) => a.clientRequestId)).toEqual(['a', 'a', 'b'])
    })

    it('force skips the backoff when the network comes back', async () => {
        const q = new SyncQueue(memoryStorage())
        await q.enqueue(act('a'))
        await q.flush(async () => { throw new TypeError('Network request failed') })
        const r = await q.flush(async () => undefined, { force: true })
        expect(r.sent).toBe(1)
    })

    it('moves a rejected action to failed and carries on with the rest', async () => {
        const q = new SyncQueue(memoryStorage())
        await q.enqueue(act('a'))
        await q.enqueue(act('b'))
        const r = await q.flush(async (a) => {
            if (a.clientRequestId === 'a') throw new Error('Pass already used')
        })
        expect(r).toEqual({ sent: 1, failed: 1, remaining: 0, stoppedByNetwork: false, rateLimited: false })
        expect(q.snapshot()).toEqual([expect.objectContaining({ clientRequestId: 'a', status: 'failed', lastError: 'Pass already used' })])
        await q.dismiss('a')
        expect(q.snapshot()).toEqual([])
    })

    it('survives an app restart', async () => {
        const storage = memoryStorage()
        const q1 = new SyncQueue(storage)
        await q1.enqueue(act('a'))
        await q1.enqueue(act('b'))
        const q2 = new SyncQueue(storage)
        expect((await q2.load()).map(a => a.clientRequestId)).toEqual(['a', 'b'])
    })

    it('runs one flush at a time', async () => {
        const q = new SyncQueue(memoryStorage())
        await q.enqueue(act('a'))
        let calls = 0
        const exec = async () => { calls++; await new Promise(r => setTimeout(r, 5)) }
        const [r1, r2] = await Promise.all([q.flush(exec), q.flush(exec)])
        expect(calls).toBe(1)
        expect(r1).toBe(r2)
    })

    it('notifies listeners with the queue', async () => {
        const q = new SyncQueue(memoryStorage())
        const counts: number[] = []
        q.subscribe(items => counts.push(items.length))
        await q.enqueue(act('a'))
        await q.flush(async () => undefined)
        expect(counts).toEqual([1, 0])
    })

    it('treats connection failures and 5xx as retryable, server rejections as final', () => {
        const net = Object.assign(new Error('Network request failed'), { name: 'NetworkError' })
        expect(isRetryable(net)).toBe(true)
        expect(isRetryable(Object.assign(new Error('HTTP 503'), { name: 'GraphQLError', status: 503 }))).toBe(true)
        expect(isRetryable(Object.assign(new Error('Pass already used'), { name: 'GraphQLError', status: 200 }))).toBe(false)
        expect(isRetryable(new Error('boom'))).toBe(false)
    })

    it('makes unique v4-shaped ids', () => {
        const ids = new Set(Array.from({ length: 500 }, () => newClientRequestId()))
        expect(ids.size).toBe(500)
        for (const id of ids) expect(id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/)
    })
})
