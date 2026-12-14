// Every Gate operation the apps use, typed against src/core/types.ts.
// Field selections live here once; screens call GateApi methods, never raw strings.
//
// Contract 2.0 (contracts/CHANGES-2.0.md): Keystone shapes. List queries take
// `<Type>WhereInput` and enum sortBy values; recurrence is JSON (no sub-selection);
// hostsForLocation returns HostContact; regular visitors use Keystone's generated
// create/update mutations (dv + sender + connect). Guards get an access error if they
// select Pass.code/qrToken, RegularVisitor.accessCode/qrToken, Delivery.collectionOtp
// or Host.phone on records, so guard-called operations use the *_GUARD selections.
// Every document here is validated against contracts/schema.graphql in
// src/core/__tests__/contract.test.ts.

import { APP_VARIANT } from '../config'

import type { GraphQLClient } from './client'
import type {
    Attendance,
    AttendanceMonth,
    AuthResult,
    CheckInResult,
    ClientApp,
    CreateGuestPassInput,
    CreateRegularVisitorInput,
    CreateVisitRequestInput,
    Delivery,
    DeliveryStatus,
    EntryKind,
    EntryLog,
    HostContact,
    HostLocation,
    HouseholdInvite,
    HouseholdMember,
    ID,
    InviteHouseholdMemberInput,
    LogDeliveryInput,
    Me,
    OfflineSnapshot,
    Pass,
    PushDevice,
    PushPlatform,
    RegularVisitor,
    UpdateRegularVisitorInput,
    Visit,
    VisitDecision,
    VisitStatus,
    VerifyPassResult,
} from '../types'

const SITE = 'id name siteType timezone approvalTimeoutSec maxEscalationLevel visitorDataRetentionDays condoOrganizationId condoPropertyId'
const HOST = `id name phone condoUserId escalationOrder receivesApprovals isLocationHead site { ${SITE} } hostLocation { id name condoUnitName condoUnitType condoPropertyId }`
const ME = `role name phone hosts { ${HOST} } site { ${SITE} } guardDevice { id deviceId label onDutyGuardName lastSeenAt gate { id name isActive site { id name } } }`
export const VISIT_FIELDS = 'id visitorName visitorPhone purpose note status escalationLevel nextEscalationAt decidedAt clientRequestId createdAt updatedAt gate { id name } hostLocation { id name } photo { id publicUrl } decidedBy { id name } pass { id }'
const PASS_GUARD = 'id visitorName visitorPhone kind validFrom validTo maxUses uses isRevoked createdAt hostLocation { id name } issuedBy { id name } recurrence'
const PASS = `${PASS_GUARD} code qrToken shareText`
const RV_GUARD = 'id name phone role permitExpiresOn entryAlertsEnabled isActive isInside site { id name } hostLocations { id name } photo { id publicUrl }'
const RV = `${RV_GUARD} accessCode qrToken`
const DELIVERY_GUARD = 'id courier note status receivedAt collectedAt hostLocation { id name } gate { id name } photo { id publicUrl } visit { id }'
const DELIVERY = `${DELIVERY_GUARD} collectionOtp`
const HOST_CONTACT = 'id name phone escalationOrder receivesApprovals isLocationHead'
const LOCATION = 'id name condoUnitName condoUnitType site { id name }'

/** Keystone's change tracking: every generated create/update carries dv + sender. */
const SENDER = { dv: 1, fingerprint: APP_VARIANT === 'guard' ? 'society-guard-app' : 'society-resident-app' }
/**
 * Contract 2.0 types recurrence as JSON. Keystone returns it parsed, but accept a JSON
 * string too so a proxy or older server can't break the recurring-pass screens.
 */
function withRecurrence<T extends { recurrence?: unknown }> (p: T): T {
    if (typeof p.recurrence !== 'string') return p
    try {
        return { ...p, recurrence: JSON.parse(p.recurrence) }
    } catch {
        return { ...p, recurrence: null }
    }
}

const MEMBER = 'isManager isMe host { id name phone escalationOrder receivesApprovals isLocationHead }'
const INVITE = 'id invitedName invitedPhone relation status expiresAt acceptedAt createdAt hostLocation { id name } invitedBy { id name }'

const ENTRY = 'id kind sourceId personName inAt outAt gate { id name } hostLocation { id name } exitGate { id name }'
const ATTENDANCE = 'id inAt outAt gate { id name } regularVisitor { id name }'

