// P0: visitor pre-approval and guest passes — create, share, verify, every reject reason.

import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { expectCode, guard, kolkataWeekday, resident, sleep, startServer } from './helpers.js'

let server, g, lakeGuard, asha

const PASS_FIELDS = 'id code qrToken kind uses maxUses isRevoked shareText validFrom validTo recurrence'
const hour = 3600 * 1000
const iso = (ms) => new Date(Date.now() + ms).toISOString()

async function createPass (input) {
    const { createGuestPass } = await asha.gql(`mutation ($d: CreateGuestPassInput!) { createGuestPass(data: $d) { ${PASS_FIELDS} } }`, {
        d: { hostLocationId: 'hl-A-101', visitorName: 'Meera Aunty', kind: 'one_time', validFrom: iso(-hour), validTo: iso(5 * hour), ...input },
    })
    return createGuestPass
}

async function verify (who, by) {
    const { verifyPass } = await who.gql(`mutation ($d: VerifyPassInput!) { verifyPass(data: $d) { ok reason pass { id uses } entryLog { kind sourceId personName } } }`, {
        d: { gateId: who.gateId, ...by },
    })
    return verifyPass
}

beforeAll(async () => {
    server = await startServer()
    g = await guard(server.url)
    asha = await resident(server.url, 1)
    try { lakeGuard = await guard(server.url, 'gate-lake') } catch { lakeGuard = null }
})
afterAll(() => server.close())

describe('guest passes', () => {
    it('creates a one-time pass with a 6-digit code, QR token and share text', async () => {
        const p = await createPass()
        expect(p.code).toMatch(/^\d{6}$/)
        expect(p.qrToken.length).toBeGreaterThan(10)
        expect(p.maxUses).toBe(1)
        expect(p.shareText).toContain(p.code)
        expect(p.shareText).toContain('A-101')
    })

    it('a one-time pass lets the guest in once, then is used up', async () => {
        const p = await createPass({ visitorName: 'Once Only' })
        const first = await verify(g, { code: p.code })
        expect(first).toMatchObject({ ok: true, reason: null, entryLog: { kind: 'pass', sourceId: p.id, personName: 'Once Only' } })
        const second = await verify(g, { code: p.code })
        expect(second).toMatchObject({ ok: false, reason: 'used_up' })
    })

    it('verifies by QR token too', async () => {
        const p = await createPass({ visitorName: 'QR Guest' })
        expect((await verify(g, { qrToken: p.qrToken })).ok).toBe(true)
    })

    it('rejects an unknown code', async () => {
        expect(await verify(g, { code: '000001' })).toMatchObject({ ok: false, reason: 'not_found' })
    })

    it('rejects a revoked pass', async () => {
        const p = await createPass()
        const { revokeGuestPass } = await asha.gql('mutation ($id: ID!) { revokeGuestPass(data: { passId: $id }) { isRevoked } }', { id: p.id })
        expect(revokeGuestPass.isRevoked).toBe(true)
        expect(await verify(g, { qrToken: p.qrToken })).toMatchObject({ ok: false, reason: 'revoked' })
    })

    it('rejects a pass before it starts and after it ends', async () => {
        const future = await createPass({ validFrom: iso(24 * hour), validTo: iso(48 * hour) })
        expect(await verify(g, { qrToken: future.qrToken })).toMatchObject({ ok: false, reason: 'not_yet_valid' })
        // a pass cannot be created in the past, so let a short one run out
        const short = await createPass({ validFrom: iso(-hour), validTo: iso(2000) })
        await sleep(2500)
        expect(await verify(g, { qrToken: short.qrToken })).toMatchObject({ ok: false, reason: 'expired' })
    })

    it('a recurring pass works inside its window and is refused outside it', async () => {
        const today = kolkataWeekday()
        const other = (today % 7) + 1
        const ok = await createPass({
            kind: 'recurring', visitorName: 'Tutor', validFrom: iso(-hour), validTo: iso(30 * 24 * hour),
            recurrence: { daysOfWeek: [today], fromTime: '00:00', toTime: '23:59' },
        })
        expect(ok.maxUses).toBeNull()
        expect((await verify(g, { qrToken: ok.qrToken })).ok).toBe(true)
        expect((await verify(g, { qrToken: ok.qrToken })).ok).toBe(true) // unlimited uses within validity

        const wrongDay = await createPass({
            kind: 'recurring', visitorName: 'Weekend Cook', validFrom: iso(-hour), validTo: iso(30 * 24 * hour),
            recurrence: { daysOfWeek: [other], fromTime: '00:00', toTime: '23:59' },
        })
        expect(await verify(g, { qrToken: wrongDay.qrToken })).toMatchObject({ ok: false, reason: 'outside_time_window' })
    })

    it('rejects a pass shown at another site\'s gate', async (ctx) => {
        if (!lakeGuard) ctx.skip()
        const p = await createPass({ visitorName: 'Wrong Gate' })
        expect(await verify(lakeGuard, { qrToken: p.qrToken })).toMatchObject({ ok: false, reason: 'wrong_site' })
        expect(await verify(lakeGuard, { code: p.code })).toMatchObject({ ok: false, reason: 'wrong_site' })
        // still usable at its own site
        expect((await verify(g, { code: p.code })).ok).toBe(true)
    })

    it('a recurring pass needs a recurrence and a sane time window', async () => {
        await expectCode(createPass({ kind: 'recurring' }), 'BAD_USER_INPUT')
        await expectCode(createPass({ kind: 'recurring', recurrence: { daysOfWeek: [1], fromTime: '18:00', toTime: '18:00' } }), 'BAD_USER_INPUT')
        await expectCode(createPass({ kind: 'recurring', recurrence: { daysOfWeek: [9], fromTime: '09:00', toTime: '18:00' } }), 'BAD_USER_INPUT')
        // an overnight window (night-shift driver) is allowed: it wraps past midnight
        const night = await createPass({ kind: 'recurring', recurrence: { daysOfWeek: [1], fromTime: '18:00', toTime: '09:00' } })
        expect(night.recurrence).toEqual({ daysOfWeek: [1], fromTime: '18:00', toTime: '09:00' })
        await expectCode(createPass({ validFrom: iso(hour), validTo: iso(-hour) }), 'BAD_USER_INPUT')
    })

    it('verify needs exactly one of code or QR token', async () => {
        await expectCode(verify(g, {}), 'BAD_USER_INPUT')
        await expectCode(verify(g, { code: '123456', qrToken: 'x' }), 'BAD_USER_INPUT')
    })

    it('the offline snapshot carries hashed codes for valid passes only', async () => {
        const p = await createPass({ visitorName: 'Offline Guest' })
        const { offlineSnapshot } = await g.gql('query { offlineSnapshot(gateId: "gate-main") { generatedAt validUntil passes { passId codeHash qrHash usesLeft } regularVisitors { name codeHash } } }')
        const row = offlineSnapshot.passes.find(x => x.passId === p.id)
        expect(row.codeHash).toMatch(/^[0-9a-f]{64}$/)
        expect(row.usesLeft).toBe(1)
        expect(JSON.stringify(offlineSnapshot)).not.toContain(p.code)
        expect(new Date(offlineSnapshot.validUntil) > new Date(offlineSnapshot.generatedAt)).toBe(true)
    })
})
