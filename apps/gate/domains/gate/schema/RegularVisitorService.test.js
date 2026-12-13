const dayjs = require('dayjs')

const { makeLoggedInAdminClient } = require('@open-condo/keystone/test.utils')

const integrations = require('@gate/domains/gate/utils/integrations')
const {
    RegularVisitor, Attendance, EntryLog,
    createTestRegularVisitor, updateTestRegularVisitor,
    checkInRegularVisitorByTestClient, checkOutRegularVisitorByTestClient, attendanceMonthByTestClient,
    makeSocietyFixture, expectGateError,
} = require('@gate/domains/gate/utils/testSchema')

describe('RegularVisitor and attendance', () => {
    let admin, f, pushSpy

    beforeAll(async () => {
        admin = await makeLoggedInAdminClient()
        f = await makeSocietyFixture(admin)
    })

    beforeEach(() => {
        pushSpy = jest.spyOn(integrations, 'sendPush').mockResolvedValue({ sent: 1, skipped: 0 })
        jest.spyOn(integrations, 'publishSiteEvent').mockResolvedValue(null)
    })

    afterEach(() => jest.restoreAllMocks())

    describe('registry', () => {
        test('a host registers daily help for their flat; code and QR are generated', async () => {
            const [rv] = await createTestRegularVisitor(f.hostA1, f.site, [f.flatA], { role: 'cook' })
            expect(rv.accessCode).toMatch(/^\d{6}$/)
            expect(rv.qrToken).toBeTruthy()
            expect(rv.hostLocations.map(l => l.id)).toEqual([f.flatA.id])
            expect(rv.isInside).toBe(false)
        })

        test('a host cannot link someone else\'s flat', async () => {
            const { errors } = await f.hostA1.mutate(RegularVisitor.CREATE_OBJ_MUTATION || require('@gate/domains/gate/gql').RegularVisitor.CREATE_OBJ_MUTATION, {
                data: {
                    dv: 1, sender: { dv: 1, fingerprint: 'test-rv' }, site: { connect: { id: f.site.id } }, name: 'X', role: 'maid',
                    hostLocations: { connect: [{ id: f.flatB.id }] },
                },
            })
            expect(errors && errors.some(e => /access/i.test(e.message))).toBe(true)
        })

        test('hosts of other flats do not see the regular visitor; guards do, without the code', async () => {
            const [rv] = await createTestRegularVisitor(f.hostA1, f.site, [f.flatA])
            expect(await RegularVisitor.getAll(f.hostB, { id: rv.id })).toHaveLength(0)
            const { data, errors } = await f.guard.query(require('graphql-tag')`query ($id: ID!) { allRegularVisitors(where: { id: $id }) { id name accessCode } }`, { id: rv.id })
            expect(data.allRegularVisitors[0].id).toEqual(rv.id)
            expect(errors && errors.some(e => /access/i.test(e.message))).toBe(true)
        })
    })

    describe('check-in and check-out', () => {
        test('check-in pushes linked hosts and opens an inside-list entry; check-out closes both', async () => {
            const [rv] = await createTestRegularVisitor(f.hostA1, f.site, [f.flatA], { name: 'Sunita' })
            const [inResult] = await checkInRegularVisitorByTestClient(f.guard, f.gate, { code: rv.accessCode })
            expect(inResult.ok).toBe(true)
            expect(inResult.regularVisitor.isInside).toBe(true)
            expect(pushSpy).toHaveBeenCalledWith(expect.objectContaining({
                kind: 'regular_visitor_entry',
                userIds: expect.arrayContaining([f.hostA1.user.id, f.hostA2.user.id]),
            }))
            const [entry] = await EntryLog.getAll(admin, { sourceId: inResult.attendance.id })
            expect(entry).toEqual(expect.objectContaining({ kind: 'regular_visitor', outAt: null }))

            const [again] = await checkInRegularVisitorByTestClient(f.guard, f.gate, { qrToken: rv.qrToken })
            expect(again).toEqual(expect.objectContaining({ ok: false, reason: 'already_inside' }))

            const [outResult] = await checkOutRegularVisitorByTestClient(f.guard, f.gate, { code: rv.accessCode })
            expect(outResult.ok).toBe(true)
            expect(outResult.attendance.outAt).toBeTruthy()
            const [closed] = await EntryLog.getAll(admin, { id: entry.id })
            expect(closed.outAt).toBeTruthy()

            const [notInside] = await checkOutRegularVisitorByTestClient(f.guard, f.gate, { code: rv.accessCode })
            expect(notInside).toEqual(expect.objectContaining({ ok: false, reason: 'not_inside' }))
        })

        test('entry alerts off: no push', async () => {
            const [rv] = await createTestRegularVisitor(f.hostA1, f.site, [f.flatA], { entryAlertsEnabled: false })
            await checkInRegularVisitorByTestClient(f.guard, f.gate, { code: rv.accessCode })
            expect(pushSpy).not.toHaveBeenCalled()
        })

        test('inactive, expired permit and unknown code are refused', async () => {
            const [inactive] = await createTestRegularVisitor(f.hostA1, f.site, [f.flatA])
            await updateTestRegularVisitor(f.hostA1, inactive.id, { isActive: false })
            expect((await checkInRegularVisitorByTestClient(f.guard, f.gate, { code: inactive.accessCode }))[0].reason).toEqual('inactive')

            const [expired] = await createTestRegularVisitor(admin, f.site, [f.flatA], { role: 'contractor', permitExpiresOn: dayjs().subtract(2, 'day').format('YYYY-MM-DD') })
            expect((await checkInRegularVisitorByTestClient(f.guard, f.gate, { code: expired.accessCode }))[0].reason).toEqual('permit_expired')

            expect((await checkInRegularVisitorByTestClient(f.guard, f.gate, { code: '999999' }))[0].reason).toEqual(expect.stringMatching(/not_found/))
        })

        test('a host cannot check people in', async () => {
            const [rv] = await createTestRegularVisitor(f.hostA1, f.site, [f.flatA])
            await expectGateError(async () => await checkInRegularVisitorByTestClient(f.hostA1, f.gate, { code: rv.accessCode }), { code: 'FORBIDDEN' })
        })
    })

    describe('attendanceMonth', () => {
        test('counts days present in the site timezone', async () => {
            const [rv] = await createTestRegularVisitor(f.hostA1, f.site, [f.flatA])
            await checkInRegularVisitorByTestClient(f.guard, f.gate, { code: rv.accessCode })
            await checkOutRegularVisitorByTestClient(f.guard, f.gate, { code: rv.accessCode })
            const month = dayjs().tz ? dayjs().format('YYYY-MM') : dayjs().format('YYYY-MM')
            const result = await attendanceMonthByTestClient(f.hostA1, rv, month)
            expect(result.daysPresent).toEqual(1)
            expect(result.days[0].minutes).toBeGreaterThanOrEqual(0)
            const rows = await Attendance.getAll(admin, { regularVisitor: { id: rv.id } })
            expect(rows).toHaveLength(1)
        })

        test('hosts of other flats are refused', async () => {
            const [rv] = await createTestRegularVisitor(f.hostA1, f.site, [f.flatA])
            await expectGateError(async () => await attendanceMonthByTestClient(f.hostB, rv, '2026-12'), { code: 'FORBIDDEN' })
        })
    })
})
