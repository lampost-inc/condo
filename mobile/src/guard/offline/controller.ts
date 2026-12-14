// GuardOffline: one object the guard screens talk to for gate actions.
//
// Every action is tried online first. When the request fails for network reasons the
// action is checked against the local snapshot (passes, regular visitors), queued with
// its clientRequestId and replayed in order when the server answers again.
// Connectivity is learned from requests themselves: any NetworkError flips the gate to
// offline, any success flips it back, and a heartbeat (the snapshot refresh) keeps
// probing while offline.

import { retryAfterSecOf } from '../../core/gql/client'

import { SnapshotStore } from './snapshotStore'
import { isRetryable, newClientRequestId, SyncQueue } from './syncQueue'
import { checkRegularVisitorOffline, emptyUsage, isSnapshotStale, verifyPassOffline } from './verifier'

import type { GuardApi } from '../api'
import type { CheckInResult, Delivery, OfflineSnapshot, PassRejectReason, VerifyPassResult, Visit, VisitPurpose } from '../types'
import type { SecretStore } from './snapshotStore'
import type { KeyValueStorage, QueuedAction } from './syncQueue'
import type { CodeInput, LocalUsage } from './verifier'

export const SNAPSHOT_REFRESH_MS = 15 * 60 * 1000
const RETRY_TICK_MS = 20 * 1000

export interface GuardOfflineState {
    online: boolean
    queue: QueuedAction[]
    pendingCount: number
    failedCount: number
    snapshotAt: string | null
    snapshotStale: boolean
    durableStorage: boolean
    encryptedCache: boolean
}

export interface PassCheck {
    ok: boolean
    reason: PassRejectReason | null
    visitorName: string | null
    hostLocationName: string | null
    /** True when decided from the local snapshot and queued for the server. */
    offline: boolean
    raw?: VerifyPassResult
}

export interface RegularCheck {
    ok: boolean
    reason: string | null
    name: string | null
    hostLocationNames: string[]
    photoUrl: string | null
    offline: boolean
    raw?: CheckInResult
}

export type QueuedResult<T> = { queued: false, value: T } | { queued: true, clientRequestId: string }

type Listener = (s: GuardOfflineState) => void

export class GuardOffline {
    private online = true
    private snapshot: OfflineSnapshot | null = null
    private usage: LocalUsage = emptyUsage()
    private listeners = new Set<Listener>()
    private timers: ReturnType<typeof setInterval>[] = []
    readonly queue: SyncQueue
    private readonly store: SnapshotStore

    constructor (
        private api: GuardApi,
        private gateId: string,
        storage: KeyValueStorage,
        secrets: SecretStore | null,
        private opts: { durable: boolean, now?: () => Date } = { durable: false },
    ) {
        this.queue = new SyncQueue(storage, `guard.syncQueue.${gateId}`, opts.now)
        this.store = new SnapshotStore(storage, secrets)
        this.queue.subscribe(() => this.emit())
    }

    private now (): Date { return this.opts.now ? this.opts.now() : new Date() }

    /** Loads the cached snapshot and queue, then refreshes from the server. */
    async start (): Promise<void> {
        await this.queue.load()
        this.snapshot = await this.store.load()
        this.emit()
        await this.refreshSnapshot()
        await this.sync()
        this.timers.push(setInterval(() => { void this.refreshSnapshot() }, SNAPSHOT_REFRESH_MS))
        this.timers.push(setInterval(() => {
            if (!this.online || this.queue.pendingCount > 0) void this.heartbeat()
        }, RETRY_TICK_MS))
    }

    stop (): void {
        this.timers.forEach(clearInterval)
        this.timers = []
    }

    subscribe (fn: Listener): () => void {
        this.listeners.add(fn)
        fn(this.state())
        return () => { this.listeners.delete(fn) }
    }

    state (): GuardOfflineState {
        const queue = this.queue.snapshot()
        return {
            online: this.online,
            queue,
            pendingCount: queue.filter(q => q.status === 'pending').length,
            failedCount: queue.filter(q => q.status === 'failed').length,
            snapshotAt: this.snapshot?.generatedAt ?? null,
            snapshotStale: this.snapshot ? isSnapshotStale(this.snapshot, this.now()) : true,
            durableStorage: this.opts.durable,
            encryptedCache: this.store.encrypted,
        }
    }

