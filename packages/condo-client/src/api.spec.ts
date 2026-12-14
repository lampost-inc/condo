import { fakeCondo } from './__fixtures__/fakeCondo'

import { CondoGraphQLError, TICKET_SOURCE_MOBILE_APP_RESIDENT, createCondoClient } from './index'

const FP = 'gate-test-device'
const USER = { id: 'u1', name: 'Asha', phone: '+919800000001', email: null, type: 'resident', isPhoneVerified: true }
const RESIDENT = {
    id: 'r1', unitName: 'A-101', unitType: 'flat', address: 'Anand Colony, Bhuj', addressKey: 'k1',
    property: { id: 'p1', address: 'Anand Colony, Bhuj' }, organization: { id: 'o1', name: 'Anand CHS' }, user: { id: 'u1' },
}

function client (handlers: Record<string, unknown>, token: string | null = 'session') {
    const fake = fakeCondo(handlers)
    const condo = createCondoClient({ url: 'https://condo.test/admin/api', fingerprint: FP, fetch: fake.fetch, getToken: () => token })
    return { condo, calls: fake.calls }
}

describe('auth', () => {
    it('runs the phone sign-in flow with Condo services and no bearer token', async () => {
        const { condo, calls } = client({
            startConfirmPhoneAction: { token: 'cpa-1' },
            completeConfirmPhoneAction: { status: 'ok' },
            signinResidentUser: { token: 'session-1', user: USER },
        })
        const confirmToken = await condo.startPhoneConfirmation('+919800000001', 'captcha')
        await condo.completePhoneConfirmation(confirmToken, '1234', 'captcha')
        const res = await condo.signInResident(confirmToken)
        expect(res).toEqual({ token: 'session-1', user: USER })
        expect(calls.map(c => c.rootField)).toEqual(['startConfirmPhoneAction', 'completeConfirmPhoneAction', 'signinResidentUser'])
        expect(calls.every(c => !c.headers.Authorization)).toBe(true)
        expect(calls[1].variables).toEqual({ data: { dv: 1, sender: { dv: 1, fingerprint: FP }, token: 'cpa-1', smsCode: 1234, captcha: 'captcha' } })
    })

    it('surfaces Condo error types such as a wrong SMS code', async () => {
        const { condo } = client({
            completeConfirmPhoneAction: { errors: [{ message: 'mismatch', extensions: { code: 'BAD_USER_INPUT', type: 'SMS_CODE_MISMATCH' } }] },
        })
        const err = await condo.completePhoneConfirmation('cpa', 1111, 'c').catch(e => e)
        expect(err).toBeInstanceOf(CondoGraphQLError)
        expect(err.type).toBe('SMS_CODE_MISMATCH')
    })

    it('authenticateOrRegister passes userType and userData', async () => {
        const { condo, calls } = client({ authenticateOrRegisterUserWithToken: { token: 's2', item: { ...USER, type: 'staff' } } })
        const res = await condo.authenticateOrRegister({ confirmToken: 'cpa', captcha: 'c', userType: 'staff', userData: { name: 'Ravi' } })
        expect(res.token).toBe('s2')
        expect(calls[0].variables.data).toMatchObject({ userType: 'staff', userData: { name: 'Ravi' }, token: 'cpa' })
    })
})

describe('user and units', () => {
    it('maps Resident records to units', async () => {
        const { condo, calls } = client({ authenticatedUser: USER, allResidents: [RESIDENT] })
        const units = await condo.getResidentUnits()
        expect(units).toEqual([{
            residentId: 'r1', organization: { id: 'o1', name: 'Anand CHS' }, property: { id: 'p1', address: 'Anand Colony, Bhuj' },
            address: 'Anand Colony, Bhuj', unitName: 'A-101', unitType: 'flat',
        }])
        expect(calls[1].variables.where).toEqual({ user: { id: 'u1' }, deletedAt: null })
        expect(calls[1].headers.Authorization).toBe('Bearer session')
    })

    it('uses an explicit token over getToken (Gate service checking a resident token)', async () => {
        const { condo, calls } = client({ authenticatedUser: USER }, 'service-token')
        await condo.getCurrentUser('resident-token')
        expect(calls[0].headers.Authorization).toBe('Bearer resident-token')
    })

    it('isGuardEmployee matches the Guard role and ignores blocked or unaccepted rows', async () => {
        const employee = (role: string, extra = {}) => ({
            id: 'e', name: 'G', phone: null, isAccepted: true, isRejected: false, isBlocked: false,
            organization: { id: 'o1', name: null }, user: { id: 'u1' }, role: { id: 'r', name: role, nameNonLocalized: null }, ...extra,
        })
        const guard = client({ authenticatedUser: USER, allOrganizationEmployees: [employee('guard')] })
        expect(await guard.condo.isGuardEmployee('o1')).toBe(true)
        expect(guard.calls[1].variables.where).toEqual({ user: { id: 'u1' }, organization: { id: 'o1' }, deletedAt: null })

        const manager = client({ authenticatedUser: USER, allOrganizationEmployees: [employee('Manager')] })
        expect(await manager.condo.isGuardEmployee('o1')).toBe(false)

        const blocked = client({ authenticatedUser: USER, allOrganizationEmployees: [employee('Guard', { isBlocked: true })] })
        expect(await blocked.condo.isGuardEmployee('o1')).toBe(false)
    })

    it('registerResident sends address and unit', async () => {
        const { condo, calls } = client({ registerResident: RESIDENT })
        const unit = await condo.registerResident({ address: 'Anand Colony, Bhuj', unitName: 'A-101' })
        expect(unit.unitName).toBe('A-101')
        expect(calls[0].variables.data).toMatchObject({ address: 'Anand Colony, Bhuj', unitName: 'A-101', unitType: 'flat' })
    })
})

