import { CondoGraphQLError, CondoNetworkError, createTransport } from './core'

const FP = 'test-device-01'

function respond (body: unknown, status = 200) {
    return new Response(typeof body === 'string' ? body : JSON.stringify(body), { status })
}

describe('createTransport', () => {
    it('rejects a fingerprint Condo would refuse', () => {
        expect(() => createTransport({ url: 'x', fingerprint: 'abc', fetch: jest.fn() })).toThrow(/fingerprint/)
        expect(() => createTransport({ url: 'x', fingerprint: 'has space', fetch: jest.fn() })).toThrow(/fingerprint/)
    })

    it('sends JSON with the bearer token from getToken', async () => {
        const fetchFn = jest.fn().mockResolvedValue(respond({ data: { ok: 1 } }))
        const t = createTransport({ url: 'https://c/admin/api', fingerprint: FP, fetch: fetchFn, getToken: () => 'tok' })
        const data = await t.request('query { ok }', { a: 1 })
        expect(data).toEqual({ ok: 1 })
        const [url, init] = fetchFn.mock.calls[0]
        expect(url).toBe('https://c/admin/api')
        expect(init.headers.Authorization).toBe('Bearer tok')
        expect(init.headers['Content-Type']).toBe('application/json')
        expect(JSON.parse(init.body)).toEqual({ query: 'query { ok }', variables: { a: 1 } })
        expect(t.sender).toEqual({ dv: 1, fingerprint: FP })
    })

    it('token: null sends no Authorization header', async () => {
        const fetchFn = jest.fn().mockResolvedValue(respond({ data: {} }))
        const t = createTransport({ url: 'u', fingerprint: FP, fetch: fetchFn, getToken: () => 'tok' })
        await t.request('query { a }', {}, { token: null })
        expect(fetchFn.mock.calls[0][1].headers.Authorization).toBeUndefined()
    })

    it('maps Condo errors (extensions) to CondoGraphQLError', async () => {
        const fetchFn = jest.fn().mockResolvedValue(respond({
            data: null,
            errors: [{ message: 'Wrong code', path: ['result'], extensions: { code: 'BAD_USER_INPUT', type: 'SMS_CODE_MISMATCH', messageForUser: 'Incorrect SMS code' } }],
        }))
        const t = createTransport({ url: 'u', fingerprint: FP, fetch: fetchFn })
        const err = await t.request('mutation { x }').catch(e => e) as CondoGraphQLError
        expect(err).toBeInstanceOf(CondoGraphQLError)
        expect(err.type).toBe('SMS_CODE_MISMATCH')
        expect(err.code).toBe('BAD_USER_INPUT')
        expect(err.messageForUser).toBe('Incorrect SMS code')
        expect(err.hasType('SMS_CODE_MISMATCH')).toBe(true)
    })

    it('wraps fetch failures, HTTP errors and non-JSON bodies as CondoNetworkError', async () => {
        const down = createTransport({ url: 'u', fingerprint: FP, fetch: jest.fn().mockRejectedValue(new Error('ECONNREFUSED')) })
        await expect(down.request('query { a }')).rejects.toBeInstanceOf(CondoNetworkError)

        const html = createTransport({ url: 'u', fingerprint: FP, fetch: jest.fn().mockResolvedValue(respond('<html>502</html>', 502)) })
        const e1 = await html.request('query { a }').catch(e => e) as CondoNetworkError
        expect(e1).toBeInstanceOf(CondoNetworkError)
        expect(e1.status).toBe(502)

        const http = createTransport({ url: 'u', fingerprint: FP, fetch: jest.fn().mockResolvedValue(respond({ data: null }, 500)) })
        await expect(http.request('query { a }')).rejects.toBeInstanceOf(CondoNetworkError)
    })

    it('uploads files with the graphql multipart spec', async () => {
        const fetchFn = jest.fn().mockResolvedValue(respond({ data: { obj: { id: '1' } } }))
        const t = createTransport({ url: 'u', fingerprint: FP, fetch: fetchFn })
        const file = new Blob(['hello'], { type: 'text/plain' })
        await t.request('mutation ($data: X) { obj: x(data: $data) { id } }', { data: { file: null, a: 1 } }, { files: { 'data.file': { file, name: 'a.txt' } } })
        const init = fetchFn.mock.calls[0][1]
        expect(init.body).toBeInstanceOf(FormData)
        expect(init.headers['Content-Type']).toBeUndefined()
        expect(JSON.parse(init.body.get('operations')).variables).toEqual({ data: { file: null, a: 1 } })
        expect(JSON.parse(init.body.get('map'))).toEqual({ 0: ['variables.data.file'] })
        const sent = init.body.get('0') as File
        expect(sent.name).toBe('a.txt')
        expect(await sent.text()).toBe('hello')
    })
})
