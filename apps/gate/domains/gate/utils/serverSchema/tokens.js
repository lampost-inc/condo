/**
 * One token for both channels.
 *
 * The auth mutations return a gate JWT in W2's format (realtime/token.js:
 * { sub, role, siteId, hostLocationIds, gateId? }, HS256 with GATE_JWT_SECRET), so the
 * WebSocket accepts it as is. It also carries `kst`, the Keystone session token, so the
 * GraphQL API accepts the same `Authorization: Bearer <jwt>`: gateTokenBridge() swaps the
 * JWT for the session token before Keystone's session middleware reads the header.
 */
const jwt = require('jsonwebtoken')

const conf = require('@open-condo/config')

const DEFAULT_TTL_SEC = 30 * 24 * 60 * 60

function secret () {
    const value = conf.GATE_JWT_SECRET
    if (!value || String(value).length < 16) throw new Error('GATE_JWT_SECRET must be set to a string of at least 16 characters')
    return value
}

function issueGateToken ({ sub, role, siteId, hostLocationIds = [], gateId, sessionToken }, { expiresInSec = DEFAULT_TTL_SEC } = {}) {
    if (!sub || !role || !siteId || !sessionToken) throw new Error('issueGateToken: sub, role, siteId and sessionToken are required')
    const body = { sub, role, siteId, hostLocationIds, kst: sessionToken }
    if (gateId) body.gateId = gateId
    return jwt.sign(body, secret(), { algorithm: 'HS256', expiresIn: expiresInSec })
}

/** Express middleware: `Bearer <gate jwt>` -> `Bearer <keystone session token>`. Other tokens pass through. */
function gateTokenBridge () {
    return function gateTokenBridgeMiddleware (req, res, next) {
        const header = req.headers && req.headers.authorization
        if (!header || !header.startsWith('Bearer ')) return next()
        const token = header.slice('Bearer '.length).trim()
        if (token.split('.').length !== 3) return next() // session tokens have one dot
        try {
            const payload = jwt.verify(token, secret(), { algorithms: ['HS256'] })
            if (payload && typeof payload.kst === 'string') req.headers.authorization = `Bearer ${payload.kst}`
        } catch (err) {
            // invalid or expired: leave the header, Keystone treats the request as anonymous
        }
        return next()
    }
}

module.exports = { issueGateToken, gateTokenBridge }
