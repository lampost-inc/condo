/**
 * The live channel: one WebSocket per phone, fed from Redis pub/sub.
 *
 * Every Gate service process runs one hub. publishSiteEvent() writes an envelope
 * to `gate:site:<siteId>`; each hub that has a socket on that site receives it
 * and forwards it to the sockets allowed to see it (events.shouldDeliver).
 *
 * Protocol (contracts/events.md):
 *   client -> {"type":"auth","token":"<gate token>"}       must be the first message
 *   server -> {"type":"ready","role":"guard|host|site_admin"}
 *   server -> {"type":"<event>","at":"<iso>","data":{...}}
 *   client -> {"type":"ping"}  server -> {"type":"pong"}    optional app-level keepalive
 * Close codes: 4401 bad or missing token, 4408 no auth message in time.
 */
const { WebSocketServer } = require('ws')

const { shouldDeliver, siteChannel, toClientMessage } = require('./events')
const { verifyGateToken } = require('./token')

const CLOSE_UNAUTHORIZED = 4401
const CLOSE_AUTH_TIMEOUT = 4408
const MAX_MESSAGE_BYTES = 16 * 1024

const noopLogger = { info () {}, warn () {}, error () {} }

/**
 * @param {object} opts
 * @param {string} opts.secret             GATE_JWT_SECRET
 * @param {import('ioredis')} opts.subscriber  a Redis client used only for SUBSCRIBE
 * @param {object} [opts.logger]
 * @param {number} [opts.heartbeatMs]      ping interval; a socket that misses one pong is dropped
 * @param {number} [opts.authTimeoutMs]    time allowed for the auth message
 */
function createRealtimeHub ({ secret, subscriber, logger = noopLogger, heartbeatMs = 25000, authTimeoutMs = 10000 }) {
    if (!subscriber) throw new Error('createRealtimeHub: subscriber Redis client is required')
    const wss = new WebSocketServer({ noServer: true, maxPayload: MAX_MESSAGE_BYTES })
    const sessionsBySite = new Map()   // siteId -> Set<ws>
    let closed = false

    async function joinSite (ws) {
        const { siteId } = ws.session
        let set = sessionsBySite.get(siteId)
        if (!set) {
            set = new Set()
            sessionsBySite.set(siteId, set)
            await subscriber.subscribe(siteChannel(siteId))
        }
        set.add(ws)
    }

    async function leaveSite (ws) {
        if (!ws.session) return
        const { siteId } = ws.session
        const set = sessionsBySite.get(siteId)
        if (!set) return
        set.delete(ws)
        if (set.size === 0) {
            sessionsBySite.delete(siteId)
            if (!closed) {
                try {
                    await subscriber.unsubscribe(siteChannel(siteId))
                } catch (err) {
                    logger.warn({ msg: 'realtime unsubscribe failed', err, entityId: siteId, entity: 'Site' })
                }
            }
        }
    }

    function onRedisMessage (channel, raw) {
        let envelope
        try {
            envelope = JSON.parse(raw)
        } catch (err) {
            logger.warn({ msg: 'realtime got a malformed event', data: { channel } })
            return
        }
        const set = sessionsBySite.get(String(envelope.siteId))
        if (!set) return
        const message = toClientMessage(envelope)
        for (const ws of set) {
            if (ws.readyState === ws.OPEN && shouldDeliver(ws.session, envelope)) ws.send(message)
        }
    }
    subscriber.on('message', onRedisMessage)

    wss.on('connection', (ws) => {
        ws.isAlive = true
        ws.session = null
        ws.on('pong', () => { ws.isAlive = true })

        const authTimer = setTimeout(() => {
            if (!ws.session) ws.close(CLOSE_AUTH_TIMEOUT, 'auth timeout')
        }, authTimeoutMs)

        ws.on('message', async (raw) => {
            let msg
            try {
                msg = JSON.parse(String(raw))
            } catch (err) {
                if (!ws.session) ws.close(CLOSE_UNAUTHORIZED, 'auth required')
                return
            }
            if (!ws.session) {
                const session = msg && msg.type === 'auth' ? verifyGateToken(msg.token, secret) : null
                if (!session) {
                    clearTimeout(authTimer)
                    ws.close(CLOSE_UNAUTHORIZED, 'unauthorized')
                    return
                }
                clearTimeout(authTimer)
                ws.session = session
                try {
                    await joinSite(ws)
                } catch (err) {
                    logger.error({ msg: 'realtime subscribe failed', err, entityId: session.siteId, entity: 'Site' })
                    ws.close(1011, 'unavailable')
                    return
                }
                ws.send(JSON.stringify({ type: 'ready', role: session.role }))
                return
            }
            if (msg && msg.type === 'ping') ws.send(JSON.stringify({ type: 'pong', at: new Date().toISOString() }))
        })

        ws.on('close', () => {
            clearTimeout(authTimer)
            leaveSite(ws).catch(() => {})
        })
        ws.on('error', (err) => logger.warn({ msg: 'realtime socket error', err }))
    })

    const heartbeat = setInterval(() => {
        for (const ws of wss.clients) {
            if (!ws.isAlive) {
                ws.terminate()
                continue
            }
            ws.isAlive = false
            try {
                ws.ping()
            } catch (err) {
                ws.terminate()
            }
        }
    }, heartbeatMs)
    heartbeat.unref?.()

    /** Take over an HTTP upgrade request (from an http.Server 'upgrade' event or an Express route). */
    function handleUpgrade (req, socket, head) {
        wss.handleUpgrade(req, socket, head || Buffer.alloc(0), (ws) => wss.emit('connection', ws, req))
    }

    /** Listen for upgrades on `path` of an http(s).Server. Other paths are left alone. */
    function attach (httpServer, path = '/ws') {
        httpServer.on('upgrade', (req, socket, head) => {
            const url = (req.url || '').split('?')[0]
            if (url === path) handleUpgrade(req, socket, head)
        })
    }

    async function close () {
        closed = true
        clearInterval(heartbeat)
        subscriber.removeListener('message', onRedisMessage)
        for (const ws of wss.clients) ws.terminate()
        await new Promise((resolve) => wss.close(() => resolve()))
    }

    function stats () {
        let sockets = 0
        for (const set of sessionsBySite.values()) sockets += set.size
        return { sites: sessionsBySite.size, sockets, connections: wss.clients.size }
    }

    return { handleUpgrade, attach, close, stats }
}

module.exports = {
    createRealtimeHub,
    CLOSE_UNAUTHORIZED,
    CLOSE_AUTH_TIMEOUT,
}