export interface VisitFilter { hostLocationId?: ID, gateId?: ID, status?: VisitStatus, statusIn?: VisitStatus[], since?: string }

export class GateApi {
    constructor (readonly client: GraphQLClient) {}

    // ---------------- session
    async authenticateWithCondoToken (condoToken: string): Promise<AuthResult> {
        const d = await this.client.request<{ authenticateWithCondoToken: AuthResult }>(
            `mutation ($data: AuthenticateWithCondoTokenInput!) { authenticateWithCondoToken(data: $data) { token me { ${ME} } } }`,
            { data: { condoToken } })
        return d.authenticateWithCondoToken
    }

    async guardDutyLogin (data: { gateId: ID, deviceId: string, pin: string, guardName: string }): Promise<AuthResult> {
        const d = await this.client.request<{ guardDutyLogin: AuthResult }>(
            `mutation ($data: GuardDutyLoginInput!) { guardDutyLogin(data: $data) { token me { ${ME} } } }`, { data })
        return d.guardDutyLogin
    }

    async me (): Promise<Me | null> {
        const d = await this.client.request<{ me: Me | null }>(`query { me { ${ME} } }`)
        return d.me
    }

    async registerPushDevice (token: string, platform: PushPlatform, app: ClientApp): Promise<PushDevice> {
        const d = await this.client.request<{ registerPushDevice: PushDevice }>(
            'mutation ($data: RegisterPushDeviceInput!) { registerPushDevice(data: $data) { id token platform app } }',
            { data: { token, platform, app } })
        return d.registerPushDevice
    }

    // ---------------- visits
    async visits (f: VisitFilter, first = 50): Promise<Visit[]> {
        const where: Record<string, unknown> = {}
        if (f.hostLocationId) where.hostLocation = { id: f.hostLocationId }
        if (f.gateId) where.gate = { id: f.gateId }
        if (f.status) where.status = f.status
        if (f.statusIn) where.status_in = f.statusIn
        if (f.since) where.createdAt_gte = f.since
        const d = await this.client.request<{ allVisits: Visit[] }>(
            `query ($where: VisitWhereInput, $first: Int) { allVisits(where: $where, first: $first, sortBy: [createdAt_DESC]) { ${VISIT_FIELDS} } }`,
            { where, first })
        return d.allVisits
    }

    async visit (id: ID): Promise<Visit | null> {
        const d = await this.client.request<{ Visit: Visit | null }>(`query ($id: ID!) { Visit(where: { id: $id }) { ${VISIT_FIELDS} } }`, { id })
        return d.Visit
    }

    async createVisitRequest (data: CreateVisitRequestInput): Promise<Visit> {
        const d = await this.client.request<{ createVisitRequest: Visit }>(
            `mutation ($data: CreateVisitRequestInput!) { createVisitRequest(data: $data) { ${VISIT_FIELDS} } }`, { data })
        return d.createVisitRequest
    }

    async decideVisitRequest (visitId: ID, decision: VisitDecision): Promise<Visit> {
        const d = await this.client.request<{ decideVisitRequest: Visit }>(
            `mutation ($data: DecideVisitRequestInput!) { decideVisitRequest(data: $data) { ${VISIT_FIELDS} } }`,
            { data: { visitId, decision } })
        return d.decideVisitRequest
    }

    async cancelVisitRequest (visitId: ID): Promise<Visit> {
        const d = await this.client.request<{ cancelVisitRequest: Visit }>(
            `mutation ($data: CancelVisitRequestInput!) { cancelVisitRequest(data: $data) { ${VISIT_FIELDS} } }`, { data: { visitId } })
        return d.cancelVisitRequest
    }

    // ---------------- passes
    async passes (hostLocationId: ID, activeOnly = true): Promise<Pass[]> {
        const where: Record<string, unknown> = { hostLocation: { id: hostLocationId } }
        if (activeOnly) { where.isRevoked = false; where.validTo_gte = new Date().toISOString() }
        const d = await this.client.request<{ allPasses: Pass[] }>(
            `query ($where: PassWhereInput) { allPasses(where: $where, first: 100, sortBy: [createdAt_DESC]) { ${PASS} } }`, { where })
        return d.allPasses.map(withRecurrence)
    }

    async createGuestPass (data: CreateGuestPassInput): Promise<Pass> {
        const d = await this.client.request<{ createGuestPass: Pass }>(
            `mutation ($data: CreateGuestPassInput!) { createGuestPass(data: $data) { ${PASS} } }`, { data })
        return withRecurrence(d.createGuestPass)
    }

