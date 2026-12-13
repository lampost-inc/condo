/**
 * @jest-environment node
 */
// Uses a real Redis (REDIS_URL or redis://127.0.0.1:6379) and real WebSocket clients.
const crypto = require('crypto')
const http = require('http')

const IORedis = require('ioredis')
const { WebSocket } = require('ws')

const { CLOSE_AUTH_TIMEOUT, CLOSE_UNAUTHORIZED, createRealtimeHub } = require('./hub')
const { createSiteEventPublisher } = require('./publisher')
const { signGateToken } = require('./token')

const REDIS_URL = process.env.REDIS_URL || 'redis://127.0.0.1:6379'
const SECRET = 'test-secret-at-least-16-chars'
const uuid = () => crypto.randomUUID()

function waitFor (predicate, timeoutMs = 3000) {
    return new Promise((resolve, reject) => {
        const started = Date.now()
        const tick = () => {
            if (predicate()) return resolve()
            if (Date.now() - started > timeoutMs) return reject(new Error('waitFor timed out'))
            setTimeout(tick, 20)
        }
        tick()
    })
}

describe('realtime hub', () => {
    let server, hub, subscriber, publisherClient, publish, url
    const clients = []

    beforeAll(async () => {
        subscriber = new IORedis(REDIS_URL)
        publisherClient = new IORedis(REDIS_URL)
        hub = createRealtimeHub({ secret: SECRET, subscriber, heartbeatMs: 60000, authTimeoutMs: 300 })
        publish = createSiteEventPublisher(publisherClient)
        server = http.createServer((req, res) => res.end('ok'))
        hub.attach(server, '/ws')
        await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
        url = `ws://127.0.0.1:${server.address().port}/ws`
    })

    afterEach(() => {
        while (clients.length) clients.pop().terminate()
    })

    afterAll(async () => {
        await hub.close()
        await new Promise(resolve => server.close(resolve))
        subscriber.disconnect()
        publisherClient.disconnect()
    })

    /** Opens a socket, authenticates, and collects every message after `ready`. */
    async function connect (payload) {
        const ws = new WebSocket(url)
        clients.push(ws)
        ws.received = []
        await new Promise((resolve, reject) => { ws.once('open', resolve); ws.once('error', reject) })
        const ready = new Promise((resolve, reject) => {
            ws.on('message', (raw) => {
                const msg = JSON.parse(String(raw))
                if (msg.type === 'ready') return resolve(msg)
                ws.received.push(msg)
            })
            ws.once('close', (code) => reject(new Error(`closed ${code}`)))
        })
        ws.send(JSON.stringify({ type: 'auth', token: signGateToken(payload, SECRET) }))
        ws.ready = await ready
        return ws
    }

    function closeCode (ws) {
        return new Promise(resolve => ws.once('close', (code) => resolve(code)))
    }

    it('closes with 4401 on a bad token', async () => {
        const ws = new WebSocket(url)
        clients.push(ws)
        await new Promise(resolve => ws.once('open', resolve))
        const closed = closeCode(ws)
        ws.send(JSON.stringify({ type: 'auth', token: 'not-a-token' }))
        expect(await closed).toBe(CLOSE_UNAUTHORIZED)
    })

    it('closes with 4401 on a token signed with another secret', async () => {
        const ws = new WebSocket(url)
        clients.push(ws)
        await new Promise(resolve => ws.once('open', resolve))
        const closed = closeCode(ws)
        const token = signGateToken({ sub: uuid(), role: 'guard', siteId: uuid() }, 'another-secret-of-16-chars')
        ws.send(JSON.stringify({ type: 'auth', token }))
        expect(await closed).toBe(CLOSE_UNAUTHORIZED)
    })

    it('closes with 4408 when no auth message arrives in time', async () => {
        const ws = new WebSocket(url)
        clients.push(ws)
        const closed = closeCode(ws)
        expect(await closed).toBe(CLOSE_AUTH_TIMEOUT)
    })

    it('answers ready with the role, then ping with pong', async () => {
        const ws = await connect({ sub: uuid(), role: 'guard', siteId: uuid(), gateId: uuid() })
        expect(ws.ready).toEqual({ type: 'ready', role: 'guard' })
        ws.send(JSON.stringify({ type: 'ping' }))
        await waitFor(() => ws.received.some(m => m.type === 'pong'))
    })

    it('delivers by site, host location and audience', async () => {
        const siteId = uuid()
        const otherSiteId = uuid()
        const flatA = uuid()
        const flatB = uuid()
        const guard = await connect({ sub: uuid(), role: 'guard', siteId, gateId: uuid() })
        const hostA = await connect({ sub: uuid(), role: 'host', siteId, hostLocationIds: [flatA] })
        const hostB = await connect({ sub: uuid(), role: 'host', siteId, hostLocationIds: [flatB] })
        const otherGuard = await connect({ sub: uuid(), role: 'guard', siteId: otherSiteId })

        // visit.created goes to hosts only
        await publish(siteId, { type: 'visit.created', data: { id: 'v1' }, hostLocationIds: [flatA] })
        // visit.updated goes to staff and the location's hosts
        await publish(siteId, { type: 'visit.updated', data: { id: 'v1', status: 'approved' }, hostLocationIds: [flatA] })

        await waitFor(() => hostA.received.length === 2 && guard.received.length === 1)
        await new Promise(resolve => setTimeout(resolve, 150))

        expect(hostA.received.map(m => m.type)).toEqual(['visit.created', 'visit.updated'])
        expect(guard.received.map(m => m.type)).toEqual(['visit.updated'])
        expect(hostB.received).toEqual([])
        expect(otherGuard.received).toEqual([])

        const msg = hostA.received[1]
        expect(msg).toEqual({ type: 'visit.updated', at: expect.any(String), data: { id: 'v1', status: 'approved' } })
        expect(msg).not.toHaveProperty('hostLocationIds')
    })

    it('unsubscribes from a site when its last socket leaves', async () => {
        const siteId = uuid()
        // sockets from earlier tests close asynchronously
        await waitFor(() => hub.stats().sites === 0)
        const ws = await connect({ sub: uuid(), role: 'guard', siteId })
        expect(hub.stats()).toEqual({ sites: 1, sockets: 1, connections: 1 })
        ws.close()
        await waitFor(() => hub.stats().sites === 0)
        const channels = await publisherClient.pubsub('CHANNELS', `gate:site:${siteId}`)
        expect(channels).toEqual([])
    })
})
