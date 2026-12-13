// Guard-side GraphQL operations (contracts/schema.graphql v1).
// Takes any client with a `request(query, variables)` method, so it works with the
// shell's GraphQLClient, the mock server and test fakes alike.

import type {
    CheckInResult,
    Delivery,
    EntryLog,
    Host,
    HostLocation,
    OfflineSnapshot,
    Visit,
    VerifyPassResult,
    VisitPurpose,
} from './types'

export interface RequestClient {
    request<TData, TVars extends object = Record<string, unknown>> (query: string, variables?: TVars): Promise<TData>
}

export interface UploadFile { uri: string, name: string, type: string }

const VISIT = `
    id status purpose visitorName visitorPhone note escalationLevel nextEscalationAt
    decidedAt createdAt updatedAt clientRequestId
    photo { id publicUrl }
    gate { id name }
    hostLocation { id name }
    decidedBy { id name }
`
const ENTRY = 'id kind sourceId personName inAt outAt gate { id name } hostLocation { id name }'
const DELIVERY = 'id status courier note receivedAt collectedAt photo { id publicUrl } gate { id name } hostLocation { id name }'
const REGULAR = 'id name phone role permitExpiresOn isInside photo { id publicUrl } hostLocations { id name }'

export const GUARD_DUTY_LOGIN = `mutation GuardDutyLogin($data: GuardDutyLoginInput!) {
    guardDutyLogin(data: $data) {
        token
        me { role name guardDevice { id deviceId gate { id name } } site { id name siteType timezone approvalTimeoutSec maxEscalationLevel } }
    }
}`

export interface GuardSessionInfo {
    token: string
    me: {
        role: string
        name?: string | null
        guardDevice?: { id: string, deviceId: string, gate: { id: string, name: string } } | null
        site?: { id: string, name: string, siteType: 'society' | 'factory', timezone: string, approvalTimeoutSec: number, maxEscalationLevel: number } | null
    }
}

