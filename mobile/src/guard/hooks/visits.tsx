// The visits this gate is tracking during the shift: loaded at start, kept current by
// live events, and polled every few seconds while any visitor is still waiting
// (the safety net contracts/events.md asks for).

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'

import { PENDING_POLL_MS } from '../../core/config'
import { useLive, usePolling } from '../../core/live'
import { useGuard } from '../context'

import type { Visit } from '../types'

interface VisitsValue {
    visits: Visit[]
    /** Pending first, then the most recent decisions not yet dismissed. */
    active: Visit[]
    upsert: (v: Visit) => void
    dismiss: (id: string) => void
    refresh: () => Promise<void>
    /** Phone the guard may call for a visit's location (revealed by the server after escalation). */
    phoneFor: (visit: Visit) => string | null
}

const VisitsContext = createContext<VisitsValue | null>(null)

function startOfShift (now = new Date()): string {
    return new Date(now.getTime() - 12 * 3600 * 1000).toISOString()
}

export function mergeVisits (list: Visit[], incoming: Visit[]): Visit[] {
    const map = new Map(list.map(v => [v.id, v]))
    for (const v of incoming) {
        const old = map.get(v.id)
        if (!old || Date.parse(v.updatedAt) >= Date.parse(old.updatedAt)) map.set(v.id, v)
    }
    return [...map.values()].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
}

export function VisitsProvider ({ children, live = true }: { children: React.ReactNode, live?: boolean }): React.JSX.Element {
    const { api, gateId, state } = useGuard()
    const [visits, setVisits] = useState<Visit[]>([])
    const [dismissed, setDismissed] = useState<Set<string>>(new Set())
    const [phones, setPhones] = useState<Record<string, string | null>>({})
    const since = useRef(startOfShift())

    const upsert = useCallback((v: Visit) => setVisits(list => mergeVisits(list, [v])), [])
    const dismiss = useCallback((id: string) => setDismissed(d => new Set(d).add(id)), [])

    const refresh = useCallback(async () => {
        try {
            const fresh = await api.gateVisits(gateId, since.current)
            setVisits(list => mergeVisits(list, fresh))
        } catch {
            // offline: keep what we have; the banner explains
        }
    }, [api, gateId])

    useEffect(() => { void refresh() }, [refresh])

    const hasPending = visits.some(v => v.status === 'pending' && !dismissed.has(v.id))
    usePolling(refresh, PENDING_POLL_MS, hasPending && state.online)

    // Look up a phone once a visit escalates or gets no answer (once per location).
    const asked = useRef(new Set<string>())
    useEffect(() => {
        const need = visits.filter(v => (v.status === 'no_response' || (v.status === 'pending' && v.escalationLevel > 1))
            && !asked.current.has(v.hostLocation.id))
        for (const v of need) {
            asked.current.add(v.hostLocation.id)
            api.hostsForLocation(v.hostLocation.id)
                .then(hosts => {
                    const sorted = [...hosts].sort((a, b) => a.escalationOrder - b.escalationOrder)
                    const phone = sorted.find(h => h.phone)?.phone ?? null
                    setPhones(p => ({ ...p, [v.hostLocation.id]: phone }))
                })
                .catch(() => undefined)
        }
    }, [visits, api])

    const value = useMemo<VisitsValue>(() => {
        const visible = visits.filter(v => !dismissed.has(v.id) && v.status !== 'cancelled')
        const active = [
            ...visible.filter(v => v.status === 'pending'),
            ...visible.filter(v => v.status !== 'pending').slice(0, 6),
        ]
        return { visits, active, upsert, dismiss, refresh, phoneFor: (v) => phones[v.hostLocation.id] ?? null }
    }, [visits, dismissed, upsert, dismiss, refresh, phones])

    return (
        <VisitsContext.Provider value={value}>
            {live ? <LiveVisits upsert={upsert} gateId={gateId} /> : null}
            {children}
        </VisitsContext.Provider>
    )
}

function LiveVisits ({ upsert, gateId }: { upsert: (v: Visit) => void, gateId: string }): null {
    const forThisGate = (v: Visit) => !v.gate?.id || v.gate.id === gateId
    useLive('visit.updated', e => { if (forThisGate(e.data as unknown as Visit)) upsert(e.data as unknown as Visit) })
    useLive('visit.created', e => { if (forThisGate(e.data as unknown as Visit)) upsert(e.data as unknown as Visit) })
    useLive('visit.escalated', e => { const v = e.data.visit as unknown as Visit; if (forThisGate(v)) upsert(v) })
    return null
}

export function useGateVisits (): VisitsValue {
    const ctx = useContext(VisitsContext)
    if (!ctx) throw new Error('useGateVisits must be used inside <VisitsProvider>')
    return ctx
}