    getSnapshot (): OfflineSnapshot | null { return this.snapshot }

    private emit () {
        const s = this.state()
        this.listeners.forEach(fn => fn(s))
    }

    private setOnline (online: boolean) {
        if (online === this.online) return
        this.online = online
        this.emit()
        if (online) void this.sync(true)
    }

    /** Runs a request, tracking connectivity. Network failures come back as null. */
    private async tryOnline<T> (fn: () => Promise<T>): Promise<{ ok: true, value: T } | { ok: false, err: unknown }> {
        try {
            const value = await fn()
            this.setOnline(true)
            return { ok: true, value }
        } catch (err) {
            // A rate-limit refusal means the server is up and said "not now". Don't fall
            // back to local checks (that would side-step the limit); let the screen show it.
            if (retryAfterSecOf(err) !== null) {
                this.setOnline(true)
                throw err
            }
            if (isRetryable(err)) {
                this.setOnline(false)
                return { ok: false, err }
            }
            this.setOnline(true)
            throw err
        }
    }

    async refreshSnapshot (): Promise<void> {
        const r = await this.tryOnline(() => this.api.offlineSnapshot(this.gateId))
        if (!r.ok) return
        this.snapshot = r.value
        // Counters only describe actions the server hasn't seen yet.
        if (this.queue.pendingCount === 0) this.usage = emptyUsage()
        await this.store.save(r.value)
        this.emit()
    }

    private async heartbeat () {
        if (this.queue.pendingCount > 0) await this.sync()
        else await this.refreshSnapshot()
    }

    /** Replays the queue. Returns how many actions reached the server. */
    async sync (force = false): Promise<number> {
        const result = await this.queue.flush(async (action) => this.replay(action), { force })
        if (result.sent > 0) this.setOnline(true)
        if (result.rateLimited) this.setOnline(true)
        else if (result.stoppedByNetwork && result.sent === 0 && this.queue.pendingCount > 0) this.setOnline(false)
        if (result.remaining === 0 && result.sent > 0) await this.refreshSnapshot()
        return result.sent
    }

    private async replay (action: QueuedAction): Promise<unknown> {
        // The queue stores each action's own input exactly as built in this file.
        const d = action.data as any
        switch (action.kind) {
            case 'createVisitRequest': return this.api.createVisitRequest(d)
            case 'verifyPass': return this.api.verifyPass(d)
            case 'checkInRegularVisitor': return this.api.checkIn(d)
            case 'checkOutRegularVisitor': return this.api.checkOut(d)
            case 'logDelivery': return this.api.logDelivery(d)
            case 'markExit': return this.api.markExit(d)
        }
    }

    private hostLocationName (id: string | null | undefined): string | null {
        if (!id) return null
        return this.snapshot?.hostLocations.find(h => h.id === id)?.name ?? null
    }

    // ------------------------------------------------------------------ actions

    async verifyPass (input: CodeInput): Promise<PassCheck> {
        const clientRequestId = newClientRequestId()
        const data = { gateId: this.gateId, ...input, clientRequestId }
        if (this.online || !this.snapshot) {
            const r = await this.tryOnline(() => this.api.verifyPass(data))
            if (r.ok) {
                return {
                    ok: r.value.ok,
                    reason: r.value.reason ?? null,
                    visitorName: r.value.pass?.visitorName ?? null,
                    hostLocationName: r.value.pass?.hostLocation?.name ?? null,
                    offline: false,
                    raw: r.value,
                }
            }
        }
        if (!this.snapshot) return { ok: false, reason: 'not_found', visitorName: null, hostLocationName: null, offline: true }
        const local = verifyPassOffline(this.snapshot, input, this.now(), this.usage)
        if (local.ok && local.pass) {
            this.usage.passUses[local.pass.passId] = (this.usage.passUses[local.pass.passId] ?? 0) + 1
            await this.queue.enqueue({ clientRequestId, kind: 'verifyPass', data, label: `Pass · ${local.pass.visitorName}` })
        }
        return {
            ok: local.ok,
            reason: local.reason,
            visitorName: local.pass?.visitorName ?? null,
            hostLocationName: this.hostLocationName(local.pass?.hostLocationId),
            offline: true,
        }
    }

