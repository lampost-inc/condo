/**
 * @jest-environment node
 */
const { signGateToken, verifyGateToken } = require('./token')

const SECRET = 'test-secret-at-least-16-chars'

describe('gate tokens', () => {
    it('round-trips the payload', () => {
        const token = signGateToken({ sub: 'u1', role: 'host', siteId: 's1', hostLocationIds: ['h1', 'h2'] }, SECRET)
        expect(verifyGateToken(token, SECRET)).toEqual({ sub: 'u1', role: 'host', siteId: 's1', hostLocationIds: ['h1', 'h2'] })
    })

    it('keeps gateId for guards', () => {
        const token = signGateToken({ sub: 'u2', role: 'guard', siteId: 's1', gateId: 'g1' }, SECRET)
        expect(verifyGateToken(token, SECRET)).toEqual({ sub: 'u2', role: 'guard', siteId: 's1', hostLocationIds: [], gateId: 'g1' })
    })

    it('rejects expired, foreign and malformed tokens', () => {
        const expired = signGateToken({ sub: 'u1', role: 'host', siteId: 's1' }, SECRET, { expiresInSec: -10 })
        const foreign = signGateToken({ sub: 'u1', role: 'host', siteId: 's1' }, 'some-other-secret-value')
        expect(verifyGateToken(expired, SECRET)).toBeNull()
        expect(verifyGateToken(foreign, SECRET)).toBeNull()
        expect(verifyGateToken('abc', SECRET)).toBeNull()
        expect(verifyGateToken(undefined, SECRET)).toBeNull()
    })

    it('refuses unknown roles and short secrets', () => {
        expect(() => signGateToken({ sub: 'u1', role: 'root', siteId: 's1' }, SECRET)).toThrow(/role/)
        expect(() => signGateToken({ sub: 'u1', role: 'host', siteId: 's1' }, 'short')).toThrow(/GATE_JWT_SECRET/)
    })
})
