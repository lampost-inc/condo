// The Condo seam (condo.ts + condoLink.ts) against a fake Condo GraphQL endpoint.
// The fake answers by operation name, records every request, and checks auth headers,
// so these tests cover the real packages/condo-client code path end to end.

import { CondoClientAuth, CondoClientService, createCondoAuth, createCondoService, normalisePhone, resetCondoForTests } from '../condo'
import { configureCondoLink, getCondoClient, getCondoToken, getDeviceKey, setCaptchaProvider, syncCondoDevice } from '../condoLink'

import type { CondoClient } from '@society/condo-client'

type Call = { op: string, variables: Record<string, unknown>, auth: string | null }

function memStore () {
    const m = new Map<string, string>()
    return {
        m,
        getItemAsync: async (k: string) => m.get(k) ?? null,
        setItemAsync: async (k: string, v: string) => { m.set(k, v) },
        deleteItemAsync: async (k: string) => { m.delete(k) },
    }
}

const USER = { id: 'u-1', name: 'Asha Patel', phone: '+919825000001', email: null, type: 'resident', isPhoneVerified: true }
const UNIT = {
    id: 'r-1', unitName: 'A-101', unitType: 'flat', address: 'Green Park, Tower A',
    organization: { id: 'org-1', name: 'Green Park RWA' }, property: { id: 'prop-1', address: 'Green Park' },
}
const TICKET = (id: string, statusType: string, unitName = 'A-101') => ({
    id, number: 1042, details: 'Kitchen tap leaking\nDrips all night', createdAt: '2026-12-13T10:00:00Z', updatedAt: '2026-12-13T12:00:00Z',
    unitName, unitType: 'flat', sectionName: null, floorName: null, isResidentTicket: true, canReadByResident: true, deadline: null,
    status: { id: 's', name: 'x', type: statusType }, property: { id: 'prop-1', address: 'Green Park' },
    organization: { id: 'org-1', name: 'Green Park RWA' },
    classifier: { id: 'cl-1', place: { id: 'p', name: 'Flat' }, category: { id: 'c', name: 'Plumbing' }, problem: null },
})

function fakeCondo (overrides: Record<string, (v: Record<string, unknown>) => unknown> = {}) {
    const calls: Call[] = []
    const answers: Record<string, (v: Record<string, unknown>) => unknown> = {
        startConfirmPhoneAction: () => ({ result: { token: 'confirm-1' } }),
        completeConfirmPhoneAction: (v) => {
            if ((v.data as { smsCode: number }).smsCode !== 1234) {
                return { __errors: [{ message: 'mismatch', extensions: { code: 'BAD_USER_INPUT', type: 'SMS_CODE_MISMATCH' } }] }
            }
            return { result: { status: 'ok' } }
        },
        signinResidentUser: () => ({ result: { token: 'condo-session-1', user: USER } }),
        authenticatedUser: () => ({ user: USER }),
        allResidents: () => ({ objs: [UNIT] }),
        allTickets: () => ({ objs: [TICKET('t-1', 'processing'), TICKET('t-2', 'canceled', 'B-102')] }),
        getTicket: () => ({ obj: TICKET('t-1', 'new_or_reopened') }),
        allTicketFiles: () => ({ objs: [{ id: 'f-1', file: { id: 'x', originalFilename: 'a.jpg', mimetype: 'image/jpeg', publicUrl: 'https://condo/files/a.jpg' } }] }),
        allTicketComments: () => ({
            objs: [
                { id: 'c-2', content: 'Thanks', type: 'resident', createdAt: '2026-12-13T13:00:00Z', user: { id: 'u-1', name: 'Asha Patel', type: 'resident' }, ticket: { id: 't-1' } },
                { id: 'c-1', content: 'Plumber visits at 10', type: 'organization', createdAt: '2026-12-13T12:00:00Z', user: { id: 'u-9', name: 'Desk', type: 'staff' }, ticket: { id: 't-1' } },
            ],
        }),
        allTicketClassifiers: () => ({ objs: [{ id: 'cl-plumb', place: null, category: { id: 'c', name: 'Plumbing' }, problem: null }] }),
        createTicket: () => ({ obj: TICKET('t-9', 'new_or_reopened') }),
        createTicketFile: () => ({ obj: { id: 'tf-1', file: { id: 'x', originalFilename: 'p.jpg', mimetype: 'image/jpeg', publicUrl: 'https://condo/files/p.jpg' } } }),
        createTicketComment: () => ({ obj: { id: 'c-3', content: 'ok', type: 'resident', createdAt: '2026-12-13T14:00:00Z', user: null, ticket: { id: 't-1' } } }),
        allNewsItems: () => ({
            objs: [
                { id: 'n-1', number: 1, title: 'Water off Saturday', body: 'Tank cleaning', type: 'common', sentAt: '2026-12-13T08:00:00Z', publishedAt: null, validBefore: null, organization: null },
                { id: 'n-2', number: 2, title: 'Lift B closed', body: 'Inspection', type: 'emergency', sentAt: null, publishedAt: '2026-12-12T08:00:00Z', validBefore: null, organization: null },
            ],
        }),
        allNewsItemUserReads: () => ({ objs: [{ id: 'rd-1', newsItem: { id: 'n-2' } }] }),
        createNewsItemUserRead: () => ({ obj: { id: 'rd-2' } }),
        syncRemoteClient: () => ({ obj: { id: 'rc-1' } }),
        ...overrides,
    }
    const fetch = jest.fn(async (_url: string, init: { headers: Record<string, string>, body: unknown }) => {
        let query: string
        let variables: Record<string, unknown>
        if (typeof init.body === 'string') {
            ({ query, variables } = JSON.parse(init.body))
        } else {
            // multipart upload: operations part carries query + variables
            const form = init.body as { _parts?: Array<[string, unknown]>, get?: (k: string) => unknown }
            const ops = form.get ? form.get('operations') : form._parts?.find(p => p[0] === 'operations')?.[1]
            ;({ query, variables } = JSON.parse(String(ops)))
        }
        const op = /(?:query|mutation)\s+(\w+)/.exec(query)?.[1] ?? 'unknown'
        calls.push({ op, variables, auth: init.headers.Authorization ?? null })
        const answer = answers[op]
        if (!answer) return { ok: true, status: 200, json: async () => ({ errors: [{ message: `no fake for ${op}` }] }) }
        const data = answer(variables) as Record<string, unknown>
        if (data && '__errors' in data) return { ok: true, status: 200, json: async () => ({ data: null, errors: data.__errors }) }
        return { ok: true, status: 200, json: async () => ({ data }) }
    })
    return { fetch, calls }
}