    async revokeGuestPass (passId: ID): Promise<Pass> {
        const d = await this.client.request<{ revokeGuestPass: Pass }>(
            `mutation ($data: RevokeGuestPassInput!) { revokeGuestPass(data: $data) { ${PASS} } }`, { data: { passId } })
        return withRecurrence(d.revokeGuestPass)
    }

    async verifyPass (data: { gateId: ID, code?: string, qrToken?: string, clientRequestId?: string }): Promise<VerifyPassResult> {
        const d = await this.client.request<{ verifyPass: VerifyPassResult }>(
            `mutation ($data: VerifyPassInput!) { verifyPass(data: $data) { ok reason pass { ${PASS_GUARD} } entryLog { ${ENTRY} } } }`, { data })
        const r = d.verifyPass
        return r.pass ? { ...r, pass: withRecurrence(r.pass) } : r
    }

    // ---------------- regular visitors (daily help / contract workers)
    async regularVisitors (hostLocationId: ID): Promise<RegularVisitor[]> {
        const d = await this.client.request<{ allRegularVisitors: RegularVisitor[] }>(
            `query ($where: RegularVisitorWhereInput) { allRegularVisitors(where: $where, first: 100, sortBy: [name_ASC]) { ${RV} } }`,
            { where: { hostLocations_some: { id: hostLocationId }, isActive: true } })
        return d.allRegularVisitors
    }

    /** Keystone's generated create: the server fills accessCode and qrToken. */
    async createRegularVisitor (input: CreateRegularVisitorInput): Promise<RegularVisitor> {
        const data: Record<string, unknown> = {
            dv: 1, sender: SENDER,
            site: { connect: { id: input.siteId } },
            hostLocations: { connect: input.hostLocationIds.map(id => ({ id })) },
            name: input.name, role: input.role,
        }
        if (input.phone) data.phone = input.phone
        if (input.photo) data.photo = input.photo
        if (input.permitExpiresOn) data.permitExpiresOn = input.permitExpiresOn
        const d = await this.client.request<{ createRegularVisitor: RegularVisitor }>(
            `mutation ($data: RegularVisitorCreateInput) { createRegularVisitor(data: $data) { ${RV} } }`, { data })
        return d.createRegularVisitor
    }

    /** Keystone's generated update; hostLocationIds replaces the linked locations. */
    async updateRegularVisitor (id: ID, input: UpdateRegularVisitorInput): Promise<RegularVisitor> {
        const { hostLocationIds, ...rest } = input
        const data: Record<string, unknown> = { dv: 1, sender: SENDER }
        for (const [k, v] of Object.entries(rest)) if (v !== undefined) data[k] = v
        if (hostLocationIds) data.hostLocations = { disconnectAll: true, connect: hostLocationIds.map(x => ({ id: x })) }
        const d = await this.client.request<{ updateRegularVisitor: RegularVisitor }>(
            `mutation ($id: ID!, $data: RegularVisitorUpdateInput) { updateRegularVisitor(id: $id, data: $data) { ${RV} } }`, { id, data })
        return d.updateRegularVisitor
    }

    async attendanceMonth (regularVisitorId: ID, month: string): Promise<AttendanceMonth> {
        const d = await this.client.request<{ attendanceMonth: AttendanceMonth }>(
            `query ($id: ID!, $month: String!) { attendanceMonth(regularVisitorId: $id, month: $month) { month daysPresent days { date inAt outAt minutes } regularVisitor { ${RV} } } }`,
            { id: regularVisitorId, month })
        return d.attendanceMonth
    }

    async checkInRegularVisitor (data: { gateId: ID, code?: string, qrToken?: string, clientRequestId?: string }): Promise<CheckInResult> {
        const d = await this.client.request<{ checkInRegularVisitor: CheckInResult }>(
            `mutation ($data: RegularVisitorCodeInput!) { checkInRegularVisitor(data: $data) { ok reason attendance { ${ATTENDANCE} } regularVisitor { ${RV_GUARD} } } }`, { data })
        return d.checkInRegularVisitor
    }

    async checkOutRegularVisitor (data: { gateId: ID, code?: string, qrToken?: string, clientRequestId?: string }): Promise<CheckInResult> {
        const d = await this.client.request<{ checkOutRegularVisitor: CheckInResult }>(
            `mutation ($data: RegularVisitorCodeInput!) { checkOutRegularVisitor(data: $data) { ok reason attendance { ${ATTENDANCE} } regularVisitor { ${RV_GUARD} } } }`, { data })
        return d.checkOutRegularVisitor
    }

