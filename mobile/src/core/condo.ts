// Condo back-office features used by the Resident app: complaints (tickets),
// notices (news items), household members and real phone sign-in. With a Condo URL
// (EXPO_PUBLIC_CONDO_URL) they go to Condo's own GraphQL API through
// packages/condo-client (CondoClientService / CondoClientAuth below). Without one, or
// in demo mode (EXPO_PUBLIC_DEMO_LOGIN=true), the Mock* classes return SAMPLE DATA and
// screens show a "sample data" banner whenever `isMock` is true.

import { CondoGraphQLError } from '@society/condo-client'

import { condoUrl, getCaptchaToken, getCondoClient, getCondoToken, setCondoToken } from './condoLink'
import { DEMO_LOGIN } from './config'

import type { CondoClient, ResidentUnit, Ticket, TicketComment } from '@society/condo-client'

export type TicketStatus = 'new' | 'in_progress' | 'completed' | 'closed'

export interface CondoTicket {
    id: string
    number: number
    title: string
    details: string
    status: TicketStatus
    category: string
    createdAt: string
    updatedAt: string
    photoUrls: string[]
    comments: Array<{ id: string, author: string, text: string, createdAt: string, fromStaff: boolean }>
}

export interface CondoNotice {
    id: string
    title: string
    body: string
    type: 'common' | 'emergency'
    sentAt: string
    isRead?: boolean
}

export interface HouseholdMember { id: string, name: string, phone?: string, role: 'owner' | 'family' | 'tenant' }

export interface NewTicketInput {
    unitName: string
    propertyId?: string | null
    category: string
    details: string
    photos: Array<{ uri: string, name: string, type: string }>
}

export interface CondoService {
    readonly isMock: boolean
    listTickets (unitName: string): Promise<CondoTicket[]>
    /** One ticket with its photos and comments. */
    getTicket (ticketId: string): Promise<CondoTicket | null>
    createTicket (input: NewTicketInput): Promise<CondoTicket>
    addTicketComment (ticketId: string, text: string): Promise<void>
    listNotices (propertyId?: string | null): Promise<CondoNotice[]>
    markNoticeRead (noticeId: string): Promise<void>
    listHousehold (unitName: string): Promise<HouseholdMember[]>
}

/**
 * Real phone sign-in via Condo. Returns a Condo token, which the app exchanges with
 * the Gate service through authenticateWithCondoToken. Implemented by W3's client.
 */
export interface CondoAuth {
    readonly isMock: boolean
    startPhoneVerification (phone: string): Promise<{ actionToken: string }>
    confirmCode (actionToken: string, code: string): Promise<{ condoToken: string }>
    resendCode? (actionToken: string): Promise<void>
    /** Forget the Condo session (sign-out). */
    signOut (): Promise<void>
}

export const TICKET_CATEGORIES = ['Plumbing', 'Electrical', 'Lift', 'Cleaning', 'Security', 'Parking', 'Water supply', 'Other']

const now = Date.now()
const iso = (minsAgo: number) => new Date(now - minsAgo * 60000).toISOString()

/** SAMPLE DATA ONLY. Shown with a banner until the Condo client is connected. */
export class MockCondoService implements CondoService {
    readonly isMock = true
    private tickets: CondoTicket[] = [
        {
            id: 'sample-t1', number: 1042, title: 'Kitchen tap leaking', details: 'Water drips from the kitchen tap all night.',
            status: 'in_progress', category: 'Plumbing', createdAt: iso(60 * 26), updatedAt: iso(90), photoUrls: [],
            comments: [{ id: 'c1', author: 'Maintenance desk', text: 'Plumber visits tomorrow 10–12.', createdAt: iso(90), fromStaff: true }],
        },
        {
            id: 'sample-t2', number: 1017, title: 'Corridor light not working', details: 'Third floor corridor, near the lift.',
            status: 'completed', category: 'Electrical', createdAt: iso(60 * 24 * 6), updatedAt: iso(60 * 24 * 4), photoUrls: [], comments: [],
        },
    ]

    private notices: CondoNotice[] = [
        { id: 'sample-n1', title: 'Water tank cleaning on Saturday', body: 'Water supply will be off from 10 am to 2 pm on Saturday while the tanks are cleaned.', type: 'common', sentAt: iso(180) },
        { id: 'sample-n2', title: 'Lift B under maintenance', body: 'Lift B is closed today for its annual inspection. Please use lift A.', type: 'emergency', sentAt: iso(60 * 20) },
        { id: 'sample-n3', title: 'Annual general meeting', body: 'The AGM is on the 28th at 6 pm in the clubhouse.', type: 'common', sentAt: iso(60 * 24 * 3) },
    ]

