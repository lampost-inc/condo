import { applyVisitEvent } from '../../resident/usePendingVisits'
import { LiveClient } from '../live'

import type { Visit } from '../types'

class FakeSocket {
    static last: FakeSocket | null = null
    sent: string[] = []
    onopen: (() => void) | null = null
    onmessage: ((m: { data: string }) => void) | null = null
    onclose: ((e: { code?: number }) => void) | null = null
    onerror: (() => void) | null = null
    constructor (readonly url: string) { FakeSocket.last = this }
    send (s: string) { this.sent.push(s) }
    close () { this.onclose?.({ code: 1000 }) }
    // helpers
    open () { this.onopen?.() }
    message (obj: unknown) { this.onmessage?.({ data: JSON.stringify(obj) }) }
    drop (code = 1006) { this.onclose?.({ code }) }
}

const visit = (over: Partial<Visit> = {}): Visit => ({
    id: 'v1', visitorName: 'Courier', purpose: 'delivery', status: 'pending', escalationLevel: 1,
    gate: { id: 'gate-main', name: 'Main gate' }, hostLocation: { id: 'hl-A-101', name: 'A-101' },
    createdAt: '2026-12-14T10:00:00+05:30', updatedAt: '2026-12-14T10:00:00+05:30', ...over,
})

describe('LiveClient', () => {
    beforeEach(() => { jest.useFakeTimers(); FakeSocket.last = null })
    afterEach(() => { jest.useRealTimers() })

    const make = (onUnauthenticated = jest.fn()) => new LiveClient({
        url: 'ws://gate/ws', getToken: () => 'tok', onUnauthenticated,
        WebSocketImpl: FakeSocket as unknown as typeof WebSocket, minBackoffMs: 100, maxBackoffMs: 1000,
    })

    it('authenticates on open, becomes ready and delivers events by type', () => {
        const c = make()
        const statuses: string[] = []
        c.onStatus(s => statuses.push(s))
        const updated = jest.fn()
        const all = jest.fn()
        c.on('visit.updated', updated)
        c.on('*', all)
        c.start()
        const ws = FakeSocket.last!
        ws.open()
        expect(JSON.parse(ws.sent[0])).toEqual({ type: 'auth', token: 'tok' })
        ws.message({ type: 'ready', role: 'host' })
        expect(c.status).toBe('ready')
        ws.message({ type: 'visit.updated', at: 'now', data: visit({ status: 'approved' }) })
        ws.message({ type: 'entry.created', at: 'now', data: { id: 'e1' } })
        ws.message('not json')
        expect(updated).toHaveBeenCalledTimes(1)
        expect(updated.mock.calls[0][0].data.status).toBe('approved')
        expect(all).toHaveBeenCalledTimes(2)
        expect(statuses).toEqual(['connecting', 'ready'])
    })

    it('reconnects with back-off after a dropped connection', () => {
        const c = make()
        c.start()
        const first = FakeSocket.last!
        first.open(); first.message({ type: 'ready' })
        first.drop()
        expect(c.status).toBe('offline')
        jest.advanceTimersByTime(2000)
        expect(FakeSocket.last).not.toBe(first)
        FakeSocket.last!.open()
        expect(JSON.parse(FakeSocket.last!.sent[0]).type).toBe('auth')
    })

    it('stops and signs out when the server rejects the token (4401)', () => {
        const onUnauth = jest.fn()
        const c = make(onUnauth)
        c.start()
        const ws = FakeSocket.last!
        ws.open()
        ws.drop(4401)
        jest.advanceTimersByTime(60000)
        expect(onUnauth).toHaveBeenCalled()
        expect(FakeSocket.last).toBe(ws)
    })

    it('stop() closes without reconnecting', () => {
        const c = make()
        c.start()
        const ws = FakeSocket.last!
        c.stop()
        jest.advanceTimersByTime(60000)
        expect(FakeSocket.last).toBe(ws)
        expect(c.status).toBe('idle')
    })
})

describe('pending visits from live events', () => {
    it('adds new pending visits for this flat, drops decided ones, ignores other flats', () => {
        let list: Visit[] = []
        list = applyVisitEvent(list, visit(), 'hl-A-101')
        expect(list.map(v => v.id)).toEqual(['v1'])
        list = applyVisitEvent(list, visit({ id: 'v2', hostLocation: { id: 'hl-B-102', name: 'B-102' } }), 'hl-A-101')
        expect(list.map(v => v.id)).toEqual(['v1'])
        list = applyVisitEvent(list, visit({ id: 'v3' }), 'hl-A-101')
        expect(list.map(v => v.id)).toEqual(['v3', 'v1'])
        list = applyVisitEvent(list, visit({ status: 'approved' }), 'hl-A-101')
        expect(list.map(v => v.id)).toEqual(['v3'])
    })
})
