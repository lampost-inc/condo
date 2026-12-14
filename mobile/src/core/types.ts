// TypeScript mirror of contracts/schema.graphql (CONTRACT_VERSION = 1).
// This file is the single source of API types for the app. When the contract
// changes, update this file in the same commit (W6's contract tests compare them).

export const CONTRACT_VERSION = 1

export type ID = string
export type DateTime = string // ISO 8601 with offset
export type DateString = string // YYYY-MM-DD
export type TimeString = string // HH:MM

export type SiteType = 'society' | 'factory'
export type VisitPurpose = 'guest' | 'delivery' | 'cab' | 'service' | 'meeting' | 'other'
export type VisitStatus = 'pending' | 'approved' | 'denied' | 'leave_at_gate' | 'no_response' | 'cancelled'
export type VisitDecision = 'approve' | 'deny' | 'leave_at_gate'
export type PassKind = 'one_time' | 'recurring'
export type RegularVisitorRole = 'maid' | 'driver' | 'cook' | 'cleaner' | 'nanny' | 'contractor' | 'supplier' | 'other'
export type DeliveryStatus = 'at_gate' | 'collected' | 'returned'
export type EntryKind = 'visit' | 'pass' | 'regular_visitor' | 'delivery'
export type PushPlatform = 'ios' | 'android'
export type ClientApp = 'resident' | 'guard'
export type Role = 'host' | 'guard' | 'site_admin'
export type PassRejectReason = 'not_found' | 'expired' | 'not_yet_valid' | 'outside_time_window' | 'used_up' | 'revoked' | 'wrong_site'

export interface File { id: ID, publicUrl: string, mimetype?: string | null }

export interface Site {
    id: ID
    name: string
    siteType: SiteType
    condoOrganizationId?: ID | null
    condoPropertyId?: ID | null
    timezone: string
    approvalTimeoutSec: number
    maxEscalationLevel: number
    visitorDataRetentionDays: number
}

export interface Gate { id: ID, site: Pick<Site, 'id' | 'name'> & Partial<Site>, name: string, isActive: boolean }

export interface GuardDevice {
    id: ID
    gate: Pick<Gate, 'id' | 'name'> & Partial<Gate>
    deviceId: string
    label?: string | null
    onDutyGuardName?: string | null
    lastSeenAt?: DateTime | null
}

export interface HostLocation {
    id: ID
    site: Pick<Site, 'id' | 'name'> & Partial<Site>
    name: string
    condoPropertyId?: ID | null
    condoUnitName?: string | null
    condoUnitType?: string | null
}

export interface Host {
    id: ID
    site: Pick<Site, 'id' | 'name'> & Partial<Site>
    hostLocation: Pick<HostLocation, 'id' | 'name'> & Partial<HostLocation>
    name: string
    phone?: string | null
    condoUserId?: ID | null
    escalationOrder: number
    receivesApprovals: boolean
    isLocationHead: boolean
}

/** Contract 2.0: what hostsForLocation returns. Guards get `phone` only after escalation. */
export interface HostContact {
    id: ID
    name: string
    phone?: string | null
    escalationOrder: number
    receivesApprovals: boolean
    isLocationHead: boolean
}

export interface Visit {
    id: ID
    gate: Pick<Gate, 'id' | 'name'>
    hostLocation: Pick<HostLocation, 'id' | 'name'>
    visitorName: string
    visitorPhone?: string | null
    photo?: File | null
    purpose: VisitPurpose
    note?: string | null
    status: VisitStatus
    escalationLevel: number
    nextEscalationAt?: DateTime | null
    decidedBy?: Pick<Host, 'id' | 'name'> | null
    decidedAt?: DateTime | null
    pass?: Pick<Pass, 'id'> | null
    clientRequestId?: string | null
    createdAt: DateTime
    updatedAt: DateTime
}

export interface PassRecurrence { daysOfWeek: number[], fromTime: TimeString, toTime: TimeString }

export interface Pass {
    id: ID
    hostLocation: Pick<HostLocation, 'id' | 'name'>
    issuedBy: Pick<Host, 'id' | 'name'>
    visitorName: string
    visitorPhone?: string | null
    kind: PassKind
    code: string
    qrToken: string
    validFrom: DateTime
    validTo: DateTime
    recurrence?: PassRecurrence | null
    maxUses?: number | null
    uses: number
    isRevoked: boolean
    shareText: string
    createdAt: DateTime
}

export interface RegularVisitor {
    id: ID
    site: Pick<Site, 'id' | 'name'>
    name: string
    phone?: string | null
    photo?: File | null
    role: RegularVisitorRole
    hostLocations: Pick<HostLocation, 'id' | 'name'>[]
    accessCode: string
    qrToken: string
    permitExpiresOn?: DateString | null
    entryAlertsEnabled: boolean
    isActive: boolean
    isInside: boolean
}

export interface Attendance {
    id: ID
    regularVisitor: Pick<RegularVisitor, 'id' | 'name'>
    gate: Pick<Gate, 'id' | 'name'>
    inAt: DateTime
    outAt?: DateTime | null
}

export interface Delivery {
    id: ID
    hostLocation: Pick<HostLocation, 'id' | 'name'>
    gate: Pick<Gate, 'id' | 'name'>
    courier?: string | null
    note?: string | null
    photo?: File | null
    status: DeliveryStatus
    visit?: Pick<Visit, 'id'> | null
    receivedAt: DateTime
    collectedAt?: DateTime | null
    collectionOtp?: string | null
}

