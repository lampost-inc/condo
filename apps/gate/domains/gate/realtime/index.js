/**
 * Live channel wiring for the Gate service process. See README.md in this folder.
 *
 *   publishSiteEvent(siteId, { type, data, hostLocationIds, audience? })  -> Promise<void>
 *   new RealtimeMiddleware()   add to `apps` in apps/gate/index.js (serves GET /ws upgrades)
 *   attachRealtime(httpServer) alternative: listen on an http.Server's 'upgrade' event
 *   signGateToken / verifyGateToken
 */
const conf = require('@open-condo/config')
const { getKVClient } = require('@open-condo/keystone/kv')
const { getLogger } = require('@open-condo/keystone/logging')

const { createRealtimeHub } = require('./hub')
const { createSiteEventPublisher } = require('./publisher')
const { createUpgradeRouter } = require('./router')
const { signGateToken, verifyGateToken } = require('./token')

const WS_PATH = '/ws'
const KV_NAME = 'gate_realtime'

const logger = getLogger('gate-realtime')

let hub = null
let publish = null

function getHub () {
    if (!hub) {
        // Channels are shared by every Gate process, so no per-app key prefix
        const subscriber = getKVClient(KV_NAME, 'subscriber', { kvOptions: {}, ignorePrefix: true })
        hub = createRealtimeHub({ secret: conf.GATE_JWT_SECRET, subscriber, logger })
    }
    return hub
}

async function publishSiteEvent (siteId, event) {
    if (!publish) {
        const client = getKVClient(KV_NAME, 'publisher', { kvOptions: {}, ignorePrefix: true })
        publish = createSiteEventPublisher(client)
    }
    try {
        await publish(siteId, event)
    } catch (err) {
        // A live update must never fail the mutation that caused it: phones also poll
        logger.error({ msg: 'publishSiteEvent failed', err, entityId: siteId, entity: 'Site', data: { type: event && event.type } })
    }
}

function attachRealtime (httpServer, path = WS_PATH) {
    getHub().attach(httpServer, path)
}

/**
 * Keystone `apps` entry. Node hands an upgrade request to Express when nothing listens
 * for 'upgrade' on the server, so GET /ws with `Upgrade: websocket` arrives here and is
 * taken over. Put it before the Next app in `apps`.
 */
class RealtimeMiddleware {
    constructor ({ path = WS_PATH } = {}) {
        this.path = path
    }

    prepareMiddleware () {
        return createUpgradeRouter(getHub, this.path)
    }
}

module.exports = {
    publishSiteEvent,
    attachRealtime,
    RealtimeMiddleware,
    signGateToken,
    verifyGateToken,
    WS_PATH,
}
