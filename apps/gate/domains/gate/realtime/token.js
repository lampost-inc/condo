/**
 * Gate session tokens (JWT, HS256), shared by the GraphQL auth mutations (W1)
 * and the live WebSocket channel.
 *
 * Payload:
 *   sub              gate User id
 *   role             'host' | 'guard' | 'site_admin'
 *   siteId           the site this session belongs to
 *   hostLocationIds  host locations the user may see (hosts); [] for guards
 *   gateId           guard sessions only: the gate of the duty device
 */
const jwt = require('jsonwebtoken')

const ROLES = ['host', 'guard', 'site_admin']
const DEFAULT_TTL_SEC = 30 * 24 * 60 * 60

function assertSecret (secret) {
    if (!secret || typeof secret !== 'string' || secret.length < 16) {
        throw new Error('GATE_JWT_SECRET must be set to a string of at least 16 characters')
    }
}

function signGateToken (payload, secret, { expiresInSec = DEFAULT_TTL_SEC } = {}) {
    assertSecret(secret)
    const { sub, role, siteId, hostLocationIds = [], gateId } = payload || {}
    if (!sub) throw new Error('signGateToken: sub is required')
    if (!ROLES.includes(role)) throw new Error(`signGateToken: role must be one of ${ROLES.join(', ')}`)
    if (!siteId) throw new Error('signGateToken: siteId is required')
    const body = { sub, role, siteId, hostLocationIds }
    if (gateId) body.gateId = gateId
    return jwt.sign(body, secret, { algorithm: 'HS256', expiresIn: expiresInSec })
}

/**
 * @returns {{ sub: string, role: string, siteId: string, hostLocationIds: string[], gateId?: string } | null}
 *          null when the token is missing, malformed, expired or signed with another secret
 */
function verifyGateToken (token, secret) {
    assertSecret(secret)
    if (!token || typeof token !== 'string') return null
    try {
        const payload = jwt.verify(token, secret, { algorithms: ['HS256'] })
        if (!payload || !payload.sub || !ROLES.includes(payload.role) || !payload.siteId) return null
        return {
            sub: String(payload.sub),
            role: payload.role,
            siteId: String(payload.siteId),
            hostLocationIds: Array.isArray(payload.hostLocationIds) ? payload.hostLocationIds.map(String) : [],
            ...(payload.gateId ? { gateId: String(payload.gateId) } : {}),
        }
    } catch (err) {
        return null
    }
}

module.exports = {
    signGateToken,
    verifyGateToken,
    GATE_TOKEN_ROLES: ROLES,
}