export interface EntryLog {
    id: ID
    gate: Pick<Gate, 'id' | 'name'>
    kind: EntryKind
    sourceId: ID
    personName: string
    hostLocation?: Pick<HostLocation, 'id' | 'name'> | null
    inAt: DateTime
    outAt?: DateTime | null
    exitGate?: Pick<Gate, 'id' | 'name'> | null
}

export interface PushDevice { id: ID, token: string, platform: PushPlatform, app: ClientApp }

export interface Me {
    role: Role
    name?: string | null
    phone?: string | null
    hosts: Host[]
    guardDevice?: GuardDevice | null
    site?: Site | null
}

export interface AuthResult { token: string, me: Me }

export interface VerifyPassResult { ok: boolean, reason?: PassRejectReason | null, pass?: Pass | null, entryLog?: EntryLog | null }

export interface CheckInResult {
    ok: boolean
    reason?: 'not_found' | 'inactive' | 'permit_expired' | 'already_inside' | string | null
    attendance?: Attendance | null
    regularVisitor?: RegularVisitor | null
}

export interface OfflinePass {
    passId: ID
    codeHash: string
    qrHash: string
    visitorName: string
    hostLocationId: ID
    validFrom: DateTime
    validTo: DateTime
    recurrence?: PassRecurrence | null
    usesLeft?: number | null
}

export interface OfflineRegularVisitor {
    regularVisitorId: ID
    codeHash: string
    qrHash: string
    name: string
    role: RegularVisitorRole
    hostLocationIds: ID[]
    permitExpiresOn?: DateString | null
}

export interface OfflineSnapshot {
    gate: Gate
    generatedAt: DateTime
    validUntil: DateTime
    passes: OfflinePass[]
    regularVisitors: OfflineRegularVisitor[]
    hostLocations: HostLocation[]
}

export interface AttendanceDay { date: DateString, inAt?: DateTime | null, outAt?: DateTime | null, minutes?: number | null }

export interface AttendanceMonth { regularVisitor: RegularVisitor, month: string, days: AttendanceDay[], daysPresent: number }

// ---------------------------------------------------------------- inputs

export interface WhereId { id: ID }

export interface CreateVisitRequestInput {
    gateId: ID
    hostLocationId: ID
    visitorName: string
    visitorPhone?: string
    purpose: VisitPurpose
    note?: string
    photo?: unknown // Upload: a ReactNativeFile-like object { uri, name, type }
    clientRequestId?: string
}

export interface CreateGuestPassInput {
    hostLocationId: ID
    visitorName: string
    visitorPhone?: string
    kind: PassKind
    validFrom: DateTime
    validTo: DateTime
    recurrence?: PassRecurrence
    maxUses?: number | null
}

export interface CreateRegularVisitorInput {
    siteId: ID
    name: string
    phone?: string
    photo?: unknown
    role: RegularVisitorRole
    hostLocationIds: ID[]
    permitExpiresOn?: DateString
}

export interface UpdateRegularVisitorInput {
    name?: string
    phone?: string
    photo?: unknown
    role?: RegularVisitorRole
    hostLocationIds?: ID[]
    permitExpiresOn?: DateString
    entryAlertsEnabled?: boolean
    isActive?: boolean
}

export interface LogDeliveryInput {
    gateId: ID
    hostLocationId: ID
    courier?: string
    note?: string
    photo?: unknown
    visitId?: ID
    clientRequestId?: string
}

// ---------------------------------------------------------------- household (contract 2.1)

export type HouseholdRelation = 'family' | 'tenant' | 'staff' | 'other'
export type HouseholdInviteStatus = 'pending' | 'accepted' | 'revoked' | 'expired'

export interface HouseholdInvite {
    id: ID
    hostLocation?: Pick<HostLocation, 'id' | 'name'> | null
    invitedName: string
    invitedPhone: string
    relation: HouseholdRelation
    status: HouseholdInviteStatus
    invitedBy?: Pick<Host, 'id' | 'name'> | null
    expiresAt: DateTime
    acceptedAt?: DateTime | null
    createdAt: DateTime
}

/** One member of a flat or department, as householdMembers returns it. */
export interface HouseholdMember {
    host: Pick<Host, 'id' | 'name' | 'phone' | 'escalationOrder' | 'receivesApprovals' | 'isLocationHead'>
    isManager: boolean
    isMe: boolean
}

export interface InviteHouseholdMemberInput {
    hostLocationId: ID
    name: string
    phone: string
    relation: HouseholdRelation
    receivesApprovals?: boolean
}

// ---------------------------------------------------------------- live events (contracts/events.md)

export type LiveEvent =
    | { type: 'visit.created', at: DateTime, data: Visit }
    | { type: 'visit.updated', at: DateTime, data: Visit }
    | { type: 'visit.escalated', at: DateTime, data: { visit: Visit, level: number, hostIds: ID[] } }
    | { type: 'delivery.updated', at: DateTime, data: Delivery }
    | { type: 'entry.created', at: DateTime, data: EntryLog }
    | { type: 'entry.exited', at: DateTime, data: EntryLog }
    | { type: 'attendance.updated', at: DateTime, data: Attendance }

export type LiveEventType = LiveEvent['type']