let store: ReturnType<typeof memStore>
let fake: ReturnType<typeof fakeCondo>

async function client (): Promise<CondoClient> {
    const c = await getCondoClient()
    if (!c) throw new Error('expected a Condo client')
    return c
}

beforeEach(() => {
    store = memStore()
    fake = fakeCondo()
    configureCondoLink({ store, fetch: fake.fetch as never, url: 'https://condo.test/admin/api' })
    resetCondoForTests()
    setCaptchaProvider(async () => 'captcha-disabled')
})

afterAll(() => {
    configureCondoLink({ url: '' })
    resetCondoForTests()
})

describe('phone sign-in through Condo', () => {
    it('runs start → complete → signinResidentUser and stores the Condo session token', async () => {
        const auth = new CondoClientAuth(await client())
        const { actionToken } = await auth.startPhoneVerification('98250 00001')
        expect(actionToken).toBe('confirm-1')
        const { condoToken } = await auth.confirmCode(actionToken, '1234')
        expect(condoToken).toBe('condo-session-1')
        expect(await getCondoToken()).toBe('condo-session-1')

        expect(fake.calls.map(c => c.op)).toEqual(['startConfirmPhoneAction', 'completeConfirmPhoneAction', 'signinResidentUser'])
        const start = fake.calls[0].variables.data as Record<string, unknown>
        expect(start).toMatchObject({ phone: '+919825000001', captcha: 'captcha-disabled', dv: 1 })
        expect((start.sender as { fingerprint: string }).fingerprint).toMatch(/^[a-z0-9]{24}$/)
        // sign-in calls go without a bearer token
        expect(fake.calls.every(c => c.auth === null)).toBe(true)
    })

    it('uses the captcha provider for every step', async () => {
        const seen: string[] = []
        setCaptchaProvider(async (action) => { seen.push(action); return `hc-${action}` })
        const auth = new CondoClientAuth(await client())
        const { actionToken } = await auth.startPhoneVerification('+919825000001')
        await auth.confirmCode(actionToken, '1234')
        expect(seen).toEqual(['start', 'complete'])
        expect((fake.calls[1].variables.data as { captcha: string }).captcha).toBe('hc-complete')
    })

    it('turns a wrong SMS code into a readable error and stores nothing', async () => {
        const auth = new CondoClientAuth(await client())
        await expect(auth.confirmCode('confirm-1', '9999')).rejects.toThrow('That code is not right')
        expect(await getCondoToken()).toBeNull()
    })

    it('sign-out forgets the Condo token', async () => {
        const auth = new CondoClientAuth(await client())
        await auth.confirmCode('confirm-1', '1234')
        await auth.signOut()
        expect(await getCondoToken()).toBeNull()
    })
})