    async regularVisitor (input: CodeInput, direction: 'in' | 'out'): Promise<RegularCheck> {
        const clientRequestId = newClientRequestId()
        const data = { gateId: this.gateId, ...input, clientRequestId }
        if (this.online || !this.snapshot) {
            const r = await this.tryOnline(() => (direction === 'in' ? this.api.checkIn(data) : this.api.checkOut(data)))
            if (r.ok) {
                const rv = r.value.regularVisitor
                return {
                    ok: r.value.ok,
                    reason: r.value.reason ?? null,
                    name: rv?.name ?? null,
                    hostLocationNames: rv?.hostLocations?.map(h => h.name ?? '').filter(Boolean) ?? [],
                    photoUrl: rv?.photo?.publicUrl ?? null,
                    offline: false,
                    raw: r.value,
                }
            }
        }
        if (!this.snapshot) return { ok: false, reason: 'not_found', name: null, hostLocationNames: [], photoUrl: null, offline: true }
        const local = checkRegularVisitorOffline(this.snapshot, input, direction, this.now(), this.usage)
        if (local.ok && local.regularVisitor) {
            this.usage.insideRegulars[local.regularVisitor.regularVisitorId] = direction === 'in'
            await this.queue.enqueue({
                clientRequestId,
                kind: direction === 'in' ? 'checkInRegularVisitor' : 'checkOutRegularVisitor',
                data,
                label: `${direction === 'in' ? 'In' : 'Out'} · ${local.regularVisitor.name}`,
            })
        }
        return {
            ok: local.ok,
            reason: local.reason,
            name: local.regularVisitor?.name ?? null,
            hostLocationNames: (local.regularVisitor?.hostLocationIds ?? []).map(id => this.hostLocationName(id) ?? '').filter(Boolean),
            photoUrl: null,
            offline: true,
        }
    }

    async createVisit (input: {
        hostLocationId: string, visitorName: string, visitorPhone?: string | null, purpose: VisitPurpose,
        note?: string | null, photo?: { uri: string, name: string, type: string } | null,
    }): Promise<QueuedResult<Visit>> {
        const clientRequestId = newClientRequestId()
        const data = { gateId: this.gateId, ...input, clientRequestId }
        const r = await this.tryOnline(() => this.api.createVisitRequest(data))
        if (r.ok) return { queued: false, value: r.value }
        await this.queue.enqueue({ clientRequestId, kind: 'createVisitRequest', data, label: `Visitor · ${input.visitorName}` })
        return { queued: true, clientRequestId }
    }

    async logDelivery (input: {
        hostLocationId: string, courier?: string | null, note?: string | null,
        photo?: { uri: string, name: string, type: string } | null, visitId?: string | null,
    }): Promise<QueuedResult<Delivery>> {
        const clientRequestId = newClientRequestId()
        const data = { gateId: this.gateId, ...input, clientRequestId }
        const r = await this.tryOnline(() => this.api.logDelivery(data))
        if (r.ok) return { queued: false, value: r.value }
        await this.queue.enqueue({ clientRequestId, kind: 'logDelivery', data, label: `Parcel · ${this.hostLocationName(input.hostLocationId) ?? 'flat'}` })
        return { queued: true, clientRequestId }
    }

    async markExit (entryLogId: string, label: string): Promise<{ queued: boolean }> {
        const clientRequestId = newClientRequestId()
        const data = { entryLogId, gateId: this.gateId, clientRequestId }
        const r = await this.tryOnline(() => this.api.markExit(data))
        if (r.ok) return { queued: false }
        await this.queue.enqueue({ clientRequestId, kind: 'markExit', data, label: `Exit · ${label}` })
        return { queued: true }
    }
}
