// Persistent, ordered queue of guard actions taken while offline.
//
// - Every action carries a clientRequestId (also sent to the server), so replaying
//   an action that already reached the server is harmless: the server returns the
//   record it created the first time.
// - Actions replay strictly in the order they were taken. A network failure stops
//   the flush and keeps the action at the head for the next try (with backoff).
// - A business rejection (the server says no) does not block the queue: the action
//   moves to `failed` with the server's message so the guard can see it.
// - A rate-limit refusal (contract 2.1: TOO_MANY_REQUESTS / HTTP 429) holds the whole
//   queue for the server's retryAfterSec. Even a forced flush (network back) waits,
//   so a reconnecting gate phone can't hammer the server.

import { retryAfterSecOf } from '../../core/gql/client'

export type QueuedKind =
    | 'createVisitRequest'
    | 'verifyPass'
    | 'checkInRegularVisitor'
    | 'checkOutRegularVisitor'
    | 'logDelivery'
    | 'markExit'

export interface QueuedAction {
    clientRequestId: string
    kind: QueuedKind
    /** The mutation's `data` input, including clientRequestId */
    data: Record<string, unknown>
    /** Short human label for the offline list, e.g. "Pass 482913" */
    label: string
    createdAt: string
    attempts: number
    nextAttemptAt: string | null
    status: 'pending' | 'failed'
    lastError: string | null
    /** Set by a rate-limit refusal: no attempt before this time, even when forced. */
    holdUntil?: string | null
}

export interface KeyValueStorage {
    getItem (key: string): Promise<string | null>
    setItem (key: string, value: string): Promise<void>
}

export type Executor = (action: QueuedAction) => Promise<unknown>

export interface FlushResult {
    sent: number
    failed: number
    remaining: number
    stoppedByNetwork: boolean
    /** True when the server rate-limited the head action and the queue is on hold. */
    rateLimited: boolean
}

export class RetryableError extends Error {
    retryable = true
    constructor (message: string) {
        super(message)
        this.name = 'RetryableError'
    }
}

/** Default rule: fetch-level failures and 5xx are retryable; GraphQL errors are not. */
export function isRetryable (err: unknown): boolean {
    if (!err || typeof err !== 'object') return false
    const e = err as { retryable?: boolean, name?: string, message?: string, status?: number }
    if (e.retryable === true) return true
    if (e.name === 'NetworkError') return true
    if (e.name === 'TypeError' && /network|fetch/i.test(e.message ?? '')) return true
    if (e.name === 'AbortError') return true
    if (typeof e.status === 'number' && (e.status >= 500 || e.status === 408 || e.status === 429)) return true
    return false
}

const MAX_BACKOFF_MS = 60_000

export function backoffMs (attempts: number): number {
    return Math.min(MAX_BACKOFF_MS, 2000 * 2 ** Math.max(0, attempts - 1))
}

export class SyncQueue {
    private items: QueuedAction[] = []
    private loaded = false
    private flushing: Promise<FlushResult> | null = null
    private listeners = new Set<(items: QueuedAction[]) => void>()

    constructor (
        private storage: KeyValueStorage,
        private key = 'guard.syncQueue.v1',
        private now: () => Date = () => new Date(),
    ) {}

    async load (): Promise<QueuedAction[]> {
        if (!this.loaded) {
            const raw = await this.storage.getItem(this.key)
            try {
                const parsed = raw ? JSON.parse(raw) : []
                this.items = Array.isArray(parsed) ? parsed : []
            } catch {
                this.items = []
            }
            this.loaded = true
        }
        return this.snapshot()
    }

    snapshot (): QueuedAction[] {
        return this.items.map(i => ({ ...i }))
    }

    get pendingCount (): number {
        return this.items.filter(i => i.status === 'pending').length
    }

    subscribe (fn: (items: QueuedAction[]) => void): () => void {
        this.listeners.add(fn)
        return () => { this.listeners.delete(fn) }
    }

