/**
 * @jest-environment node
 */
// FCM and APNs request building against fake local servers (HTTP/1.1 and cleartext HTTP/2).
const crypto = require('crypto')
const http = require('http')
const http2 = require('http2')

const { createApnsSender } = require('./apns')
const { createFcmSender } = require('./fcm')
const { buildApnsPayload, buildFcmMessage } = require('./messages')
const { createPushService } = require('./service')

const decode = (part) => JSON.parse(Buffer.from(part, 'base64url').toString())

function verifyJwt (jwt, publicKey, alg) {
    const [h, c, s] = jwt.split('.')
    const ok = alg === 'RS256'
        ? crypto.verify('RSA-SHA256', Buffer.from(`${h}.${c}`), publicKey, Buffer.from(s, 'base64url'))
        : crypto.verify('sha256', Buffer.from(`${h}.${c}`), { key: publicKey, dsaEncoding: 'ieee-p1363' }, Buffer.from(s, 'base64url'))
    return { ok, header: decode(h), claims: decode(c) }
}

describe('message shapes', () => {
    it('sends approvals as high-priority data-only FCM messages', () => {
        const msg = buildFcmMessage('tok', { kind: 'visit_approval', title: 'Visitor at gate', body: 'Ravi for A-101', data: { visitId: 'v1', level: 2 } })
        expect(msg).toEqual({
            token: 'tok',
            data: { visitId: 'v1', level: '2', kind: 'visit_approval', title: 'Visitor at gate', body: 'Ravi for A-101', channelId: 'gate_approvals' },
            android: { priority: 'HIGH', ttl: '120s' },
        })
    })

    it('sends other kinds as normal notifications on the general channel', () => {
        const msg = buildFcmMessage('tok', { kind: 'delivery_received', title: 'Parcel', body: 'At the gate' })
        expect(msg.notification).toEqual({ title: 'Parcel', body: 'At the gate' })
        expect(msg.android).toEqual({ priority: 'NORMAL', notification: { channel_id: 'gate_general' } })
    })

    it('marks iOS approvals time-sensitive with the approval category', () => {
        expect(buildApnsPayload({ kind: 'visit_approval', title: 't', body: 'b', data: { visitId: 'v1' } })).toEqual({
            aps: { 'alert': { title: 't', body: 'b' }, 'sound': 'default', 'interruption-level': 'time-sensitive', 'thread-id': 'visit_approval', 'category': 'VISIT_APPROVAL' },
            kind: 'visit_approval',
            visitId: 'v1',
        })
        expect(buildApnsPayload({ kind: 'visitor_arrived', title: 't', body: 'b' }).aps['interruption-level']).toBe('active')
    })

    it('refuses unknown kinds', () => {
        expect(() => buildFcmMessage('tok', { kind: 'nope', title: 't', body: 'b' })).toThrow(/Unknown push kind/)
    })
})

