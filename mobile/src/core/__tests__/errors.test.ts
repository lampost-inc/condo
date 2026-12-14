// One error mapper for the whole app (contract 2.1, "Abuse limits"): the Gate service
// answers TOO_MANY_REQUESTS (+ retryAfterSec), or a proxy answers a bare HTTP 429.

import { errorMessage, GraphQLClient, GraphQLError, NetworkError, rateLimitMessage, RateLimitError, retryAfterSecOf } from '../gql/client'

function fakeFetch (status: number, body: unknown, headers: Record<string, string> = {}): typeof fetch {
    return (async () => ({
        status,
        ok: status >= 200 && status < 300,
        headers: { get: (k: string) => headers[k] ?? headers[k.toLowerCase()] ?? null },
        json: async () => {
            if (typeof body === 'string') throw new SyntaxError('not json')
            return body
        },
    })) as unknown as typeof fetch
}

const client = (f: typeof fetch) => new GraphQLClient({ url: 'http://gate/admin/api', fetchImpl: f })

/** The error a request rejected with (fails the test if it resolved). */
async function failure (p: Promise<unknown>): Promise<RateLimitError> {
    try {
        await p
    } catch (e) {
        return e as RateLimitError
    }
    throw new Error('expected the request to fail')
}

describe('rate-limit errors', () => {
    it('turns TOO_MANY_REQUESTS into a RateLimitError with the server\'s wait', async () => {
        const f = fakeFetch(200, { errors: [{ message: 'Too many attempts', extensions: { code: 'TOO_MANY_REQUESTS', retryAfterSec: 150 } }] })
        const err = await failure(client(f).request('mutation { x }'))
        expect(err).toBeInstanceOf(RateLimitError)
        expect(err).toBeInstanceOf(GraphQLError)
        expect(err.retryAfterSec).toBe(150)
        expect(errorMessage(err)).toBe('Too many attempts. Try again in 3 minutes.')
    })

    it('reads Retry-After from a bare HTTP 429 with no JSON body', async () => {
        const err = await failure(client(fakeFetch(429, 'Too Many Requests', { 'Retry-After': '30' })).request('query { x }'))
        expect(err).toBeInstanceOf(RateLimitError)
        expect(err.retryAfterSec).toBe(30)
        expect(errorMessage(err)).toBe('Too many attempts. Try again in 1 minute.')
    })

    it('defaults to a minute when the server gives no wait', async () => {
        const err = await failure(client(fakeFetch(200, { errors: [{ message: 'slow down', extensions: { code: 'TOO_MANY_REQUESTS' } }] })).request('query { x }'))
        expect(err.retryAfterSec).toBe(60)
    })

    it('recognises plain objects too, so the guard queue can read them after a restart', () => {
        expect(retryAfterSecOf({ name: 'RateLimitError', retryAfterSec: 90 })).toBe(90)
        expect(retryAfterSecOf({ code: 'TOO_MANY_REQUESTS' })).toBe(60)
        expect(retryAfterSecOf({ status: 429, retryAfterSec: '12.2' })).toBe(13)
        expect(retryAfterSecOf(new NetworkError('down'))).toBeNull()
        expect(retryAfterSecOf(new GraphQLError('nope', [{ message: 'nope', extensions: { code: 'FORBIDDEN' } }]))).toBeNull()
    })

    it('rounds minutes up and never says zero', () => {
        expect(rateLimitMessage(1)).toBe('Too many attempts. Try again in 1 minute.')
        expect(rateLimitMessage(61)).toBe('Too many attempts. Try again in 2 minutes.')
        expect(rateLimitMessage(900)).toBe('Too many attempts. Try again in 15 minutes.')
    })

    it('leaves other errors as they were', async () => {
        const err = await failure(client(fakeFetch(200, { errors: [{ message: 'Collection code does not match', extensions: { code: 'WRONG_OTP' } }] })).request('m'))
        expect(err).not.toBeInstanceOf(RateLimitError)
        expect(errorMessage(err)).toBe('Collection code does not match')
        expect(errorMessage(new NetworkError('x'))).toBe('No connection. Check the internet and try again.')
    })
})