    async listTickets (): Promise<CondoTicket[]> { return this.tickets.slice() }

    async getTicket (ticketId: string): Promise<CondoTicket | null> { return this.tickets.find(t => t.id === ticketId) ?? null }

    async createTicket (input: NewTicketInput): Promise<CondoTicket> {
        const t: CondoTicket = {
            id: `sample-t${Date.now()}`, number: 1100 + this.tickets.length, title: input.details.split('\n')[0].slice(0, 60),
            details: input.details, status: 'new', category: input.category, createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(), photoUrls: input.photos.map(p => p.uri), comments: [],
        }
        this.tickets.unshift(t)
        return t
    }

    async addTicketComment (ticketId: string, text: string): Promise<void> {
        const t = this.tickets.find(x => x.id === ticketId)
        t?.comments.push({ id: `c${Date.now()}`, author: 'You', text, createdAt: new Date().toISOString(), fromStaff: false })
    }

    async listNotices (): Promise<CondoNotice[]> { return this.notices.slice() }

    async markNoticeRead (noticeId: string): Promise<void> {
        const n = this.notices.find(x => x.id === noticeId)
        if (n) n.isRead = true
    }

    async listHousehold (): Promise<HouseholdMember[]> {
        return [{ id: 'sample-h1', name: 'You', role: 'owner' }]
    }
}

/**
 * DEV/MOCK ONLY. Mirrors the mock server's sign-in (contracts/mock-server/README.md):
 * phone +91982500000N with SMS code 000000 becomes Condo token demo-resident-N.
 */
export class MockCondoAuth implements CondoAuth {
    readonly isMock = true

    async startPhoneVerification (phone: string): Promise<{ actionToken: string }> {
        const digits = phone.replace(/\D/g, '')
        if (digits.length < 10) throw new Error('Enter the full phone number with country code.')
        return { actionToken: `mock-action:${digits}` }
    }

    async confirmCode (actionToken: string, code: string): Promise<{ condoToken: string }> {
        if (code !== '000000') throw new Error('That code is not right. In demo mode the code is 000000.')
        const digits = actionToken.replace('mock-action:', '')
        const n = Number(digits.slice(-1)) || 1
        return { condoToken: `demo-resident-${n}` }
    }

    async signOut (): Promise<void> { /* nothing stored */ }
}

// ---------------------------------------------------------------- real Condo

/** Condo ticket status types → the app's four states. */
function mapStatus (type: string | null | undefined): TicketStatus {
    switch (type) {
        case 'new_or_reopened': return 'new'
        case 'processing': case 'deferred': return 'in_progress'
        case 'completed': return 'completed'
        default: return 'closed' // closed, canceled
    }
}

function firstLine (text: string): string {
    const line = (text || '').split('\n')[0].trim()
    return line.length > 60 ? `${line.slice(0, 57)}…` : line
}

function toTicket (t: Ticket, extra: { photoUrls?: string[], comments?: TicketComment[], myUserId?: string | null } = {}): CondoTicket {
    return {
        id: t.id,
        number: t.number ?? 0,
        title: firstLine(t.details),
        details: t.details,
        status: mapStatus(t.status?.type),
        category: t.classifier?.category?.name ?? t.classifier?.place?.name ?? 'Other',
        createdAt: t.createdAt,
        updatedAt: t.updatedAt ?? t.createdAt,
        photoUrls: extra.photoUrls ?? [],
        comments: (extra.comments ?? []).map(c => ({
            id: c.id,
            author: c.user?.id && c.user.id === extra.myUserId ? 'You' : (c.user?.name ?? (c.type === 'organization' ? 'Management' : 'Resident')),
            text: c.content ?? '',
            createdAt: c.createdAt,
            fromStaff: c.user?.type === 'staff' || (c.type === 'organization' && c.user?.id !== extra.myUserId),
        })).sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
    }
}

/** Condo's API through packages/condo-client. */
export class CondoClientService implements CondoService {
    readonly isMock = false
    private units: ResidentUnit[] | null = null
    private myUserId: string | null | undefined

    constructor (private readonly condo: CondoClient) {}

