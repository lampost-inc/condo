import * as Q from './operations'

import type { GraphQLTransport, UploadFile } from './core'

/** Condo's id for the ticket source "Mobile app (resident)" (apps/condo/domains/ticket/constants/sources.js). */
export const TICKET_SOURCE_MOBILE_APP_RESIDENT = '830d1d89-2d17-4c5b-96d1-21b5cd01a6d3'

/** Role name (OrganizationEmployeeRole.name or nameNonLocalized) that marks a gate guard in Condo. */
export const GUARD_ROLE_NAME = 'Guard'

export type UserType = 'staff' | 'resident' | 'service'
export type UnitType = 'flat' | 'apartment' | 'parking' | 'commercial' | 'warehouse'
export type DevicePlatform = 'android' | 'ios' | 'web'
export type PushTransport = 'firebase' | 'apple' | 'huawei' | 'redstore' | 'webhook' | 'onesignal'

export type CondoUser = {
    id: string
    name: string | null
    phone: string | null
    email: string | null
    type: UserType
    isPhoneVerified: boolean | null
}

export type ResidentUnit = {
    residentId: string
    organization: { id: string, name: string | null } | null
    property: { id: string, address: string | null } | null
    address: string | null
    unitName: string | null
    unitType: UnitType | null
}

export type CondoFile = { id: string | null, originalFilename: string | null, mimetype: string | null, publicUrl: string | null }

export type Ticket = {
    id: string
    number: number | null
    details: string
    createdAt: string
    updatedAt: string | null
    unitName: string | null
    unitType: string | null
    sectionName: string | null
    floorName: string | null
    isResidentTicket: boolean | null
    canReadByResident: boolean | null
    deadline: string | null
    status: { id: string, name: string | null, type: string | null } | null
    property: { id: string, address: string | null } | null
    organization: { id: string, name: string | null } | null
    classifier: TicketClassifier | null
}

export type TicketClassifier = {
    id: string
    place: { id: string, name: string } | null
    category: { id: string, name: string } | null
    problem: { id: string, name: string } | null
}

export type TicketComment = {
    id: string
    content: string | null
    type: 'organization' | 'resident'
    createdAt: string
    user: { id: string, name: string | null, type: UserType | null } | null
    ticket: { id: string } | null
}

export type NewsItem = {
    id: string
    number: number | null
    title: string | null
    body: string | null
    type: 'common' | 'emergency' | null
    sentAt: string | null
    publishedAt: string | null
    validBefore: string | null
    organization: { id: string, name: string | null } | null
    /** Filled by listNews from the user's NewsItemUserRead records. */
    isRead?: boolean
}

export type UploadInput = { file: UploadFile, name?: string }

type Raw<T> = Record<string, T>

function connect (id: string) { return { connect: { id } } }

