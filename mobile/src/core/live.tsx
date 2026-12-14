// Live events from the Gate service over WebSocket (contracts/events.md), with
// auto-reconnect, plus a polling helper used as the safety net the contract asks for.
//
//   const live = useLiveClient()            // the shared connection
//   useLive('visit.updated', e => ...)      // subscribe inside a component
//   const status = useLiveStatus()          // 'connecting' | 'ready' | 'offline'
//   usePolling(fetchFn, 5000, enabled)      // re-run while enabled

import React, { createContext, useCallback, useContext, useEffect, useEffectEvent, useMemo, useSyncExternalStore } from 'react'
import { AppState } from 'react-native'

import { GATE_WS_URL } from './config'
import { useSession } from './session'

import type { LiveEvent, LiveEventType } from './types'

export type LiveStatus = 'idle' | 'connecting' | 'ready' | 'offline'

type Listener = (event: LiveEvent) => void

export interface LiveClientOptions {
    url: string
    /** Optional token source; without it the client uses the token given to setToken(). */
    getToken?: () => string | null
    onUnauthenticated?: () => void
    WebSocketImpl?: typeof WebSocket
    minBackoffMs?: number
    maxBackoffMs?: number
}

/** Framework-free client; one per app. Safe to start/stop repeatedly. */
export class LiveClient {
    private ws: WebSocket | null = null
    private listeners = new Map<string, Set<Listener>>()
    private statusListeners = new Set<(s: LiveStatus) => void>()
    private retry = 0
    private timer: ReturnType<typeof setTimeout> | null = null
    private wanted = false
    private _status: LiveStatus = 'idle'
    private token: string | null = null

    constructor (private readonly opts: LiveClientOptions) {}

    /** Token used for the next connection (when no getToken option was given). */
    setToken (token: string | null): void {
        this.token = token
    }

    get status (): LiveStatus { return this._status }

    start (): void {
        this.wanted = true
        if (!this.ws) this.connect()
    }

    stop (): void {
        this.wanted = false
        if (this.timer) clearTimeout(this.timer)
        this.timer = null
        const ws = this.ws
        this.ws = null
        if (ws) {
            ws.onclose = null
            ws.close()
        }
        this.setStatus('idle')
    }

    /** Subscribe to one event type, or '*' for all. Returns an unsubscribe function. */
    on (type: LiveEventType | '*', fn: Listener): () => void {
        let set = this.listeners.get(type)
        if (!set) { set = new Set(); this.listeners.set(type, set) }
        set.add(fn)
        return () => { set?.delete(fn) }
    }

    onStatus (fn: (s: LiveStatus) => void): () => void {
        this.statusListeners.add(fn)
        return () => { this.statusListeners.delete(fn) }
    }

    /** Deliver an event as if it came from the server (used for push taps and in tests). */
    emit (event: LiveEvent): void {
        this.listeners.get(event.type)?.forEach(fn => fn(event))
        this.listeners.get('*')?.forEach(fn => fn(event))
    }

    private setStatus (s: LiveStatus): void {
        if (this._status === s) return
        this._status = s
        this.statusListeners.forEach(fn => fn(s))
    }

    private connect (): void {
        const token = this.opts.getToken ? this.opts.getToken() : this.token
        if (!token) { this.setStatus('idle'); return }
        const WS = this.opts.WebSocketImpl ?? WebSocket
        this.setStatus('connecting')
        let ws: WebSocket
        try {
            ws = new WS(this.opts.url)
        } catch {
            this.scheduleReconnect()
            return
        }
        this.ws = ws
        ws.onopen = () => {
            ws.send(JSON.stringify({ type: 'auth', token }))
        }
        ws.onmessage = (msg: { data: unknown }) => {
            let parsed: { type?: string } | null = null
            try { parsed = JSON.parse(String(msg.data)) } catch { return }
            if (!parsed?.type) return
            if (parsed.type === 'ready') {
                this.retry = 0
                this.setStatus('ready')
                return
            }
            this.emit(parsed as LiveEvent)
        }
        ws.onerror = () => { /* onclose follows and handles the retry */ }
        ws.onclose = (ev: { code?: number }) => {
            this.ws = null
            if (ev?.code === 4401) {
                this.wanted = false
                this.setStatus('offline')
                this.opts.onUnauthenticated?.()
                return
            }
            this.scheduleReconnect()
        }
    }

    private scheduleReconnect (): void {
        this.setStatus('offline')
        if (!this.wanted) return
        const min = this.opts.minBackoffMs ?? 1000
        const max = this.opts.maxBackoffMs ?? 30000
        const delay = Math.min(max, min * 2 ** this.retry) * (0.75 + Math.random() * 0.5)
        this.retry += 1
        this.timer = setTimeout(() => {
            this.timer = null
            if (this.wanted && !this.ws) this.connect()
        }, delay)
    }
}

const LiveContext = createContext<LiveClient | null>(null)

/** Owns the shared LiveClient: connects while signed in and the app is in the foreground. */
export function LiveProvider ({ children, client: injected }: { children: React.ReactNode, client?: LiveClient }): React.JSX.Element {
    const { token, signOut } = useSession()
    const client = useMemo(() => injected ?? new LiveClient({
        url: GATE_WS_URL,
        onUnauthenticated: () => { void signOut() },
    }), [injected, signOut])

    useEffect(() => {
        client.setToken(token)
        if (!token) { client.stop(); return }
        client.start()
        const sub = AppState.addEventListener('change', state => {
            if (state === 'active') client.start()
            else if (state === 'background') client.stop()
        })
        return () => { sub.remove(); client.stop() }
    }, [client, token])

    return <LiveContext.Provider value={client}>{children}</LiveContext.Provider>
}

export function useLiveClient (): LiveClient {
    const c = useContext(LiveContext)
    if (!c) throw new Error('useLiveClient must be used inside <LiveProvider>')
    return c
}

/** Subscribe to a live event type for the lifetime of the component. */
export function useLive<T extends LiveEventType> (type: T | '*', handler: (event: Extract<LiveEvent, { type: T }>) => void): void {
    const client = useLiveClient()
    const onEvent = useEffectEvent((e: LiveEvent) => handler(e as Extract<LiveEvent, { type: T }>))
    useEffect(() => client.on(type, e => onEvent(e)), [client, type])
}

export function useLiveStatus (): LiveStatus {
    const client = useLiveClient()
    return useSyncExternalStore(
        useCallback(onChange => client.onStatus(onChange), [client]),
        () => client.status,
    )
}

/** Call fn every intervalMs while enabled and the app is in the foreground. */
export function usePolling (fn: () => unknown, intervalMs: number, enabled: boolean): void {
    const tick = useEffectEvent(() => { void fn() })
    useEffect(() => {
        if (!enabled) return
        let timer: ReturnType<typeof setInterval> | null = setInterval(() => { tick() }, intervalMs)
        const sub = AppState.addEventListener('change', state => {
            if (state === 'active' && !timer) {
                tick()
                timer = setInterval(() => { tick() }, intervalMs)
            } else if (state !== 'active' && timer) {
                clearInterval(timer)
                timer = null
            }
        })
        return () => { if (timer) clearInterval(timer); sub.remove() }
    }, [intervalMs, enabled])
}