describe('tickets', () => {
    const TICKET = {
        id: 't1', number: 7, details: 'Leak in bathroom', createdAt: '2026-12-14T09:00:00Z', updatedAt: null, unitName: 'A-101', unitType: 'flat',
        sectionName: null, floorName: null, isResidentTicket: true, canReadByResident: true, deadline: null,
        status: { id: 's', name: 'Open', type: 'new_or_reopened' }, property: { id: 'p1', address: 'x' }, organization: { id: 'o1', name: null }, classifier: null,
    }

    it('creates a ticket for the unit, then uploads files linked to it', async () => {
        const { condo, calls } = client({
            createTicket: TICKET,
            createTicketFile: (_v: unknown, call: { fileCount: number }) => ({ id: `f${call.fileCount}`, file: { id: 'x', originalFilename: 'leak.jpg', mimetype: 'image/jpeg', publicUrl: 'https://f/x' }, ticket: { id: 't1' } }),
        })
        const unit = { organization: { id: 'o1', name: null }, property: { id: 'p1', address: null }, unitName: 'A-101', unitType: 'flat' as const }
        const res = await condo.createTicket({ unit, details: 'Leak in bathroom', classifierId: 'c1', files: [{ file: new Blob(['jpg']), name: 'leak.jpg' }] })
        expect(res.ticket.id).toBe('t1')
        expect(res.files).toHaveLength(1)
        expect(calls[0].variables.data).toMatchObject({
            organization: { connect: { id: 'o1' } }, property: { connect: { id: 'p1' } }, unitName: 'A-101', unitType: 'flat',
            details: 'Leak in bathroom', source: { connect: { id: TICKET_SOURCE_MOBILE_APP_RESIDENT } }, classifier: { connect: { id: 'c1' } },
        })
        expect(calls[1].multipart).toBe(true)
        expect(calls[1].fileCount).toBe(1)
        expect(calls[1].variables.data).toMatchObject({ ticket: { connect: { id: 't1' } }, organization: { connect: { id: 'o1' } } })
    })

    it('refuses a unit without organization or property', async () => {
        const { condo } = client({})
        await expect(condo.createTicket({ unit: { organization: null, property: null, unitName: 'A', unitType: 'flat' }, details: 'x' })).rejects.toThrow(/organization/)
    })

    it('lists tickets and resident comments, adds a comment with a file', async () => {
        const comment = { id: 'c1', content: 'Plumber coming', type: 'resident', createdAt: 'z', user: { id: 'u2', name: 'Staff', type: 'staff' }, ticket: { id: 't1' } }
        const { condo, calls } = client({
            allTickets: [TICKET], Ticket: TICKET, allTicketComments: [comment], createTicketComment: comment,
            createTicketCommentFile: { id: 'cf1', file: null }, allTicketClassifiers: [],
        })
        expect(await condo.listMyTickets()).toHaveLength(1)
        expect((await condo.getTicket('t1'))?.number).toBe(7)
        expect(await condo.listTicketComments('t1')).toEqual([comment])
        expect(calls[2].variables.where).toEqual({ ticket: { id: 't1' }, type: 'resident', deletedAt: null })
        await condo.addTicketComment({ ticketId: 't1', content: 'Thanks', files: [{ file: new Blob(['a']) }] })
        expect(calls[3].variables.data).toMatchObject({ type: 'resident', content: 'Thanks', ticket: { connect: { id: 't1' } } })
        expect(calls[4].rootField).toBe('createTicketCommentFile')
        expect(calls[4].variables.data).toMatchObject({ ticketComment: { connect: { id: 'c1' } } })
        expect(await condo.listTicketClassifiers()).toEqual([])
    })
})

describe('news', () => {
    it('lists published news with read flags and marks one read', async () => {
        const news = [
            { id: 'n1', number: 1, title: 'Water cut', body: 'Tue 10–12', type: 'emergency', sentAt: 's', publishedAt: 'p', validBefore: null, organization: { id: 'o1', name: null } },
            { id: 'n2', number: 2, title: 'AGM', body: 'Sunday', type: 'common', sentAt: 's', publishedAt: 'p', validBefore: null, organization: { id: 'o1', name: null } },
        ]
        const { condo, calls } = client({
            authenticatedUser: USER, allNewsItems: news, allNewsItemUserReads: [{ id: 'r', newsItem: { id: 'n2' } }],
            createNewsItemUserRead: { id: 'r2', newsItem: { id: 'n1' } },
        })
        const list = await condo.listNews()
        expect(list.map(n => [n.id, n.isRead])).toEqual([['n1', false], ['n2', true]])
        expect(calls.find(c => c.rootField === 'allNewsItems')?.variables.where).toEqual({ isPublished: true, sentAt_not: null, deletedAt: null })
        await condo.markNewsRead('n1')
        expect(calls[calls.length - 1].variables.data).toMatchObject({ newsItem: { connect: { id: 'n1' } }, user: { connect: { id: 'u1' } } })
    })
})

describe('devices', () => {
    it('syncs the device with a push token for Condo push', async () => {
        const { condo, calls } = client({ syncRemoteClient: { id: 'rc1', deviceId: 'd1', appId: 'app', devicePlatform: 'ios' } })
        await condo.syncDevice({ appId: 'in.lampost.resident', deviceId: 'd1', deviceKey: 'k1', platform: 'ios', pushToken: 'apns-token' })
        expect(calls[0].variables.data).toMatchObject({
            appId: 'in.lampost.resident', deviceId: 'd1', deviceKey: 'k1', devicePlatform: 'ios', pushType: 'default',
            pushTokens: [{ token: 'apns-token', transport: 'apple', isPush: true, isVoIP: false }],
        })
    })
})
