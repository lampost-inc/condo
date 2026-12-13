/**
 * Apple Push Notification service sender over HTTP/2 (node:http2), token-based auth (.p8 key).
 */
const crypto = require('crypto')
const http2 = require('http2')

const PRODUCTION_ORIGIN = 'https://api.push.apple.com'
const SANDBOX_ORIGIN = 'https://api.sandbox.push.apple.com'
const INVALID_REASONS = ['BadDeviceToken', 'Unregistered', 'DeviceTokenNotForTopic']

const b64url = (input) => Buffer.from(input).toString('base64url')

/**
 * @param {object} opts
 * @param {string} opts.keyP8        contents of the AuthKey_XXXX.p8 file
 * @param {string} opts.keyId
 * @param {string} opts.teamId
 * @param {{ resident?: string, guard?: string }} opts.bundleIds  apns-topic per app
 * @param {boolean} [opts.production]
 * @param {string} [opts.origin]     override for tests
 * @param {() => number} [opts.now]
 */
function createApnsSender ({ keyP8, keyId, teamId, bundleIds, production = true, origin, now = Date.now }) {
    if (!keyP8 || !keyId || !teamId) throw new Error('APNs needs APNS_KEY_P8, APNS_KEY_ID and APNS_TEAM_ID')
    if (!bundleIds || !Object.keys(bundleIds).length) throw new Error('APNs needs APNS_BUNDLE_IDS')
    const key = keyP8.replace(/\\n/g, '\n')
    const target = origin || (production ? PRODUCTION_ORIGIN : SANDBOX_ORIGIN)
    let session = null
    let cached = null   // { token, issuedAt }

    // Apple accepts a provider token for up to an hour and asks for it to be reused
    function providerToken () {
        if (cached && now() - cached.issuedAt < 50 * 60 * 1000) return cached.token
        const iat = Math.floor(now() / 1000)
        const header = b64url(JSON.stringify({ alg: 'ES256', kid: keyId }))
        const claims = b64url(JSON.stringify({ iss: teamId, iat }))
        const signature = crypto.sign('sha256', Buffer.from(`${header}.${claims}`), { key, dsaEncoding: 'ieee-p1363' }).toString('base64url')
        cached = { token: `${header}.${claims}.${signature}`, issuedAt: now() }
        return cached.token
    }

    function getSession () {
        if (!session || session.closed || session.destroyed) {
            session = http2.connect(target)
            session.on('error', () => { session = null })
            session.on('goaway', () => { session = null })
            session.unref()
        }
        return session
    }

    /**
     * @param {string} deviceToken
     * @param {'resident'|'guard'} app
     * @param {object} payload   output of messages.buildApnsPayload
     * @param {{ urgent?: boolean, collapseId?: string }} [opts]
     */
    function send (deviceToken, app, payload, { urgent = false, collapseId } = {}) {
        const topic = bundleIds[app]
        if (!topic) return Promise.resolve({ ok: false, invalidToken: false, status: 0, error: `no bundle id for ${app}` })
        return new Promise((resolve) => {
            const headers = {
                ':method': 'POST',
                ':path': `/3/device/${deviceToken}`,
                'authorization': `bearer ${providerToken()}`,
                'apns-topic': topic,
                'apns-push-type': 'alert',
                'apns-priority': urgent ? '10' : '5',
                'apns-expiration': String(Math.floor(now() / 1000) + (urgent ? 120 : 3600)),
            }
            if (collapseId) headers['apns-collapse-id'] = collapseId
            let req
            try {
                req = getSession().request(headers)
            } catch (err) {
                session = null
                return resolve({ ok: false, invalidToken: false, status: 0, error: err.message })
            }
            let status = 0
            let body = ''
            req.setEncoding('utf8')
            req.on('response', (h) => { status = h[':status'] })
            req.on('data', (chunk) => { body += chunk })
            req.on('error', (err) => resolve({ ok: false, invalidToken: false, status, error: err.message }))
            req.on('end', () => {
                if (status === 200) return resolve({ ok: true, invalidToken: false, status })
                let reason
                try {
                    reason = JSON.parse(body).reason
                } catch (err) {
                    reason = body
                }
                resolve({ ok: false, invalidToken: status === 410 || INVALID_REASONS.includes(reason), status, error: reason })
            })
            req.end(JSON.stringify(payload))
        })
    }

    function close () {
        if (session) session.close()
        session = null
    }

    return { send, close, platform: 'ios' }
}

module.exports = { createApnsSender }