    private async persist () {
        await this.storage.setItem(this.key, JSON.stringify(this.items))
        const copy = this.snapshot()
        this.listeners.forEach(fn => fn(copy))
    }

    /** Adds an action; a second enqueue with the same clientRequestId is ignored. */
    async enqueue (input: Pick<QueuedAction, 'clientRequestId' | 'kind' | 'data' | 'label'>): Promise<QueuedAction> {
        await this.load()
        const existing = this.items.find(i => i.clientRequestId === input.clientRequestId)
        if (existing) return { ...existing }
        const action: QueuedAction = {
            clientRequestId: input.clientRequestId,
            kind: input.kind,
            data: { ...input.data, clientRequestId: input.clientRequestId },
            label: input.label,
            createdAt: this.now().toISOString(),
            attempts: 0,
            nextAttemptAt: null,
            status: 'pending',
            lastError: null,
        }
        this.items.push(action)
        await this.persist()
        return { ...action }
    }

    /** Removes a failed action the guard has seen. */
    async dismiss (clientRequestId: string): Promise<void> {
        await this.load()
        this.items = this.items.filter(i => !(i.clientRequestId === clientRequestId && i.status === 'failed'))
        await this.persist()
    }

    /**
     * Sends pending actions in order. Concurrent calls share one run.
     * `force` ignores backoff (e.g. the network just came back).
     */
    flush (execute: Executor, opts: { force?: boolean, retryable?: (err: unknown) => boolean } = {}): Promise<FlushResult> {
        if (!this.flushing) {
            this.flushing = this.run(execute, opts).finally(() => { this.flushing = null })
        }
        return this.flushing
    }

    private async run (execute: Executor, opts: { force?: boolean, retryable?: (err: unknown) => boolean }): Promise<FlushResult> {
        await this.load()
        const retryable = opts.retryable ?? isRetryable
        let sent = 0
        let failed = 0
        let stoppedByNetwork = false
        let rateLimited = false

        for (;;) {
            const head = this.items.find(i => i.status === 'pending')
            if (!head) break
            const nowMs = this.now().getTime()
            if (head.holdUntil && Date.parse(head.holdUntil) > nowMs) {
                rateLimited = true
                break
            }
            if (!opts.force && head.nextAttemptAt && Date.parse(head.nextAttemptAt) > nowMs) {
                stoppedByNetwork = true
                break
            }
            try {
                await execute({ ...head })
                this.items = this.items.filter(i => i !== head)
                sent++
                await this.persist()
            } catch (err) {
                head.attempts += 1
                head.lastError = err instanceof Error ? err.message : String(err)
                const retryAfterSec = retryAfterSecOf(err)
                if (retryAfterSec !== null) {
                    const until = new Date(this.now().getTime() + retryAfterSec * 1000).toISOString()
                    head.holdUntil = until
                    head.nextAttemptAt = until
                    await this.persist()
                    rateLimited = true
                    break
                }
                head.holdUntil = null
                if (retryable(err)) {
                    head.nextAttemptAt = new Date(this.now().getTime() + backoffMs(head.attempts)).toISOString()
                    await this.persist()
                    stoppedByNetwork = true
                    break
                }
                head.status = 'failed'
                head.nextAttemptAt = null
                failed++
                await this.persist()
            }
        }
        return { sent, failed, remaining: this.pendingCount, stoppedByNetwork, rateLimited }
    }
}

/** RFC 4122-style v4 id without native crypto (ids only need to be unique, not secret). */
export function newClientRequestId (rand: () => number = Math.random): string {
    const hex = (n: number) => Math.floor(rand() * 16 ** n).toString(16).padStart(n, '0')
    const variant = (8 + Math.floor(rand() * 4)).toString(16)
    return `${hex(8)}-${hex(4)}-4${hex(3)}-${variant}${hex(3)}-${hex(12)}`
}