export function createApi (t: GraphQLTransport) {
    const base = () => ({ dv: 1, sender: t.sender })

    // ------------------------------------------------------------------ auth

    /**
     * Step 1: send an SMS code. Returns Condo's ConfirmPhoneAction token.
     * `captcha` is an hCaptcha response token; a Condo server with DISABLE_CAPTCHA=true accepts any string.
     * Phone in international format, e.g. +919876543210.
     */
    async function startPhoneConfirmation (phone: string, captcha: string): Promise<string> {
        const data = await t.request<{ result: { token: string } }>(Q.START_CONFIRM_PHONE_ACTION,
            { data: { ...base(), phone, captcha } }, { token: null })
        return data.result.token
    }

    async function resendSmsCode (confirmToken: string, captcha: string): Promise<void> {
        await t.request(Q.RESEND_CONFIRM_PHONE_ACTION_SMS, { data: { ...base(), token: confirmToken, captcha } }, { token: null })
    }

    /** Step 2: check the SMS code the user typed. Throws CondoGraphQLError (e.g. type SMS_CODE_MISMATCH) when wrong. */
    async function completePhoneConfirmation (confirmToken: string, smsCode: string | number, captcha: string): Promise<void> {
        await t.request(Q.COMPLETE_CONFIRM_PHONE_ACTION,
            { data: { ...base(), token: confirmToken, smsCode: Number(smsCode), captcha } }, { token: null })
    }

    async function getPhoneByConfirmToken (confirmToken: string, captcha: string): Promise<{ phone: string, isPhoneVerified: boolean }> {
        const data = await t.request<{ result: { phone: string, isPhoneVerified: boolean } }>(
            Q.GET_PHONE_BY_CONFIRM_PHONE_ACTION_TOKEN, { data: { token: confirmToken, captcha } }, { token: null })
        return data.result
    }

    /**
     * Step 3: sign in as a resident with the confirmed phone token. Condo creates the resident user
     * if the phone has no account yet. Returns the session token to use as the bearer token.
     */
    async function signInResident (confirmToken: string): Promise<{ token: string, user: CondoUser }> {
        const data = await t.request<{ result: { token: string, user: CondoUser } }>(Q.SIGNIN_RESIDENT_USER,
            { data: { ...base(), token: confirmToken } }, { token: null })
        return data.result
    }

    /**
     * Alternative step 3 used by Condo's newer apps: authenticate or register any user type with the
     * confirmed phone token (staff guards sign in this way with userType 'staff').
     */
    async function authenticateOrRegister (params: {
        confirmToken: string
        captcha: string
        userType: UserType
        userData?: { name?: string, email?: string, password?: string, phone?: string }
    }): Promise<{ token: string, user: CondoUser | null }> {
        const data = await t.request<{ result: { token: string, item: CondoUser | null } }>(Q.AUTHENTICATE_OR_REGISTER_USER_WITH_TOKEN, {
            data: {
                ...base(),
                token: params.confirmToken,
                captcha: params.captcha,
                userType: params.userType,
                ...(params.userData ? { userData: params.userData } : {}),
            },
        }, { token: null })
        return { token: data.result.token, user: data.result.item }
    }

    // ------------------------------------------------------------------ user

    async function getCurrentUser (token?: string): Promise<CondoUser | null> {
        const data = await t.request<{ user: CondoUser | null }>(Q.AUTHENTICATED_USER, {}, token !== undefined ? { token } : {})
        return data.user
    }

    async function requireUser (token?: string): Promise<CondoUser> {
        const user = await getCurrentUser(token)
        if (!user) throw new Error('condo-client: not signed in')
        return user
    }

    /** The signed-in resident's units (one Resident record per flat), newest first. */
    async function getResidentUnits (token?: string): Promise<ResidentUnit[]> {
        const user = await requireUser(token)
        const data = await t.request<{ objs: Raw<unknown>[] }>(Q.ALL_RESIDENTS,
            { where: { user: { id: user.id }, deletedAt: null }, first: 100 }, token !== undefined ? { token } : {})
        return (data.objs || []).map(r => toResidentUnit(r))
    }

    /** Link the signed-in user to a flat (Condo's registerResident service). */
    async function registerResident (params: { address: string, unitName: string, unitType?: UnitType }, token?: string): Promise<ResidentUnit> {
        const data = await t.request<{ obj: Raw<unknown> }>(Q.REGISTER_RESIDENT,
            { data: { ...base(), address: params.address, unitName: params.unitName, unitType: params.unitType || 'flat' } },
            token !== undefined ? { token } : {})
        return toResidentUnit(data.obj)
    }

    /**
     * True when the signed-in staff user is an accepted, unblocked employee of the organization
     * whose role is named "Guard" (case-insensitive, localized or non-localized name).
     */
    async function isGuardEmployee (organizationId: string, token?: string, roleName: string = GUARD_ROLE_NAME): Promise<boolean> {
        const user = await requireUser(token)
        const data = await t.request<{ objs: Array<{ isAccepted: boolean, isRejected: boolean, isBlocked: boolean, role: { name: string | null, nameNonLocalized: string | null } | null }> }>(
            Q.ALL_ORGANIZATION_EMPLOYEES,
            { where: { user: { id: user.id }, organization: { id: organizationId }, deletedAt: null }, first: 10 },
            token !== undefined ? { token } : {})
        const wanted = roleName.trim().toLowerCase()
        return (data.objs || []).some(e => e.isAccepted && !e.isRejected && !e.isBlocked &&
            [e.role?.name, e.role?.nameNonLocalized].some(n => (n || '').trim().toLowerCase() === wanted))
    }

    // ------------------------------------------------------------------ tickets

    async function listMyTickets (params: { first?: number, skip?: number } = {}): Promise<Ticket[]> {
        // Condo's access rules already limit a resident to tickets they can read
        const data = await t.request<{ objs: Ticket[] }>(Q.ALL_TICKETS,
            { where: { deletedAt: null }, first: params.first ?? 50, skip: params.skip ?? 0 })
        return data.objs || []
    }

    async function getTicket (id: string): Promise<Ticket | null> {
        const data = await t.request<{ obj: Ticket | null }>(Q.GET_TICKET, { where: { id } })
        return data.obj
    }

    async function listTicketClassifiers (first = 300): Promise<TicketClassifier[]> {
        const data = await t.request<{ objs: TicketClassifier[] }>(Q.ALL_TICKET_CLASSIFIERS, { where: { deletedAt: null }, first })
        return data.objs || []
    }

    /**
     * Raise a ticket for one of the resident's units, then attach files to it.
     * The unit must belong to the signed-in resident (Condo checks this).
     */
    async function createTicket (params: {
        unit: Pick<ResidentUnit, 'organization' | 'property' | 'unitName' | 'unitType'>
        details: string
        classifierId?: string
        files?: UploadInput[]
    }): Promise<{ ticket: Ticket, files: Array<{ id: string, file: CondoFile | null }> }> {
        const { unit } = params
        if (!unit.organization?.id || !unit.property?.id || !unit.unitName) {
            throw new Error('condo-client: createTicket needs a unit with organization, property and unitName')
        }
        const data = await t.request<{ obj: Ticket }>(Q.CREATE_TICKET, {
            data: {
                ...base(),
                organization: connect(unit.organization.id),
                property: connect(unit.property.id),
                unitName: unit.unitName,
                unitType: unit.unitType || 'flat',
                details: params.details,
                source: connect(TICKET_SOURCE_MOBILE_APP_RESIDENT),
                ...(params.classifierId ? { classifier: connect(params.classifierId) } : {}),
            },
        })
        const ticket = data.obj
        const files: Array<{ id: string, file: CondoFile | null }> = []
        for (const upload of params.files || []) {
            files.push(await attachTicketFile(ticket.id, unit.organization.id, upload))
        }
        return { ticket, files }
    }

    async function attachTicketFile (ticketId: string, organizationId: string, upload: UploadInput): Promise<{ id: string, file: CondoFile | null }> {
        const data = await t.request<{ obj: { id: string, file: CondoFile | null } }>(Q.CREATE_TICKET_FILE, {
            data: { ...base(), ticket: connect(ticketId), organization: connect(organizationId), file: null },
        }, { files: { 'data.file': upload } })
        return data.obj
    }

    async function listTicketFiles (ticketId: string): Promise<Array<{ id: string, file: CondoFile | null }>> {
        const data = await t.request<{ objs: Array<{ id: string, file: CondoFile | null }> }>(Q.ALL_TICKET_FILES,
            { where: { ticket: { id: ticketId }, deletedAt: null }, first: 50 })
        return data.objs || []
    }

    /** Comments a resident can see (type 'resident'), newest first. */
    async function listTicketComments (ticketId: string, params: { first?: number, skip?: number } = {}): Promise<TicketComment[]> {
        const data = await t.request<{ objs: TicketComment[] }>(Q.ALL_TICKET_COMMENTS, {
            where: { ticket: { id: ticketId }, type: 'resident', deletedAt: null },
            first: params.first ?? 50, skip: params.skip ?? 0,
        })
        return data.objs || []
    }

    async function addTicketComment (params: { ticketId: string, content: string, files?: UploadInput[] }): Promise<TicketComment> {
        const data = await t.request<{ obj: TicketComment }>(Q.CREATE_TICKET_COMMENT, {
            data: { ...base(), ticket: connect(params.ticketId), type: 'resident', content: params.content },
        })
        for (const upload of params.files || []) {
            await t.request(Q.CREATE_TICKET_COMMENT_FILE, {
                data: { ...base(), ticket: connect(params.ticketId), ticketComment: connect(data.obj.id), file: null },
            }, { files: { 'data.file': upload } })
        }
        return data.obj
    }

    // ------------------------------------------------------------------ news

    /** Published news the resident can see (Condo filters by the resident's units), newest first, with isRead. */
    async function listNews (params: { first?: number, skip?: number, token?: string } = {}): Promise<NewsItem[]> {
        const opts = params.token !== undefined ? { token: params.token } : {}
        const user = await requireUser(params.token)
        const [news, reads] = await Promise.all([
            t.request<{ objs: NewsItem[] }>(Q.ALL_NEWS_ITEMS, {
                where: { isPublished: true, sentAt_not: null, deletedAt: null },
                first: params.first ?? 30, skip: params.skip ?? 0,
            }, opts),
            t.request<{ objs: Array<{ id: string, newsItem: { id: string } | null }> }>(Q.ALL_NEWS_ITEM_USER_READS,
                { where: { user: { id: user.id }, deletedAt: null }, first: 500 }, opts),
        ])
        const readIds = new Set((reads.objs || []).map(r => r.newsItem?.id).filter(Boolean))
        return (news.objs || []).map(n => ({ ...n, isRead: readIds.has(n.id) }))
    }

    async function markNewsRead (newsItemId: string, token?: string): Promise<void> {
        const user = await requireUser(token)
        await t.request(Q.CREATE_NEWS_ITEM_USER_READ, {
            data: { ...base(), newsItem: connect(newsItemId), user: connect(user.id) },
        }, token !== undefined ? { token } : {})
    }

    // ------------------------------------------------------------------ devices

    /**
     * Register this phone with Condo's own push (news and ticket pushes). Call after sign-in and
     * whenever the push token changes. `deviceKey` is a secret random id kept on the device: Condo
     * requires it and deletes old tokens when it changes.
     */
    async function syncDevice (params: {
        appId: string
        deviceId: string
        deviceKey: string
        platform: DevicePlatform
        pushToken?: string
        pushTransport?: PushTransport
        meta?: Record<string, unknown>
    }): Promise<{ id: string }> {
        const pushTokens = params.pushToken
            ? [{ token: params.pushToken, transport: params.pushTransport || (params.platform === 'ios' ? 'apple' : 'firebase'), isPush: true, isVoIP: false }]
            : []
        const data = await t.request<{ obj: { id: string } }>(Q.SYNC_REMOTE_CLIENT, {
            data: {
                ...base(),
                appId: params.appId,
                deviceId: params.deviceId,
                deviceKey: params.deviceKey,
                devicePlatform: params.platform,
                pushType: 'default',
                pushTokens,
                ...(params.meta ? { meta: params.meta } : {}),
            },
        })
        return data.obj
    }

    return {
        startPhoneConfirmation,
        resendSmsCode,
        completePhoneConfirmation,
        getPhoneByConfirmToken,
        signInResident,
        authenticateOrRegister,
        getCurrentUser,
        getResidentUnits,
        registerResident,
        isGuardEmployee,
        listMyTickets,
        getTicket,
        listTicketClassifiers,
        createTicket,
        attachTicketFile,
        listTicketFiles,
        listTicketComments,
        addTicketComment,
        listNews,
        markNewsRead,
        syncDevice,
    }
}

function toResidentUnit (r: Raw<unknown>): ResidentUnit {
    const org = r.organization as ResidentUnit['organization']
    const prop = r.property as ResidentUnit['property']
    return {
        residentId: r.id as string,
        organization: org ? { id: org.id, name: org.name ?? null } : null,
        property: prop ? { id: prop.id, address: prop.address ?? null } : null,
        address: (r.address as string) ?? prop?.address ?? null,
        unitName: (r.unitName as string) ?? null,
        unitType: (r.unitType as UnitType) ?? null,
    }
}
