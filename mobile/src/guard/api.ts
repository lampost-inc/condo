// The guard's view of the Gate API. Queries and field selections live once in the
// shell's GateApi (src/core/gql/operations.ts); this adapter only reshapes calls into
// the small surface the offline controller and guard screens use, so tests can fake it.

import type { GateApi } from '../core/gql/operations'
import type {
    CheckInResult,
    Delivery,
    EntryLog,
    Host,
    HostLocation,
    OfflineSnapshot,
    VerifyPassResult,
    Visit,
    VisitPurpose,
} from './types'

export interface UploadFile { uri: string, name: string, type: string }

export interface CodeData { gateId: string, code?: string, qrToken?: string, clientRequestId: string }

export interface GuardApi {
    offlineSnapshot (gateId: string): Promise<OfflineSnapshot>
    verifyPass (data: CodeData): Promise<VerifyPassResult>
    checkIn (data: CodeData): Promise<CheckInResult>
    checkOut (data: CodeData): Promise<CheckInResult>
    createVisitRequest (data: {
        gateId: string, hostLocationId: string, visitorName: string, visitorPhone?: string | null,
        purpose: VisitPurpose, note?: string | null, photo?: UploadFile | null, clientRequestId: string,
    }): Promise<Visit>
    cancelVisitRequest (visitId: string): Promise<Visit>
    logDelivery (data: {
        gateId: string, hostLocationId: string, courier?: string | null, note?: string | null,
        photo?: UploadFile | null, visitId?: string | null, clientRequestId: string,
    }): Promise<Delivery>
    /** Contract 1.1: replaying the same clientRequestId returns the same EntryLog. */
    markExit (data: { entryLogId: string, gateId: string, clientRequestId: string }): Promise<EntryLog>
    gateVisits (gateId: string, since: string): Promise<Visit[]>
    visit (id: string): Promise<Visit | null>
    deliveriesAtGate (gateId: string): Promise<Delivery[]>
    /** Online only: a wrong code must be judged (and rate-limited) by the server. */
    collectDelivery (deliveryId: string, otp: string): Promise<Delivery>
    insideNow (gateId: string): Promise<EntryLog[]>
    searchHostLocations (siteId: string, search: string): Promise<HostLocation[]>
    hostsForLocation (hostLocationId: string): Promise<Host[]>
}

/* The shell's types and the guard's mirror the same contract; casts bridge nominal differences. */
export function guardApiFrom (api: GateApi): GuardApi {
    return {
        offlineSnapshot: (gateId) => api.offlineSnapshot(gateId) as Promise<any>,
        verifyPass: (data) => api.verifyPass(data) as Promise<any>,
        checkIn: (data) => api.checkInRegularVisitor(data) as Promise<any>,
        checkOut: (data) => api.checkOutRegularVisitor(data) as Promise<any>,
        createVisitRequest: (data) => api.createVisitRequest(data as any) as Promise<any>,
        cancelVisitRequest: (visitId) => api.cancelVisitRequest(visitId) as Promise<any>,
        logDelivery: (data) => api.logDelivery(data as any) as Promise<any>,
        markExit: ({ entryLogId, gateId, clientRequestId }) => api.markExit(entryLogId, gateId, clientRequestId) as Promise<any>,
        gateVisits: (gateId, since) => api.visits({ gateId, since }) as Promise<any>,
        visit: (id) => api.visit(id) as Promise<any>,
        deliveriesAtGate: (gateId) => api.deliveries({ gateId, statusIn: ['at_gate'] }) as Promise<any>,
        collectDelivery: (deliveryId, otp) => api.collectDeliveryAtGate(deliveryId, otp) as Promise<any>,
        insideNow: (gateId) => api.insideNow(gateId) as Promise<any>,
        searchHostLocations: (siteId, search) => api.hostLocations(siteId, search || undefined) as Promise<any>,
        hostsForLocation: (id) => api.hostsForLocation(id) as Promise<any>,
    }
}