    private async unitFor (unitName: string, propertyId?: string | null): Promise<ResidentUnit> {
        if (!this.units) this.units = await this.condo.getResidentUnits()
        const match = this.units.find(u => u.unitName === unitName && (!propertyId || u.property?.id === propertyId))
            ?? this.units.find(u => u.unitName === unitName)
        if (!match) throw new Error(`Your Condo account is not linked to ${unitName} yet. Ask the office to add you.`)
        return match
    }

    private async me (): Promise<string | null> {
        if (this.myUserId === undefined) this.myUserId = (await this.condo.getCurrentUser())?.id ?? null
        return this.myUserId
    }

    async listTickets (unitName: string): Promise<CondoTicket[]> {
        const all = await this.condo.listMyTickets({ first: 50 })
        return all.filter(t => !unitName || t.unitName === unitName).map(t => toTicket(t))
    }

    async getTicket (ticketId: string): Promise<CondoTicket | null> {
        const t = await this.condo.getTicket(ticketId)
        if (!t) return null
        const [files, comments, myUserId] = await Promise.all([
            this.condo.listTicketFiles(ticketId),
            this.condo.listTicketComments(ticketId),
            this.me(),
        ])
        const photoUrls = files.map(f => f.file?.publicUrl).filter((u): u is string => !!u)
        return toTicket(t, { photoUrls, comments, myUserId })
    }

    async createTicket (input: NewTicketInput): Promise<CondoTicket> {
        const unit = await this.unitFor(input.unitName, input.propertyId)
        // Match the picked category to one of Condo's classifiers by name; otherwise send
        // the category as the first line so the office still sees it.
        let classifierId: string | undefined
        try {
            const classifiers = await this.condo.listTicketClassifiers()
            const wanted = input.category.toLowerCase()
            classifierId = classifiers.find(c => c.category?.name?.toLowerCase() === wanted)?.id
        } catch { /* classifiers are optional */ }
        const details = classifierId ? input.details : `[${input.category}] ${input.details}`
        const { ticket, files } = await this.condo.createTicket({
            unit, details, classifierId,
            files: input.photos.map(p => ({ file: { uri: p.uri, name: p.name, type: p.type }, name: p.name })),
        })
        return toTicket(ticket, { photoUrls: files.map(f => f.file?.publicUrl).filter((u): u is string => !!u) })
    }

    async addTicketComment (ticketId: string, text: string): Promise<void> {
        await this.condo.addTicketComment({ ticketId, content: text })
    }

    async listNotices (): Promise<CondoNotice[]> {
        const items = await this.condo.listNews({ first: 50 })
        return items.map(n => ({
            id: n.id,
            title: n.title ?? '',
            body: n.body ?? '',
            type: n.type === 'emergency' ? 'emergency' : 'common',
            sentAt: n.sentAt ?? n.publishedAt ?? new Date().toISOString(),
            isRead: n.isRead,
        }))
    }

    async markNoticeRead (noticeId: string): Promise<void> {
        await this.condo.markNewsRead(noticeId)
    }

    /** Condo has no resident-side household list; show the signed-in user. Invites need Condo's invitation API. */
    async listHousehold (): Promise<HouseholdMember[]> {
        const u = await this.condo.getCurrentUser()
        return u ? [{ id: u.id, name: u.name ?? 'You', phone: u.phone ?? undefined, role: 'owner' }] : []
    }
}

/** Readable message for Condo's sign-in errors. */
function signInError (err: unknown): Error {
    if (err instanceof CondoGraphQLError) {
        if (err.hasType('SMS_CODE_MISMATCH')) return new Error('That code is not right. Check the SMS and try again.')
        if (err.hasType('SMS_CODE_EXPIRED')) return new Error('The code has expired. Ask for a new one.')
        if (err.hasType('TOO_MANY_REQUESTS')) return new Error('Too many tries. Wait a minute and try again.')
        if (err.messageForUser) return new Error(err.messageForUser)
    }
    return err instanceof Error ? err : new Error(String(err))
}

/**
 * Real phone + SMS sign-in through Condo:
 * startConfirmPhoneAction → completeConfirmPhoneAction → signinResidentUser.
 * The Condo session token is stored (condoLink) for tickets and notices, and returned
 * so the app can exchange it with the Gate service.
 */
export class CondoClientAuth implements CondoAuth {
    readonly isMock = false

    constructor (private readonly condo: CondoClient) {}

