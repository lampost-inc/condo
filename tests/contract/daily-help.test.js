// P0: daily-help attendance — registry, check-in/out by code or QR, monthly view.

import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { expectCode, guard, resident, startServer } from './helpers.js'

let server, g, asha, kiran

const RESULT = 'ok reason attendance { id inAt outAt } regularVisitor { id name isInside }'
const checkIn = (by) => g.gql(`mutation ($d: RegularVisitorCodeInput!) { checkInRegularVisitor(data: $d) { ${RESULT} } }`, { d: { gateId: 'gate-main', ...by } }).then(r => r.checkInRegularVisitor)
const checkOut = (by) => g.gql(`mutation ($d: RegularVisitorCodeInput!) { checkOutRegularVisitor(data: $d) { ${RESULT} } }`, { d: { gateId: 'gate-main', ...by } }).then(r => r.checkOutRegularVisitor)

beforeAll(async () => {
    server = await startServer()
    g = await guard(server.url)
    asha = await resident(server.url, 1)
    kiran = await resident(server.url, 3)
})
afterAll(() => server.close())

describe('daily help', () => {
    it('residents see the helpers linked to their flats', async () => {
        const { allRegularVisitors } = await asha.gql('query { allRegularVisitors(where: { hostLocations_some: { id: "hl-A-101" } }) { name role accessCode hostLocations { name } } }')
        expect(allRegularVisitors.map(r => r.name)).toEqual(expect.arrayContaining(['Sunita Ben', 'Ramesh Driver']))
    })

    it('checks in by code, refuses a second check-in, checks out, refuses a second check-out', async () => {
        const inn = await checkIn({ code: '482913' })
        expect(inn).toMatchObject({ ok: true, regularVisitor: { name: 'Sunita Ben', isInside: true } })
        expect(await checkIn({ code: '482913' })).toMatchObject({ ok: false, reason: 'already_inside' })

        const { insideNow } = await g.gql('query { insideNow(gateId: "gate-main") { kind personName } }')
        expect(insideNow).toContainEqual({ kind: 'regular_visitor', personName: 'Sunita Ben' })

        const out = await checkOut({ qrToken: 'rvqr-sunita-7f3a9c' })
        expect(out.ok).toBe(true)
        expect(out.attendance.outAt).toBeTruthy()
        expect(out.regularVisitor.isInside).toBe(false)
        expect(await checkOut({ code: '482913' })).toMatchObject({ ok: false, reason: 'not_inside' })
    })

    it('refuses unknown and inactive helpers', async () => {
        expect(await checkIn({ code: '999999' })).toMatchObject({ ok: false, reason: 'not_found' })
        expect(await checkIn({ code: '100200' })).toMatchObject({ ok: false, reason: 'inactive' })
    })

    it('the monthly view shows today as present', async () => {
        await checkIn({ code: '731905' })
        await checkOut({ code: '731905' })
        const month = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit' }).format(new Date())
        const { attendanceMonth } = await asha.gql('query ($m: String!) { attendanceMonth(regularVisitorId: "rv-ramesh", month: $m) { month daysPresent days { date inAt outAt minutes } } }', { m: month })
        expect(attendanceMonth.daysPresent).toBe(1)
        expect(attendanceMonth.days[0].outAt).toBeTruthy()
        expect(attendanceMonth.days[0].minutes).toBeGreaterThanOrEqual(0)
    })

    it('a resident registers a new helper and the guard can check them in with the new code', async () => {
        const { createRegularVisitor } = await asha.gql(`mutation { createRegularVisitor(data: {
            dv: 1, sender: { dv: 1, fingerprint: "contract-tests" }, site: { connect: { id: "site-society" } }, name: "Geeta (cook)", role: cook, hostLocations: { connect: [{ id: "hl-A-101" }] } }) { id accessCode qrToken isActive } }`)
        expect(createRegularVisitor.accessCode).toMatch(/^\d{6}$/)
        expect((await checkIn({ code: createRegularVisitor.accessCode })).ok).toBe(true)

        const { updateRegularVisitor } = await asha.gql('mutation ($id: ID!) { updateRegularVisitor(id: $id, data: { dv: 1, sender: { dv: 1, fingerprint: "contract-tests" }, entryAlertsEnabled: false, isActive: false }) { entryAlertsEnabled isActive } }', { id: createRegularVisitor.id })
        expect(updateRegularVisitor).toEqual({ entryAlertsEnabled: false, isActive: false })
    })

    it('a resident cannot link a helper to someone else\'s flat or edit their helpers', async () => {
        await expectCode(kiran.gql(`mutation { createRegularVisitor(data: {
            dv: 1, sender: { dv: 1, fingerprint: "contract-tests" }, site: { connect: { id: "site-society" } }, name: "Sneaky", role: maid, hostLocations: { connect: [{ id: "hl-A-101" }] } }) { id } }`), 'FORBIDDEN')
        await expectCode(kiran.gql('mutation { updateRegularVisitor(id: "rv-ramesh", data: { dv: 1, sender: { dv: 1, fingerprint: "contract-tests" }, isActive: false }) { id } }'), 'FORBIDDEN') // generated mutation: AccessDeniedError
    })
})