    // ---------------- deliveries
    async deliveries (f: { hostLocationId?: ID, gateId?: ID, statusIn?: DeliveryStatus[] }): Promise<Delivery[]> {
        const where: Record<string, unknown> = {}
        if (f.hostLocationId) where.hostLocation = { id: f.hostLocationId }
        if (f.gateId) where.gate = { id: f.gateId }
        if (f.statusIn) where.status_in = f.statusIn
        // A gate-wide list is the guard's view: no collection codes.
        const fields = f.gateId ? DELIVERY_GUARD : DELIVERY
        const d = await this.client.request<{ allDeliveries: Delivery[] }>(
            `query ($where: DeliveryWhereInput) { allDeliveries(where: $where, first: 100, sortBy: [receivedAt_DESC]) { ${fields} } }`, { where })
        return d.allDeliveries
    }

    async logDelivery (data: LogDeliveryInput): Promise<Delivery> {
        const d = await this.client.request<{ logDelivery: Delivery }>(
            `mutation ($data: LogDeliveryInput!) { logDelivery(data: $data) { ${DELIVERY_GUARD} } }`, { data })
        return d.logDelivery
    }

    /** The guard types the code the host shows. Guards may not read collectionOtp, so no OTP in the selection. */
    async collectDeliveryAtGate (deliveryId: ID, otp: string): Promise<Delivery> {
        const d = await this.client.request<{ collectDelivery: Delivery }>(
            `mutation ($data: CollectDeliveryInput!) { collectDelivery(data: $data) { ${DELIVERY_GUARD} } }`, { data: { deliveryId, otp } })
        return d.collectDelivery
    }

    async collectDelivery (deliveryId: ID, otp: string): Promise<Delivery> {
        const d = await this.client.request<{ collectDelivery: Delivery }>(
            `mutation ($data: CollectDeliveryInput!) { collectDelivery(data: $data) { ${DELIVERY} } }`, { data: { deliveryId, otp } })
        return d.collectDelivery
    }

    /** Contract 2.1: the host asks for a fresh collection code (e.g. after 5 wrong tries at the gate). */
    async regenerateCollectionOtp (deliveryId: ID): Promise<Delivery> {
        const d = await this.client.request<{ regenerateCollectionOtp: Delivery }>(
            `mutation ($data: RegenerateCollectionOtpInput!) { regenerateCollectionOtp(data: $data) { ${DELIVERY} } }`, { data: { deliveryId } })
        return d.regenerateCollectionOtp
    }

    // ---------------- household (contract 2.1)
    async householdMembers (hostLocationId: ID): Promise<HouseholdMember[]> {
        const d = await this.client.request<{ householdMembers: HouseholdMember[] }>(
            `query ($id: ID!) { householdMembers(hostLocationId: $id) { ${MEMBER} } }`, { id: hostLocationId })
        return d.householdMembers
    }

    async householdInvites (hostLocationId: ID): Promise<HouseholdInvite[]> {
        const d = await this.client.request<{ allHouseholdInvites: HouseholdInvite[] }>(
            `query ($where: HouseholdInviteWhereInput) { allHouseholdInvites(where: $where, first: 50) { ${INVITE} } }`,
            { where: { hostLocation: { id: hostLocationId }, status: 'pending' } })
        return d.allHouseholdInvites
    }

    async inviteHouseholdMember (data: InviteHouseholdMemberInput): Promise<HouseholdInvite> {
        const d = await this.client.request<{ inviteHouseholdMember: HouseholdInvite }>(
            `mutation ($data: InviteHouseholdMemberInput!) { inviteHouseholdMember(data: $data) { ${INVITE} } }`, { data })
        return d.inviteHouseholdMember
    }

    async revokeHouseholdInvite (inviteId: ID): Promise<HouseholdInvite> {
        const d = await this.client.request<{ revokeHouseholdInvite: HouseholdInvite }>(
            `mutation ($data: RevokeHouseholdInviteInput!) { revokeHouseholdInvite(data: $data) { ${INVITE} } }`, { data: { inviteId } })
        return d.revokeHouseholdInvite
    }

    async removeHouseholdMember (hostId: ID): Promise<void> {
        await this.client.request<{ removeHouseholdMember: { id: ID } }>(
            'mutation ($data: RemoveHouseholdMemberInput!) { removeHouseholdMember(data: $data) { id } }', { data: { hostId } })
    }

