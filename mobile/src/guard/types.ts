// Guard-side types mirroring contracts/schema.graphql (v1).
// Kept local so the offline logic has no dependency on generated code.

export type PassRejectReason =
    | 'not_found'
    | 'expired'
    | 'not_yet_valid'
    | 'outside_time_window'
    | 'used_up'
    | 'revoked'
    | 'wrong_site'

export type VisitPurpose = 'guest' | 'delivery' | 'cab' | 'service' | 'meeting' | 'other'
export type VisitStatus = 'pending' | 'approved' | 'denied' | 'leave_at_gate' | 'no_response' | 'cancelled'
export type RegularVisitorRole = 'maid' | 'driver' | 'cook' | 'cleaner' | 'nanny' | 'contractor' | 'supplier' | 'other'
export type EntryKind = 'visit' | 'pass' | 'regular_visitor' | 'delivery'
export type DeliveryStatus = 'at_gate' | 'collected' | 'returned'

export interface PassRecurrence {
    /** ISO weekdays, 1 = Monday ... 7 = Sunday */
    daysOfWeek: number[]
    /** HH:MM site-local */
    fromTime: string
    toTime: string
}

export interface Ref { id: string, name?: string | null }

export interface HostLocation {
    id: string
    name: string
    site?: Ref
    condoUnitName?: string | null
}

export interface Host {
    id: string
    name: string
    phone?: string | null
    escalationOrder: number
    receivesApprovals?: boolean
    isLocationHead?: boolean
    hostLocation?: Ref
}

export interface FileRef { id: string, publicUrl: string, mimetype?: string | null }

export interface Visit {
    id: string
    gate: Ref
    hostLocation: Ref
    visitorName: string
    visitorPhone?: string | null
    photo?: FileRef | null
    purpose: VisitPurpose
    note?: string | null
    status: VisitStatus
    escalationLevel: number
    nextEscalationAt?: string | null
    decidedBy?: Ref | null
    decidedAt?: string | null
    clientRequestId?: string | null
    createdAt: string
    updatedAt: string
}

export interface Pass {
    id: string
    hostLocation: Ref
    visitorName: string
    kind: 'one_time' | 'recurring'
    validFrom: string
    validTo: string
    recurrence?: PassRecurrence | null
    maxUses?: number | null
    uses: number
}

export interface EntryLog {
    id: string
    gate: Ref
    kind: EntryKind
    sourceId: string
    personName: string
    hostLocation?: Ref | null
    inAt: string
    outAt?: string | null
}

export interface RegularVisitor {
    id: string
    name: string
    phone?: string | null
    photo?: FileRef | null
    role: RegularVisitorRole
    hostLocations: Ref[]
    permitExpiresOn?: string | null
    isInside?: boolean
}

export interface Attendance {
    id: string
    regularVisitor: RegularVisitor | Ref
    gate: Ref
    inAt: string
    outAt?: string | null
}

export interface Delivery {
    id: string
    hostLocation: Ref
    gate: Ref
    courier?: string | null
    note?: string | null
    photo?: FileRef | null
    status: DeliveryStatus
    receivedAt: string
    collectedAt?: string | null
}

export interface OfflinePass {
    passId: string
    codeHash: string
    qrHash: string
    visitorName: string
    hostLocationId: string
    validFrom: string
    validTo: string
    recurrence?: PassRecurrence | null
    usesLeft?: number | null
}

export interface OfflineRegularVisitor {
    regularVisitorId: string
    codeHash: string
    qrHash: string
    name: string
    role: RegularVisitorRole
    hostLocationIds: string[]
    permitExpiresOn?: string | null
}

export interface OfflineSnapshot {
    gate: { id: string, name: string, site: { id: string, name?: string, timezone: string, siteType?: 'society' | 'factory' } }
    generatedAt: string
    validUntil: string
    passes: OfflinePass[]
    regularVisitors: OfflineRegularVisitor[]
    hostLocations: HostLocation[]
}

export interface VerifyPassResult {
    ok: boolean
    reason?: PassRejectReason | null
    pass?: Pass | null
    entryLog?: EntryLog | null
}

export interface CheckInResult {
    ok: boolean
    /** not_found | inactive | permit_expired | already_inside | not_inside */
    reason?: string | null
    attendance?: Attendance | null
    regularVisitor?: RegularVisitor | null
}
