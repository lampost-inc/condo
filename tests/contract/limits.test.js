// Contract 2.1: abuse limits. Each limit lets exactly its threshold through, then refuses with
// extensions.code TOO_MANY_REQUESTS and a retryAfterSec inside the limit's window.
//
// The in-process mock runs with the contract's own limits here (strictLimits). Against a real
// server every key below is fresh (new device ids, a new parcel, Neha's own invites), except the
// per-IP sign-in limit, which needs a server started with the contract limits: set GATE_STRICT_LIMITS.

import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { client, expectCode, expectRefused, expectTooMany, guard, resident, startServer } from './helpers.js'

let server, neha, g

const rnd = () => Math.random().toString(36).slice(2, 8)
const login = (deviceId, pin) => client(server.url)(`mutation ($d: String!, $p: String!) {
    guardDutyLogin(data: { gateId: "gate-main", deviceId: $d, pin: $p, guardName: "Limit Tester" }) { token }
}`, { d: deviceId, p: pin })

beforeAll(async () => {
    server = await startServer({ strictLimits: true })
    neha = await resident(server.url, 5) // B-201, sole member and manager
    g = await guard(server.url)
})
afterAll(() => server.close())

describe('abuse limits', () => {
    it('guard PIN: the 5th wrong try per phone in 15 minutes locks it, and then even the right PIN waits', async () => {
        const device = `lim-pin-${rnd()}`
        for (let i = 0; i < 4; i++) await expectCode(login(device, '0000'), 'GATE_WRONG_CREDENTIALS')
        // the failure that reaches the limit is itself answered TOO_MANY_REQUESTS (as the real service does)
        const fifth = await expectTooMany(login(device, '0000'))
        expect(fifth).toBeGreaterThan(0)
        expect(fifth).toBeLessThanOrEqual(15 * 60)
        const retry = await expectTooMany(login(device, '1234'))
        expect(retry).toBeGreaterThan(0)
        expect(retry).toBeLessThanOrEqual(15 * 60)
        // another phone at the same gate is not affected
        const ok = await login(`lim-pin-${rnd()}`, '1234')
        expect(ok.guardDutyLogin.token).toBeTruthy()
    })

    it('guard PIN: a right PIN before the limit clears the count', async () => {
        const device = `lim-pin-${rnd()}`
        for (let i = 0; i < 4; i++) await expectCode(login(device, '0000'), 'GATE_WRONG_CREDENTIALS')
        await login(device, '1234')
        for (let i = 0; i < 4; i++) await expectCode(login(device, '0000'), 'GATE_WRONG_CREDENTIALS')
        expect((await login(device, '1234')).guardDutyLogin.token).toBeTruthy()
    })

    it('parcel code: 5 wrong codes kill it until the resident makes a new one', async () => {
        const { logDelivery } = await g.gql('mutation { logDelivery(data: { gateId: "gate-main", hostLocationId: "hl-B-201", courier: "Limit Courier" }) { id } }')
        const read = async () => (await neha.gql('query ($id: ID!) { allDeliveries(where: { id: $id }) { collectionOtp status } }', { id: logDelivery.id })).allDeliveries[0]
        const { collectionOtp } = await read()
        const wrong = collectionOtp === '000000' ? '111111' : '000000'
        const collect = (otp) => g.gql('mutation ($d: ID!, $o: String!) { collectDelivery(data: { deliveryId: $d, otp: $o }) { status } }', { d: logDelivery.id, o: otp })
        for (let i = 0; i < 4; i++) await expectCode(collect(wrong), 'DELIVERY_WRONG_OTP')
        // the 5th wrong code kills it and says so; after that even the right code is refused
        await expectTooMany(collect(wrong))
        await expectTooMany(collect(collectionOtp))
        // guards can't make a new code; the resident can
        await expectRefused(g.gql('mutation ($d: ID!) { regenerateCollectionOtp(data: { deliveryId: $d }) { id } }', { d: logDelivery.id }))
        const { regenerateCollectionOtp } = await neha.gql('mutation ($d: ID!) { regenerateCollectionOtp(data: { deliveryId: $d }) { status collectionOtp } }', { d: logDelivery.id })
        expect(regenerateCollectionOtp.status).toBe('at_gate')
        expect(regenerateCollectionOtp.collectionOtp).toMatch(/^\d{6}$/)
        expect(regenerateCollectionOtp.collectionOtp).not.toBe(collectionOtp)
        // the old code stays dead, the new one works
        await expectCode(collect(collectionOtp), 'DELIVERY_WRONG_OTP')
        const done = await collect(regenerateCollectionOtp.collectionOtp)
        expect(done.collectDelivery.status).toBe('collected')
    })

    it('unknown codes: 30 not-found answers per guard phone in 10 minutes, shared by passes and daily help', async () => {
        const guess = await guard(server.url, 'gate-main', 'Guesser')
        const verify = (code) => guess.gql('mutation ($c: String!) { verifyPass(data: { gateId: "gate-main", code: $c }) { ok reason } }', { c: code })
        for (let i = 0; i < 30; i++) {
            const { verifyPass } = await verify(String(900000 + i))
            expect(verifyPass).toEqual({ ok: false, reason: 'not_found' })
        }
        const retry = await expectTooMany(verify('900100'))
        expect(retry).toBeGreaterThan(0)
        expect(retry).toBeLessThanOrEqual(10 * 60)
        // the same phone is refused for daily help too, even with a real code
        await expectTooMany(guess.gql('mutation { checkInRegularVisitor(data: { gateId: "gate-main", code: "482913" }) { ok } }'))
        // another guard phone still works
        const fine = await g.gql('mutation { verifyPass(data: { gateId: "gate-main", code: "900100" }) { ok reason } }')
        expect(fine.verifyPass.reason).toBe('not_found')
    })

    it('household invites: 20 a day per inviting resident', async () => {
        const inv = (i) => neha.gql('mutation ($d: InviteHouseholdMemberInput!) { inviteHouseholdMember(data: $d) { id } }', {
            d: { hostLocationId: 'hl-B-201', name: `Limit Guest ${i}`, phone: `98251${String(10000 + i).slice(-5)}`, relation: 'other' },
        })
        for (let i = 0; i < 20; i++) await inv(i)
        const retry = await expectTooMany(inv(20))
        expect(retry).toBeGreaterThan(0)
        expect(retry).toBeLessThanOrEqual(24 * 3600)
    })

    it('sign-in: 20 a minute per IP', async () => {
        if (server.external && !process.env.GATE_STRICT_LIMITS) return
        if (!server.external) await fetch(`${server.url}/__control/limits/reset`, { method: 'POST' })
        const signIn = () => client(server.url)('mutation { authenticateWithCondoToken(data: { condoToken: "demo-resident-3" }) { token } }')
        for (let i = 0; i < 20; i++) await signIn()
        const retry = await expectTooMany(signIn())
        expect(retry).toBeGreaterThan(0)
        expect(retry).toBeLessThanOrEqual(60)
    })
})