    async updateHouseholdMember (hostId: ID, patch: { receivesApprovals?: boolean, escalationOrder?: number }): Promise<void> {
        const data: Record<string, unknown> = { hostId }
        if (patch.receivesApprovals !== undefined) data.receivesApprovals = patch.receivesApprovals
        if (patch.escalationOrder !== undefined) data.escalationOrder = patch.escalationOrder
        await this.client.request<{ updateHouseholdMember: { id: ID } }>(
            'mutation ($data: UpdateHouseholdMemberInput!) { updateHouseholdMember(data: $data) { id escalationOrder receivesApprovals } }', { data })
    }

    // ---------------- entries
    async entryLogs (f: { hostLocationId?: ID, gateId?: ID, kind?: EntryKind, insideOnly?: boolean, since?: string }, first = 50): Promise<EntryLog[]> {
        const where: Record<string, unknown> = {}
        if (f.hostLocationId) where.hostLocation = { id: f.hostLocationId }
        if (f.gateId) where.gate = { id: f.gateId }
        if (f.kind) where.kind = f.kind
        if (f.insideOnly) where.outAt = null
        if (f.since) where.inAt_gte = f.since
        const d = await this.client.request<{ allEntryLogs: EntryLog[] }>(
            `query ($where: EntryLogWhereInput, $first: Int) { allEntryLogs(where: $where, first: $first, sortBy: [inAt_DESC]) { ${ENTRY} } }`, { where, first })
        return d.allEntryLogs
    }

    async insideNow (gateId: ID): Promise<EntryLog[]> {
        const d = await this.client.request<{ insideNow: EntryLog[] }>(`query ($gateId: ID!) { insideNow(gateId: $gateId) { ${ENTRY} } }`, { gateId })
        return d.insideNow
    }

    /** Contract 1.1: a repeated clientRequestId returns the same EntryLog unchanged. */
    async markExit (entryLogId: ID, gateId: ID, clientRequestId?: string): Promise<EntryLog> {
        const data: Record<string, unknown> = { entryLogId, gateId }
        if (clientRequestId) data.clientRequestId = clientRequestId
        const d = await this.client.request<{ markExit: EntryLog }>(
            `mutation ($data: MarkExitInput!) { markExit(data: $data) { ${ENTRY} } }`, { data })
        return d.markExit
    }

    // ---------------- locations and hosts
    async hostLocations (siteId: ID, search?: string, first = 30): Promise<HostLocation[]> {
        const where: Record<string, unknown> = { site: { id: siteId } }
        const q = search?.trim()
        if (q) where.name_contains_i = q
        const d = await this.client.request<{ allHostLocations: HostLocation[] }>(
            `query ($where: HostLocationWhereInput, $first: Int) { allHostLocations(where: $where, first: $first, sortBy: [name_ASC]) { ${LOCATION} } }`,
            { where, first })
        return d.allHostLocations
    }

    /** Guards see `phone` only after the visit at that location escalated (or recently got no response). */
    async hostsForLocation (hostLocationId: ID): Promise<HostContact[]> {
        const d = await this.client.request<{ hostsForLocation: HostContact[] }>(
            `query ($id: ID!) { hostsForLocation(hostLocationId: $id) { ${HOST_CONTACT} } }`, { id: hostLocationId })
        return d.hostsForLocation
    }

    async offlineSnapshot (gateId: ID): Promise<OfflineSnapshot> {
        const d = await this.client.request<{ offlineSnapshot: OfflineSnapshot }>(
            `query ($gateId: ID!) { offlineSnapshot(gateId: $gateId) { generatedAt validUntil gate { id name isActive site { ${SITE} } }
              passes { passId codeHash qrHash visitorName hostLocationId validFrom validTo usesLeft recurrence }
              regularVisitors { regularVisitorId codeHash qrHash name role hostLocationIds permitExpiresOn }
              hostLocations { id name site { id name } } } }`,
            { gateId })
        const snap = d.offlineSnapshot
        return { ...snap, passes: snap.passes.map(withRecurrence) }
    }

    async attendances (regularVisitorId: ID, first = 31): Promise<Attendance[]> {
        const d = await this.client.request<{ allAttendances: Attendance[] }>(
            `query ($where: AttendanceWhereInput, $first: Int) { allAttendances(where: $where, first: $first, sortBy: [inAt_DESC]) { ${ATTENDANCE} } }`,
            { where: { regularVisitor: { id: regularVisitorId } }, first })
        return d.allAttendances
    }
}
