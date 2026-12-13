/**
 * @jest-environment node
 */
const crypto = require('crypto')

const express = require('express')
const IORedis = require('ioredis')
const { WebSocket } = require('ws')

const { createRealtimeHub } = require('./hub')
const { createUpgradeRouter } = require('./router')
const { signGateToken } = require('./token')

const REDIS_URL = process.env.REDIS_URL || 'redis://127.0.0.1:6379'
const SECRET = 'test-secret-at-least-16-chars'

describe('upgrade router (Keystone apps entry)', () => {
    let server, hub, subscriber

    beforeAll(async () => {
        subscriber = new IORedis(REDIS_URL)
        hub = createRealtimeHub({ secret: SECRET, subscriber })
        const app = express()
        app.use(createUpgradeRouter(() => hub, '/ws'))
        app.get('/ws', (req, res) => res.status(426).send('websocket only'))
        server = await new Promise(resolve => { const s = app.listen(0, '127.0.0.1', () => resolve(s)) })
    })

    afterAll(async () => {
        await hub.close()
        await new Promise(resolve => server.close(resolve))
        subscriber.disconnect()
    })

    it('takes over a websocket upgrade reaching Express', async () => {
        const ws = new WebSocket(`ws://127.0.0.1:${server.address().port}/ws`)
        await new Promise((resolve, reject) => { ws.once('open', resolve); ws.once('error', reject) })
        const ready = new Promise(resolve => ws.once('message', raw => resolve(JSON.parse(String(raw)))))
        ws.send(JSON.stringify({ type: 'auth', token: signGateToken({ sub: 'u', role: 'host', siteId: crypto.randomUUID() }, SECRET) }))
        expect(await ready).toEqual({ type: 'ready', role: 'host' })
        ws.terminate()
    })

    it('passes plain GET requests on', async () => {
        const res = await fetch(`http://127.0.0.1:${server.address().port}/ws`)
        expect(res.status).toBe(426)
    })
})
