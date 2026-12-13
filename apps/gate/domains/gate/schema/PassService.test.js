const dayjs = require('dayjs')
const timezone = require('dayjs/plugin/timezone')
const utc = require('dayjs/plugin/utc')

const { makeLoggedInAdminClient } = require('@open-condo/keystone/test.utils')

const integrations = require('@gate/domains/gate/utils/integrations')
const {
    Pass, Visit, EntryLog,
    createGuestPassByTestClient, revokeGuestPassByTestClient, verifyPassByTestClient,
    makeSocietyFixture, expectGateError,
} = require('@gate/domains/gate/utils/testSchema')

dayjs.extend(utc)
dayjs.extend(timezone)

const HOUR = 3600 * 1000

describe('PassService', () => {
    let admin, f, pushSpy

    beforeAll(async () => {
        admin = await makeLoggedInAdminClient()
        f = await makeSocietyFixture(admin)
    })

    beforeEach(() => {
        pushSpy = jest.spyOn(integrations, 'sendPush').mockResolvedValue({ sent: 1, skipped: 0 })
        jest.spyOn(integrations, 'enqueueEscalation').mockResolvedValue(null)
        jest.spyOn(integrations, 'publishSiteEvent').mockResolvedValue(null)
    })

    afterEach(() => jest.restoreAllMocks())

    describe('createGuestPass', () => {
        test('one-time pass: 6-digit code, QR token, single use, share text in society words', async () => {
            const [pass] = await createGuestPassByTestClient(f.hostA1, f.flatA, { visitorName: 'Ravi' })
            expect(pass.code).toMatch(/^\d{6}$/)
            expect(pass.qrToken.length).toBeGreaterThan(20)
            expect(pass.maxUses).toEqual(1)
            expect(pass.uses).toEqual(0)
            expect(pass.issuedBy.id).toEqual(f.hostA1.host.id)
            expect(pass.shareText).toContain(pass.code)
            expect(pass.shareText).toContain('A-101')
            expect(pass.shareText).toMatch(/^You're invited to/)
        })

        test('recurring pass needs a valid recurrence', async () => {
            await expectGateError(
                async () => await createGuestPassByTestClient(f.hostA1, f.flatA, { kind: 'recurring' }),
                { type: 'GATE_INVALID_INPUT' })
            await expectGateError(
                async () => await createGuestPassByTestClient(f.hostA1, f.flatA, { kind: 'recurring', recurrence: { daysOfWeek: [8], fromTime: '09:00', toTime: '10:00' } }),
                { type: 'GATE_INVALID_INPUT' })
            const [pass] = await createGuestPassByTestClient(f.hostA1, f.flatA, {
                kind: 'recurring', recurrence: { daysOfWeek: [1, 3, 5], fromTime: '07:00', toTime: '11:00' },
            })
            expect(pass.maxUses).toEqual(null)
            expect(pass.recurrence).toEqual({ daysOfWeek: [1, 3, 5], fromTime: '07:00', toTime: '11:00' })
        })

        test('validity must be in order and not in the past', async () => {
            const now = Date.now()
            await expectGateError(
                async () => await createGuestPassByTestClient(f.hostA1, f.flatA, { validFrom: new Date(now + HOUR).toISOString(), validTo: new Date(now).toISOString() }),
                { type: 'GATE_INVALID_INPUT' })
        })

        test('only hosts of the flat can issue passes for it', async () => {
            await expectGateError(async () => await createGuestPassByTestClient(f.hostB, f.flatA), { code: 'FORBIDDEN' })
            await expectGateError(async () => await createGuestPassByTestClient(f.guard, f.flatA), { code: 'FORBIDDEN' })
        })
    })

    describe('verifyPass', () => {
        test('valid code: entry logged, visit recorded, use counted, issuer pushed', async () => {
            const [pass] = await createGuestPassByTestClient(f.hostA1, f.flatA, { visitorName: 'Meera' })
            const [result] = await verifyPassByTestClient(f.guard, f.gate, { code: pass.code })
            expect(result.ok).toBe(true)
            expect(result.reason).toBeNull()
            expect(result.entryLog).toEqual(expect.objectContaining({ kind: 'pass', sourceId: pass.id, personName: 'Meera', outAt: null }))
            const [stored] = await Pass.getAll(admin, { id: pass.id })
            expect(stored.uses).toEqual(1)
            const visits = await Visit.getAll(admin, { pass: { id: pass.id } })
            expect(visits).toHaveLength(1)
            expect(visits[0].status).toEqual('approved')
            expect(pushSpy).toHaveBeenCalledWith(expect.objectContaining({ kind: 'visitor_arrived', userIds: [f.hostA1.user.id] }))
        })

        test('works with the QR token, and is idempotent on clientRequestId', async () => {
            const [pass] = await createGuestPassByTestClient(f.hostA1, f.flatA, { maxUses: 5 })
            const clientRequestId = `req-${pass.id}`
            const [first] = await verifyPassByTestClient(f.guard, f.gate, { qrToken: pass.qrToken, clientRequestId })
            const [second] = await verifyPassByTestClient(f.guard, f.gate, { qrToken: pass.qrToken, clientRequestId })
            expect(first.ok && second.ok).toBe(true)
            const [stored] = await Pass.getAll(admin, { id: pass.id })
            expect(stored.uses).toEqual(1)
            expect(await EntryLog.getAll(admin, { sourceId: pass.id })).toHaveLength(1)
        })

        test('used_up after the last use', async () => {
            const [pass] = await createGuestPassByTestClient(f.hostA1, f.flatA)
            await verifyPassByTestClient(f.guard, f.gate, { code: pass.code })
            const [again] = await verifyPassByTestClient(f.guard, f.gate, { code: pass.code })
            expect(again).toEqual(expect.objectContaining({ ok: false, reason: 'used_up' }))
        })

        test('revoked', async () => {
            const [pass] = await createGuestPassByTestClient(f.hostA1, f.flatA)
            await revokeGuestPassByTestClient(f.hostA2, pass) // any host of the flat can revoke
            const [result] = await verifyPassByTestClient(f.guard, f.gate, { code: pass.code })
            expect(result).toEqual(expect.objectContaining({ ok: false, reason: 'revoked' }))
        })

        test('not_yet_valid and expired', async () => {
            const now = Date.now()
            const [future] = await createGuestPassByTestClient(f.hostA1, f.flatA, { validFrom: new Date(now + HOUR).toISOString(), validTo: new Date(now + 2 * HOUR).toISOString() })
            expect((await verifyPassByTestClient(f.guard, f.gate, { code: future.code }))[0].reason).toEqual('not_yet_valid')

            const [soon] = await createGuestPassByTestClient(f.hostA1, f.flatA, { validFrom: new Date(now - HOUR).toISOString(), validTo: new Date(now + HOUR).toISOString() })
            await Pass.update(admin, soon.id, { dv: 1, sender: { dv: 1, fingerprint: 'test-expire' }, validTo: new Date(now - 1000).toISOString() })
            expect((await verifyPassByTestClient(f.guard, f.gate, { code: soon.code }))[0].reason).toEqual('expired')
        })

        test('outside_time_window for a recurring pass, in the site timezone', async () => {
            const local = dayjs().tz('Asia/Kolkata')
            const today = local.day() === 0 ? 7 : local.day()
            const otherDay = today === 7 ? 1 : today + 1
            const [wrongDay] = await createGuestPassByTestClient(f.hostA1, f.flatA, {
                kind: 'recurring', recurrence: { daysOfWeek: [otherDay], fromTime: '00:00', toTime: '23:59' },
                validTo: new Date(Date.now() + 30 * 24 * HOUR).toISOString(),
            })
            expect((await verifyPassByTestClient(f.guard, f.gate, { code: wrongDay.code }))[0].reason).toEqual('outside_time_window')

            const [rightDay] = await createGuestPassByTestClient(f.hostA1, f.flatA, {
                kind: 'recurring', recurrence: { daysOfWeek: [today], fromTime: '00:00', toTime: '23:59' },
                validTo: new Date(Date.now() + 30 * 24 * HOUR).toISOString(),
            })
            expect((await verifyPassByTestClient(f.guard, f.gate, { code: rightDay.code }))[0].ok).toBe(true)
        })

        test('not_found and wrong_site', async () => {
            expect((await verifyPassByTestClient(f.guard, f.gate, { code: '000000' }))[0].reason).toEqual(expect.stringMatching(/not_found|wrong_site/))
            const other = await makeSocietyFixture(admin)
            const [pass] = await createGuestPassByTestClient(other.hostA1, other.flatA)
            expect((await verifyPassByTestClient(f.guard, f.gate, { code: pass.code }))[0].reason).toEqual('wrong_site')
        })

        test('exactly one of code or qrToken', async () => {
            await expectGateError(async () => await verifyPassByTestClient(f.guard, f.gate, {}), { type: 'GATE_INVALID_INPUT' })
        })

        test('guards never read pass codes; hosts of other flats never see the pass', async () => {
            const [pass] = await createGuestPassByTestClient(f.hostA1, f.flatA)
            const { errors } = await f.guard.query(Pass.GET_ALL_OBJS_QUERY || require('@gate/domains/gate/gql').Pass.GET_ALL_OBJS_QUERY, { where: { id: pass.id } })
            expect(errors && errors.some(e => /access/i.test(e.message))).toBe(true)
            expect(await Pass.getAll(f.hostB, { id: pass.id })).toHaveLength(0)
        })
    })
})