describe('tickets and notices from Condo', () => {
    beforeEach(async () => { store.m.set('society.condo.token.resident', 'condo-session-1') })

    it('lists tickets for the active flat with mapped statuses, sending the Condo bearer token', async () => {
        const svc = new CondoClientService(await client())
        const list = await svc.listTickets('A-101')
        expect(list).toHaveLength(1)
        expect(list[0]).toMatchObject({ id: 't-1', title: 'Kitchen tap leaking', status: 'in_progress', category: 'Plumbing' })
        expect(fake.calls.find(c => c.op === 'allTickets')?.auth).toBe('Bearer condo-session-1')
    })

    it('loads one ticket with photos and comments in time order', async () => {
        const svc = new CondoClientService(await client())
        const t = await svc.getTicket('t-1')
        expect(t?.status).toBe('new')
        expect(t?.photoUrls).toEqual(['https://condo/files/a.jpg'])
        expect(t?.comments.map(c => [c.author, c.fromStaff])).toEqual([['Desk', true], ['You', false]])
    })

    it('creates a ticket on the matching Condo unit with the classifier and photos', async () => {
        const svc = new CondoClientService(await client())
        const t = await svc.createTicket({
            unitName: 'A-101', propertyId: 'prop-1', category: 'Plumbing', details: 'Tap leaking',
            photos: [{ uri: 'file:///p.jpg', name: 'p.jpg', type: 'image/jpeg' }],
        })
        expect(t.id).toBe('t-9')
        const create = fake.calls.find(c => c.op === 'createTicket')?.variables.data as Record<string, unknown>
        expect(create).toMatchObject({
            organization: { connect: { id: 'org-1' } }, property: { connect: { id: 'prop-1' } }, unitName: 'A-101',
            classifier: { connect: { id: 'cl-plumb' } }, details: 'Tap leaking',
        })
        expect(fake.calls.filter(c => c.op === 'createTicketFile')).toHaveLength(1)
    })

    it('prefixes the category when Condo has no matching classifier', async () => {
        const svc = new CondoClientService(await client())
        await svc.createTicket({ unitName: 'A-101', category: 'Lift', details: 'Lift stuck', photos: [] })
        const create = fake.calls.find(c => c.op === 'createTicket')?.variables.data as Record<string, unknown>
        expect(create.details).toBe('[Lift] Lift stuck')
        expect(create.classifier).toBeUndefined()
    })

    it('refuses a flat the Condo account is not linked to', async () => {
        const svc = new CondoClientService(await client())
        await expect(svc.createTicket({ unitName: 'Z-999', category: 'Other', details: 'Broken', photos: [] }))
            .rejects.toThrow('not linked to Z-999')
    })

    it('adds a comment', async () => {
        const svc = new CondoClientService(await client())
        await svc.addTicketComment('t-1', 'Any update?')
        const c = fake.calls.find(x => x.op === 'createTicketComment')?.variables.data as Record<string, unknown>
        expect(c).toMatchObject({ ticket: { connect: { id: 't-1' } }, content: 'Any update?' })
    })

    it('lists notices with read flags and marks one read', async () => {
        const svc = new CondoClientService(await client())
        const notices = await svc.listNotices()
        expect(notices).toEqual([
            expect.objectContaining({ id: 'n-1', type: 'common', isRead: false, sentAt: '2026-12-13T08:00:00Z' }),
            expect.objectContaining({ id: 'n-2', type: 'emergency', isRead: true, sentAt: '2026-12-12T08:00:00Z' }),
        ])
        await svc.markNoticeRead('n-1')
        const read = fake.calls.find(c => c.op === 'createNewsItemUserRead')?.variables.data as Record<string, unknown>
        expect(read).toMatchObject({ newsItem: { connect: { id: 'n-1' } }, user: { connect: { id: 'u-1' } } })
    })
})

describe('Condo push registration', () => {
    it('does nothing before the user signed in through Condo', async () => {
        expect(await syncCondoDevice('fcm-token', 'android')).toBe(false)
        expect(fake.calls).toHaveLength(0)
    })

    it('syncs the device with a stable secret deviceKey', async () => {
        store.m.set('society.condo.token.resident', 'condo-session-1')
        expect(await syncCondoDevice('fcm-token', 'android')).toBe(true)
        expect(await syncCondoDevice('fcm-token-2', 'android')).toBe(true)
        const syncs = fake.calls.filter(c => c.op === 'syncRemoteClient').map(c => c.variables.data as Record<string, unknown>)
        expect(syncs).toHaveLength(2)
        expect(syncs[0].deviceKey).toBe(await getDeviceKey())
        expect(syncs[1].deviceKey).toBe(syncs[0].deviceKey)
        expect(syncs[0].deviceId).toBe(syncs[1].deviceId)
        expect(syncs[0]).toMatchObject({ appId: 'com.lampost.society.resident', devicePlatform: 'android' })
        expect((syncs[1].pushTokens as Array<{ token: string, transport: string }>)[0]).toMatchObject({ token: 'fcm-token-2', transport: 'firebase' })
    })
})

describe('choosing real Condo or demo', () => {
    it('uses Condo when a Condo URL is set', () => {
        expect(createCondoAuth().isMock).toBe(false)
        expect(createCondoService().isMock).toBe(false)
    })

    it('falls back to the marked sample data without a Condo URL', () => {
        configureCondoLink({ url: '' })
        resetCondoForTests()
        expect(createCondoAuth().isMock).toBe(true)
        expect(createCondoService().isMock).toBe(true)
    })

    it('normalises Indian phone numbers', () => {
        expect(normalisePhone('98250 00001')).toBe('+919825000001')
        expect(normalisePhone('+91 98250-00001')).toBe('+919825000001')
        expect(normalisePhone('919825000001')).toBe('+919825000001')
    })
})