describe('FCM HTTP v1 sender', () => {
    let server, base, requests, replyFor
    const { privateKey, publicKey } = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 })
    const pem = privateKey.export({ type: 'pkcs8', format: 'pem' })

    beforeAll(async () => {
        server = http.createServer((req, res) => {
            let body = ''
            req.on('data', (c) => { body += c })
            req.on('end', () => {
                requests.push({ url: req.url, headers: req.headers, body })
                const [status, json] = replyFor(req.url, body)
                res.writeHead(status, { 'content-type': 'application/json' })
                res.end(JSON.stringify(json))
            })
        })
        await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
        base = `http://127.0.0.1:${server.address().port}`
    })
    beforeEach(() => { requests = [] })
    afterAll(() => new Promise(resolve => server.close(resolve)))

    function sender () {
        return createFcmSender({
            serviceAccount: JSON.stringify({ project_id: 'gate-test', client_email: 'svc@gate-test.iam', private_key: pem, token_uri: `${base}/token` }),
            apiBase: base,
        })
    }

    it('exchanges a signed service-account JWT once, then sends with the access token', async () => {
        replyFor = (url) => url === '/token' ? [200, { access_token: 'at-1', expires_in: 3600 }] : [200, { name: 'projects/gate-test/messages/1' }]
        const fcm = sender()
        const message = buildFcmMessage('device-1', { kind: 'visit_approval', title: 't', body: 'b', data: { visitId: 'v1' } })
        expect(await fcm.send(message)).toEqual({ ok: true, invalidToken: false, status: 200 })
        expect(await fcm.send(message)).toMatchObject({ ok: true })

        expect(requests.map(r => r.url)).toEqual(['/token', '/v1/projects/gate-test/messages:send', '/v1/projects/gate-test/messages:send'])
        const form = new URLSearchParams(requests[0].body)
        expect(form.get('grant_type')).toBe('urn:ietf:params:oauth:grant-type:jwt-bearer')
        const jwt = verifyJwt(form.get('assertion'), publicKey, 'RS256')
        expect(jwt.ok).toBe(true)
        expect(jwt.claims).toMatchObject({ iss: 'svc@gate-test.iam', scope: 'https://www.googleapis.com/auth/firebase.messaging', aud: `${base}/token` })
        expect(requests[1].headers.authorization).toBe('Bearer at-1')
        expect(JSON.parse(requests[1].body)).toEqual({ message })
    })

    it('flags unregistered tokens as invalid', async () => {
        replyFor = (url) => url === '/token'
            ? [200, { access_token: 'at-2', expires_in: 3600 }]
            : [404, { error: { code: 404, status: 'NOT_FOUND', message: 'Requested entity was not found.', details: [{ errorCode: 'UNREGISTERED' }] } }]
        const result = await sender().send(buildFcmMessage('dead', { kind: 'visitor_arrived', title: 't', body: 'b' }))
        expect(result).toEqual({ ok: false, invalidToken: true, status: 404, error: 'UNREGISTERED' })
    })

    it('does not flag server errors as invalid tokens', async () => {
        replyFor = (url) => url === '/token' ? [200, { access_token: 'at-3', expires_in: 3600 }] : [503, { error: { status: 'UNAVAILABLE', message: 'try later' } }]
        const result = await sender().send(buildFcmMessage('tok', { kind: 'visitor_arrived', title: 't', body: 'b' }))
        expect(result).toMatchObject({ ok: false, invalidToken: false, status: 503 })
    })
})

describe('APNs HTTP/2 sender', () => {
    let server, origin, requests, reply
    const { privateKey, publicKey } = crypto.generateKeyPairSync('ec', { namedCurve: 'P-256' })
    const p8 = privateKey.export({ type: 'pkcs8', format: 'pem' })

    beforeAll(async () => {
        server = http2.createServer()
        server.on('stream', (stream, headers) => {
            let body = ''
            stream.on('data', (c) => { body += c })
            stream.on('end', () => {
                requests.push({ headers, body })
                const [status, json] = reply(headers)
                stream.respond({ ':status': status })
                stream.end(json ? JSON.stringify(json) : '')
            })
        })
        await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
        origin = `http://127.0.0.1:${server.address().port}`
    })
    beforeEach(() => { requests = [] })
    afterAll(() => new Promise(resolve => server.close(resolve)))

    function sender () {
        return createApnsSender({ keyP8: p8, keyId: 'KEY123', teamId: 'TEAM456', bundleIds: { resident: 'app.society.resident', guard: 'app.society.guard' }, origin })
    }

    it('sends a time-sensitive approval with ES256 provider token and topic', async () => {
        reply = () => [200]
        const apns = sender()
        const payload = buildApnsPayload({ kind: 'visit_approval', title: 'Visitor', body: 'Ravi', data: { visitId: 'v9' } })
        const result = await apns.send('abc123', 'resident', payload, { urgent: true, collapseId: 'visit-v9' })
        apns.close()

        expect(result).toEqual({ ok: true, invalidToken: false, status: 200 })
        const [req] = requests
        expect(req.headers[':path']).toBe('/3/device/abc123')
        expect(req.headers['apns-topic']).toBe('app.society.resident')
        expect(req.headers['apns-push-type']).toBe('alert')
        expect(req.headers['apns-priority']).toBe('10')
        expect(req.headers['apns-collapse-id']).toBe('visit-v9')
        expect(JSON.parse(req.body)).toEqual(payload)
        const jwt = verifyJwt(req.headers.authorization.replace('bearer ', ''), publicKey, 'ES256')
        expect(jwt.ok).toBe(true)
        expect(jwt.header).toEqual({ alg: 'ES256', kid: 'KEY123' })
        expect(jwt.claims.iss).toBe('TEAM456')
    })

    it('reuses the provider token and flags dead tokens', async () => {
        reply = (headers) => headers[':path'].endsWith('/gone') ? [410, { reason: 'Unregistered' }] : [400, { reason: 'BadDeviceToken' }]
        const apns = sender()
        const payload = buildApnsPayload({ kind: 'visitor_arrived', title: 't', body: 'b' })
        expect(await apns.send('gone', 'resident', payload)).toEqual({ ok: false, invalidToken: true, status: 410, error: 'Unregistered' })
        expect(await apns.send('bad', 'resident', payload)).toEqual({ ok: false, invalidToken: true, status: 400, error: 'BadDeviceToken' })
        apns.close()
        expect(requests[0].headers.authorization).toBe(requests[1].headers.authorization)
        expect(requests[0].headers['apns-priority']).toBe('5')
    })

    it('does not send for an app with no bundle id', async () => {
        const apns = createApnsSender({ keyP8: p8, keyId: 'K', teamId: 'T', bundleIds: { resident: 'x' }, origin })
        expect(await apns.send('tok', 'guard', {})).toMatchObject({ ok: false, invalidToken: false })
        expect(requests).toEqual([])
    })
})