    async startPhoneVerification (phone: string): Promise<{ actionToken: string }> {
        const e164 = normalisePhone(phone)
        try {
            const actionToken = await this.condo.startPhoneConfirmation(e164, await getCaptchaToken('start'))
            return { actionToken }
        } catch (err) { throw signInError(err) }
    }

    async resendCode (actionToken: string): Promise<void> {
        try { await this.condo.resendSmsCode(actionToken, await getCaptchaToken('resend')) } catch (err) { throw signInError(err) }
    }

    async confirmCode (actionToken: string, code: string): Promise<{ condoToken: string }> {
        try {
            await this.condo.completePhoneConfirmation(actionToken, code, await getCaptchaToken('complete'))
            const { token } = await this.condo.signInResident(actionToken)
            await setCondoToken(token)
            return { condoToken: token }
        } catch (err) { throw signInError(err) }
    }

    async signOut (): Promise<void> { await setCondoToken(null) }
}

/** '+91 98250 00001' / '9825000001' → '+919825000001' (India default for 10-digit numbers). */
export function normalisePhone (input: string): string {
    const trimmed = input.trim()
    const digits = trimmed.replace(/\D/g, '')
    if (trimmed.startsWith('+')) return `+${digits}`
    if (digits.length === 10) return `+91${digits}`
    if (digits.length === 12 && digits.startsWith('91')) return `+${digits}`
    return `+${digits}`
}

// ---------------------------------------------------------------- factories

let service: CondoService | null = null
let auth: CondoAuth | null = null

/** Tests: forget the cached service/auth after reconfiguring condoLink. */
export function resetCondoForTests (): void { service = null; auth = null }

/**
 * Lazily resolves the Condo client. Screens call createCondoService() synchronously, so the
 * real service is wrapped in a proxy that awaits the client on first use.
 */
class LazyCondoService implements CondoService {
    readonly isMock = false
    private real: Promise<CondoService>
    constructor (client: Promise<CondoClient | null>) {
        this.real = client.then(c => (c ? new CondoClientService(c) : new MockCondoService()))
    }
    listTickets (u: string) { return this.real.then(r => r.listTickets(u)) }
    getTicket (id: string) { return this.real.then(r => r.getTicket(id)) }
    createTicket (i: NewTicketInput) { return this.real.then(r => r.createTicket(i)) }
    addTicketComment (id: string, t: string) { return this.real.then(r => r.addTicketComment(id, t)) }
    listNotices (p?: string | null) { return this.real.then(r => r.listNotices(p)) }
    markNoticeRead (id: string) { return this.real.then(r => r.markNoticeRead(id)) }
    listHousehold (u: string) { return this.real.then(r => r.listHousehold(u)) }
}

/** Real Condo data when a Condo URL is set and the user signed in through Condo; sample data otherwise. */
export function createCondoService (): CondoService {
    if (service) return service
    service = shouldUseRealCondo() ? new LazyCondoService(getCondoClient()) : new MockCondoService()
    return service
}

class LazyCondoAuth implements CondoAuth {
    readonly isMock = false
    private real: Promise<CondoAuth>
    constructor (client: Promise<CondoClient | null>) {
        this.real = client.then(c => (c ? new CondoClientAuth(c) : new MockCondoAuth()))
    }
    startPhoneVerification (p: string) { return this.real.then(r => r.startPhoneVerification(p)) }
    confirmCode (a: string, c: string) { return this.real.then(r => r.confirmCode(a, c)) }
    resendCode (a: string) { return this.real.then(r => r.resendCode?.(a) ?? undefined) }
    signOut () { return this.real.then(r => r.signOut()) }
}

/**
 * Phone + SMS sign-in. Real Condo sign-in when a Condo URL is set, unless demo mode
 * (EXPO_PUBLIC_DEMO_LOGIN=true). Without a Condo URL there is nothing real to call, so the
 * dev/mock sign-in (code 000000, matching contracts/mock-server) is used.
 */
export function createCondoAuth (): CondoAuth {
    if (auth) return auth
    auth = shouldUseRealCondo() ? new LazyCondoAuth(getCondoClient()) : new MockCondoAuth()
    return auth
}

function shouldUseRealCondo (): boolean {
    return !DEMO_LOGIN && hasCondoUrl()
}

function hasCondoUrl (): boolean {
    return !!condoUrl()
}

/** True when the stored Condo session exists (tickets/notices can load). */
export async function hasCondoSession (): Promise<boolean> { return !!(await getCondoToken()) }
