// Every Gate operation the apps use, typed against src/core/types.ts.
// Field selections live here once; screens call GateApi methods, never raw strings.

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
    Host,
    HostLocation,
    ID,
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
const PASS = 'id visitorName visitorPhone kind code qrToken validFrom validTo maxUses uses isRevoked shareText createdAt hostLocation { id name } issuedBy { id name } recurrence { daysOfWeek fromTime toTime }'
const RV = 'id name phone role accessCode qrToken permitExpiresOn entryAlertsEnabled isActive isInside site { id name } hostLocations { id name } photo { id publicUrl }'
const DELIVERY = 'id courier note status receivedAt collectedAt collectionOtp hostLocation { id name } gate { id name } photo { id publicUrl } visit { id }'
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
            `query ($where: VisitWhere, $first: Int) { allVisits(where: $where, first: $first, sortBy: ["createdAt_DESC"]) { ${VISIT_FIELDS} } }`,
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
            `query ($where: PassWhere) { allPasses(where: $where, first: 100) { ${PASS} } }`, { where })
        return d.allPasses
    }

    async createGuestPass (data: CreateGuestPassInput): Promise<Pass> {
        const d = await this.client.request<{ createGuestPass: Pass }>(
            `mutation ($data: CreateGuestPassInput!) { createGuestPass(data: $data) { ${PASS} } }`, { data })
        return d.createGuestPass
    }

    async revokeGuestPass (passId: ID): Promise<Pass> {
        const d = await this.client.request<{ revokeGuestPass: Pass }>(
            `mutation ($data: RevokeGuestPassInput!) { revokeGuestPass(data: $data) { ${PASS} } }`, { data: { passId } })
        return d.revokeGuestPass
    }

    async verifyPass (data: { gateId: ID, code?: string, qrToken?: string, clientRequestId?: string }): Promise<VerifyPassResult> {
        const d = await this.client.request<{ verifyPass: VerifyPassResult }>(
            `mutation ($data: VerifyPassInput!) { verifyPass(data: $data) { ok reason pass { ${PASS} } entryLog { ${ENTRY} } } }`, { data })
        return d.verifyPass
    }

    // ---------------- regular visitors (daily help / contract workers)
    async regularVisitors (hostLocationId: ID): Promise<RegularVisitor[]> {
        const d = await this.client.request<{ allRegularVisitors: RegularVisitor[] }>(
            `query ($where: RegularVisitorWhere) { allRegularVisitors(where: $where, first: 100) { ${RV} } }`,
            { where: { hostLocations_some: { id: hostLocationId }, isActive: true } })
        return d.allRegularVisitors
    }

    async createRegularVisitor (data: CreateRegularVisitorInput): Promise<RegularVisitor> {
        const d = await this.client.request<{ createRegularVisitor: RegularVisitor }>(
            `mutation ($data: CreateRegularVisitorInput!) { createRegularVisitor(data: $data) { ${RV} } }`, { data })
        return d.createRegularVisitor
    }

    async updateRegularVisitor (id: ID, data: UpdateRegularVisitorInput): Promise<RegularVisitor> {
        const d = await this.client.request<{ updateRegularVisitor: RegularVisitor }>(
            `mutation ($id: ID!, $data: UpdateRegularVisitorInput!) { updateRegularVisitor(id: $id, data: $data) { ${RV} } }`, { id, data })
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
            `mutation ($data: RegularVisitorCodeInput!) { checkInRegularVisitor(data: $data) { ok reason attendance { ${ATTENDANCE} } regularVisitor { ${RV} } } }`, { data })
        return d.checkInRegularVisitor
    }

    async checkOutRegularVisitor (data: { gateId: ID, code?: string, qrToken?: string, clientRequestId?: string }): Promise<CheckInResult> {
        const d = await this.client.request<{ checkOutRegularVisitor: CheckInResult }>(
            `mutation ($data: RegularVisitorCodeInput!) { checkOutRegularVisitor(data: $data) { ok reason attendance { ${ATTENDANCE} } regularVisitor { ${RV} } } }`, { data })
        return d.checkOutRegularVisitor
    }

    // ---------------- deliveries
    async deliveries (f: { hostLocationId?: ID, gateId?: ID, statusIn?: DeliveryStatus[] }): Promise<Delivery[]> {
        const where: Record<string, unknown> = {}
        if (f.hostLocationId) where.hostLocation = { id: f.hostLocationId }
        if (f.gateId) where.gate = { id: f.gateId }
        if (f.statusIn) where.status_in = f.statusIn
        const d = await this.client.request<{ allDeliveries: Delivery[] }>(
            `query ($where: DeliveryWhere) { allDeliveries(where: $where, first: 100) { ${DELIVERY} } }`, { where })
        return d.allDeliveries
    }

    async logDelivery (data: LogDeliveryInput): Promise<Delivery> {
        const d = await this.client.request<{ logDelivery: Delivery }>(
            `mutation ($data: LogDeliveryInput!) { logDelivery(data: $data) { ${DELIVERY} } }`, { data })
        return d.logDelivery
    }

    async collectDelivery (deliveryId: ID, otp: string): Promise<Delivery> {
        const d = await this.client.request<{ collectDelivery: Delivery }>(
            `mutation ($data: CollectDeliveryInput!) { collectDelivery(data: $data) { ${DELIVERY} } }`, { data: { deliveryId, otp } })
        return d.collectDelivery
    }

    // ---------------- entries
    async entryLogs (f: { hostLocationId?: ID, gateId?: ID, kind?: EntryKind, insideOnly?: boolean, since?: string }, first = 50): Promise<EntryLog[]> {
        const where: Record<string, unknown> = {}
        if (f.hostLocationId) where.hostLocation = { id: f.hostLocationId }
        if (f.gateId) where.gate = { id: f.gateId }
        if (f.kind) where.kind = f.kind
        if (f.insideOnly) where.outAt_is_null = true
        if (f.since) where.inAt_gte = f.since
        const d = await this.client.request<{ allEntryLogs: EntryLog[] }>(
            `query ($where: EntryLogWhere, $first: Int) { allEntryLogs(where: $where, first: $first) { ${ENTRY} } }`, { where, first })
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
        const d = await this.client.request<{ allHostLocations: HostLocation[] }>(
            'query ($siteId: ID!, $search: String, $first: Int) { allHostLocations(siteId: $siteId, search: $search, first: $first) { id name condoUnitName condoUnitType site { id name } } }',
            { siteId, search, first })
        return d.allHostLocations
    }

    async hostsForLocation (hostLocationId: ID): Promise<Host[]> {
        const d = await this.client.request<{ hostsForLocation: Host[] }>(
            `query ($id: ID!) { hostsForLocation(hostLocationId: $id) { ${HOST} } }`, { id: hostLocationId })
        return d.hostsForLocation
    }

    async offlineSnapshot (gateId: ID): Promise<OfflineSnapshot> {
        const d = await this.client.request<{ offlineSnapshot: OfflineSnapshot }>(
            `query ($gateId: ID!) { offlineSnapshot(gateId: $gateId) { generatedAt validUntil gate { id name isActive site { ${SITE} } }
              passes { passId codeHash qrHash visitorName hostLocationId validFrom validTo usesLeft recurrence { daysOfWeek fromTime toTime } }
              regularVisitors { regularVisitorId codeHash qrHash name role hostLocationIds permitExpiresOn }
              hostLocations { id name site { id name } } } }`,
            { gateId })
        return d.offlineSnapshot
    }

    async attendances (regularVisitorId: ID, first = 31): Promise<Attendance[]> {
        const d = await this.client.request<{ allAttendances: Attendance[] }>(
            `query ($where: JSON, $first: Int) { allAttendances(where: $where, first: $first) { ${ATTENDANCE} } }`,
            { where: { regularVisitor: { id: regularVisitorId } }, first })
        return d.allAttendances
    }
}