describe('push service', () => {
    const devices = [
        { userId: 'u1', token: 'a1', platform: 'android', app: 'resident' },
        { userId: 'u1', token: 'i1', platform: 'ios', app: 'resident' },
        { userId: 'u2', token: 'a2', platform: 'android', app: 'resident' },
        { userId: 'u2', token: 'a2', platform: 'android', app: 'resident' },   // duplicate row
        { userId: 'u3', token: 'g1', platform: 'android', app: 'guard' },     // guard phone: not for resident pushes
    ]
    const resolveDevices = jest.fn(async (ids) => devices.filter(d => ids.includes(d.userId)))

    it('sends to each resident device once and reports dead tokens', async () => {
        const fcm = { send: jest.fn(async (msg) => msg.token === 'a2' ? { ok: false, invalidToken: true, status: 404 } : { ok: true }) }
        const apns = { send: jest.fn(async () => ({ ok: true })) }
        const onInvalidTokens = jest.fn(async () => {})
        const { sendPush } = createPushService({ resolveDevices, senders: { fcm, apns }, onInvalidTokens })

        const result = await sendPush({ userIds: ['u1', 'u2', 'u3', 'u1'], kind: 'visit_approval', title: 't', body: 'b', data: { visitId: 'v1' } })

        expect(result).toEqual({ sent: 2, skipped: 0, failed: 1, invalidTokens: ['a2'] })
        expect(resolveDevices).toHaveBeenLastCalledWith(['u1', 'u2', 'u3'])
        expect(fcm.send).toHaveBeenCalledTimes(2)
        expect(apns.send).toHaveBeenCalledWith('i1', 'resident', expect.objectContaining({ kind: 'visit_approval' }), { urgent: true, collapseId: 'visit-v1' })
        expect(onInvalidTokens).toHaveBeenCalledWith(['a2'])
    })

    it('counts devices as skipped when no keys are configured', async () => {
        const { sendPush } = createPushService({ resolveDevices, senders: {} })
        expect(await sendPush({ userIds: ['u1', 'u2'], kind: 'visitor_arrived', title: 't', body: 'b' }))
            .toEqual({ sent: 0, skipped: 3, failed: 0, invalidTokens: [] })
    })

    it('does nothing for no users', async () => {
        resolveDevices.mockClear()
        const { sendPush } = createPushService({ resolveDevices, senders: {} })
        expect(await sendPush({ userIds: [], kind: 'visitor_arrived', title: 't', body: 'b' })).toEqual({ sent: 0, skipped: 0, failed: 0, invalidTokens: [] })
        expect(resolveDevices).not.toHaveBeenCalled()
    })

    it('treats a throwing sender as a failure, not a crash', async () => {
        const fcm = { send: jest.fn(async () => { throw new Error('socket hang up') }) }
        const { sendPush } = createPushService({ resolveDevices, senders: { fcm } })
        expect(await sendPush({ userIds: ['u2'], kind: 'visitor_arrived', title: 't', body: 'b' })).toEqual({ sent: 0, skipped: 0, failed: 1, invalidTokens: [] })
    })
})