export function createGuardApi (client: RequestClient) {
    return {
        async dutyLogin (data: { gateId: string, deviceId: string, pin: string, guardName: string }): Promise<GuardSessionInfo> {
            const r = await client.request<{ guardDutyLogin: GuardSessionInfo }>(GUARD_DUTY_LOGIN, { data })
            return r.guardDutyLogin
        },

        async searchHostLocations (siteId: string, search: string, first = 30): Promise<HostLocation[]> {
            const r = await client.request<{ allHostLocations: HostLocation[] }>(
                'query HL($siteId: ID!, $search: String, $first: Int) { allHostLocations(siteId: $siteId, search: $search, first: $first) { id name condoUnitName } }',
                { siteId, search: search || null, first },
            )
            return r.allHostLocations
        },

        async hostsForLocation (hostLocationId: string): Promise<Host[]> {
            const r = await client.request<{ hostsForLocation: Host[] }>(
                'query H($id: ID!) { hostsForLocation(hostLocationId: $id) { id name phone escalationOrder receivesApprovals isLocationHead } }',
                { id: hostLocationId },
            )
            return r.hostsForLocation
        },

        async createVisitRequest (data: {
            gateId: string, hostLocationId: string, visitorName: string, visitorPhone?: string | null,
            purpose: VisitPurpose, note?: string | null, photo?: UploadFile | null, clientRequestId: string,
        }): Promise<Visit> {
            const r = await client.request<{ createVisitRequest: Visit }>(
                `mutation CV($data: CreateVisitRequestInput!) { createVisitRequest(data: $data) { ${VISIT} } }`, { data })
            return r.createVisitRequest
        },

        async cancelVisitRequest (visitId: string): Promise<Visit> {
            const r = await client.request<{ cancelVisitRequest: Visit }>(
                `mutation CX($data: CancelVisitRequestInput!) { cancelVisitRequest(data: $data) { ${VISIT} } }`, { data: { visitId } })
            return r.cancelVisitRequest
        },

        async gateVisits (gateId: string, since: string): Promise<Visit[]> {
            const r = await client.request<{ allVisits: Visit[] }>(
                `query GV($gateId: ID!, $since: DateTime) { allVisits(where: { gate: { id: $gateId }, createdAt_gte: $since }, first: 50, sortBy: ["createdAt_DESC"]) { ${VISIT} } }`,
                { gateId, since })
            return r.allVisits
        },

        async visit (id: string): Promise<Visit | null> {
            const r = await client.request<{ Visit: Visit | null }>(`query V($id: ID!) { Visit(where: { id: $id }) { ${VISIT} } }`, { id })
            return r.Visit
        },

        async verifyPass (data: { gateId: string, code?: string, qrToken?: string, clientRequestId: string }): Promise<VerifyPassResult> {
            const r = await client.request<{ verifyPass: VerifyPassResult }>(
                `mutation VP($data: VerifyPassInput!) { verifyPass(data: $data) { ok reason pass { id visitorName kind validFrom validTo uses maxUses hostLocation { id name } } entryLog { ${ENTRY} } } }`,
                { data })
            return r.verifyPass
        },

        async checkIn (data: { gateId: string, code?: string, qrToken?: string, clientRequestId: string }): Promise<CheckInResult> {
            const r = await client.request<{ checkInRegularVisitor: CheckInResult }>(
                `mutation CI($data: RegularVisitorCodeInput!) { checkInRegularVisitor(data: $data) { ok reason attendance { id inAt outAt gate { id name } } regularVisitor { ${REGULAR} } } }`,
                { data })
            return r.checkInRegularVisitor
        },

        async checkOut (data: { gateId: string, code?: string, qrToken?: string, clientRequestId: string }): Promise<CheckInResult> {
            const r = await client.request<{ checkOutRegularVisitor: CheckInResult }>(
                `mutation CO($data: RegularVisitorCodeInput!) { checkOutRegularVisitor(data: $data) { ok reason attendance { id inAt outAt gate { id name } } regularVisitor { ${REGULAR} } } }`,
                { data })
            return r.checkOutRegularVisitor
        },

        async logDelivery (data: {
            gateId: string, hostLocationId: string, courier?: string | null, note?: string | null,
            photo?: UploadFile | null, visitId?: string | null, clientRequestId: string,
        }): Promise<Delivery> {
            const r = await client.request<{ logDelivery: Delivery }>(
                `mutation LD($data: LogDeliveryInput!) { logDelivery(data: $data) { ${DELIVERY} } }`, { data })
            return r.logDelivery
        },

        async deliveriesAtGate (gateId: string): Promise<Delivery[]> {
            const r = await client.request<{ allDeliveries: Delivery[] }>(
                `query D($gateId: ID!) { allDeliveries(where: { gate: { id: $gateId }, status: at_gate }, first: 100) { ${DELIVERY} } }`, { gateId })
            return r.allDeliveries
        },

        async insideNow (gateId: string): Promise<EntryLog[]> {
            const r = await client.request<{ insideNow: EntryLog[] }>(`query IN($gateId: ID!) { insideNow(gateId: $gateId) { ${ENTRY} } }`, { gateId })
            return r.insideNow
        },

        async markExit (data: { entryLogId: string, gateId: string, clientRequestId?: string }): Promise<EntryLog> {
            // markExit's input has no clientRequestId in contract v1; marking an exit twice is harmless.
            const r = await client.request<{ markExit: EntryLog }>(
                `mutation MX($data: MarkExitInput!) { markExit(data: $data) { ${ENTRY} } }`,
                { data: { entryLogId: data.entryLogId, gateId: data.gateId } })
            return r.markExit
        },

        async offlineSnapshot (gateId: string): Promise<OfflineSnapshot> {
            const r = await client.request<{ offlineSnapshot: OfflineSnapshot }>(`query OS($gateId: ID!) { offlineSnapshot(gateId: $gateId) {
                gate { id name site { id name timezone siteType } }
                generatedAt validUntil
                passes { passId codeHash qrHash visitorName hostLocationId validFrom validTo usesLeft recurrence { daysOfWeek fromTime toTime } }
                regularVisitors { regularVisitorId codeHash qrHash name role hostLocationIds permitExpiresOn }
                hostLocations { id name condoUnitName }
            } }`, { gateId })
            return r.offlineSnapshot
        },

        async registerPushDevice (token: string, platform: 'ios' | 'android') {
            await client.request('mutation RP($data: RegisterPushDeviceInput!) { registerPushDevice(data: $data) { id } }',
                { data: { token, platform, app: 'guard' } })
        },
    }
}

export type GuardApi = ReturnType<typeof createGuardApi>
