// Condo back-office features used by the Resident app: complaints (tickets),
// notices (news items) and household members. These come from Condo's own GraphQL
// API through W3's packages/condo-client. Until that client is wired in, the
// MockCondoService below returns SAMPLE DATA, and screens show a "sample data" banner
// whenever `isMock` is true.
//
// Seam: implement CondoService with packages/condo-client and return it from
// createCondoService() when CONDO_URL is set.

import { CONDO_URL, USE_CONDO_AUTH } from './config'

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
    createTicket (input: NewTicketInput): Promise<CondoTicket>
    addTicketComment (ticketId: string, text: string): Promise<void>
    listNotices (propertyId?: string | null): Promise<CondoNotice[]>
    listHousehold (unitName: string): Promise<HouseholdMember[]>
}

/**
 * Real phone sign-in via Condo. Returns a Condo token, which the app exchanges with
 * the Gate service through authenticateWithCondoToken. Implemented by W3's client.
 */
export interface CondoAuth {
    startPhoneVerification (phone: string): Promise<{ actionToken: string }>
    confirmCode (actionToken: string, code: string): Promise<{ condoToken: string }>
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

    async listHousehold (): Promise<HouseholdMember[]> {
        return [{ id: 'sample-h1', name: 'You', role: 'owner' }]
    }
}

let service: CondoService | null = null

export function createCondoService (): CondoService {
    if (service) return service
    // When packages/condo-client lands: if (CONDO_URL) service = new CondoClientService(CONDO_URL, ...)
    service = new MockCondoService()
    return service
}

/** Returns the real Condo sign-in when enabled and available, otherwise null (demo sign-in is used). */
export function createCondoAuth (): CondoAuth | null {
    if (!USE_CONDO_AUTH || !CONDO_URL) return null
    // Wire W3's client here: return new CondoClientAuth(CONDO_URL)
    return null
}
