/**
 * Firebase Cloud Messaging HTTP v1 sender, over fetch + node:crypto (no firebase-admin).
 * Auth: a service-account JWT exchanged for an OAuth access token at the account's token_uri.
 */
const crypto = require('crypto')

const SCOPE = 'https://www.googleapis.com/auth/firebase.messaging'
const DEFAULT_API = 'https://fcm.googleapis.com'

const b64url = (input) => Buffer.from(input).toString('base64url')

function parseServiceAccount (value) {
    const account = typeof value === 'string' ? JSON.parse(value) : value
    for (const key of ['project_id', 'client_email', 'private_key']) {
        if (!account || !account[key]) throw new Error(`FCM service account is missing ${key}`)
    }
    return {
        ...account,
        private_key: account.private_key.replace(/\\n/g, '\n'),
        token_uri: account.token_uri || 'https://oauth2.googleapis.com/token',
    }
}

/**
 * @param {object} opts
 * @param {object|string} opts.serviceAccount  the JSON key file (object or string)
 * @param {string} [opts.apiBase]              override for tests
 * @param {Function} [opts.fetchImpl]
 * @param {() => number} [opts.now]            ms clock
 */
function createFcmSender ({ serviceAccount, apiBase = DEFAULT_API, fetchImpl = fetch, now = Date.now }) {
    const account = parseServiceAccount(serviceAccount)
    let cached = null   // { token, expiresAt }

    function assertion () {
        const iat = Math.floor(now() / 1000)
        const header = b64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }))
        const claims = b64url(JSON.stringify({ iss: account.client_email, scope: SCOPE, aud: account.token_uri, iat, exp: iat + 3600 }))
        const signature = crypto.sign('RSA-SHA256', Buffer.from(`${header}.${claims}`), account.private_key).toString('base64url')
        return `${header}.${claims}.${signature}`
    }

    async function accessToken () {
        if (cached && cached.expiresAt - 60000 > now()) return cached.token
        const res = await fetchImpl(account.token_uri, {
            method: 'POST',
            headers: { 'content-type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: assertion() }).toString(),
        })
        if (!res.ok) throw new Error(`FCM token exchange failed with ${res.status}`)
        const json = await res.json()
        cached = { token: json.access_token, expiresAt: now() + (Number(json.expires_in) || 3600) * 1000 }
        return cached.token
    }

    /**
     * @param {object} message  output of messages.buildFcmMessage
     * @returns {Promise<{ ok: boolean, invalidToken: boolean, status: number, error?: string }>}
     */
    async function send (message) {
        const res = await fetchImpl(`${apiBase}/v1/projects/${account.project_id}/messages:send`, {
            method: 'POST',
            headers: { 'authorization': `Bearer ${await accessToken()}`, 'content-type': 'application/json' },
            body: JSON.stringify({ message }),
        })
        if (res.ok) return { ok: true, invalidToken: false, status: res.status }
        let error = {}
        try {
            error = (await res.json()).error || {}
        } catch (err) {
            // non-JSON error body
        }
        const codes = (error.details || []).map(d => d.errorCode).filter(Boolean)
        const invalidToken = res.status === 404
            || codes.includes('UNREGISTERED')
            || (res.status === 400 && /registration token/i.test(error.message || ''))
        return { ok: false, invalidToken, status: res.status, error: codes[0] || error.status || error.message }
    }

    return { send, platform: 'android' }
}

module.exports = { createFcmSender, parseServiceAccount }
