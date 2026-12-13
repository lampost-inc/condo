// Visitors waiting for this flat's answer: loaded once, kept current by live events,
// and polled every 5 s while any are pending or while the socket is down
// (the safety net contracts/events.md asks for).

import { useCallback } from 'react'

import { PENDING_POLL_MS } from '../core/config'
import { useLive, useLiveStatus, usePolling } from '../core/live'
import { useApi } from '../core/session'
import { useAsync } from '../core/useAsync'

import type { ID, Visit } from '../core/types'

export function applyVisitEvent (list: Visit[], visit: Visit, hostLocationId: ID): Visit[] {
    if (visit.hostLocation?.id !== hostLocationId) return list
    const rest = list.filter(v => v.id !== visit.id)
    return visit.status === 'pending' ? [visit, ...rest] : rest
}

export function usePendingVisits (hostLocationId: ID): { pending: Visit[], reload: () => Promise<void>, loading: boolean } {
    const api = useApi()
    const status = useLiveStatus()
    const { data, reload, setData, loading } = useAsync(
        () => api.visits({ hostLocationId, status: 'pending' }, 20), [hostLocationId])

    const onVisit = useCallback((visit: Visit) => {
        setData(prev => applyVisitEvent(prev ?? [], visit, hostLocationId))
    }, [hostLocationId, setData])

    useLive('visit.created', e => onVisit(e.data))
    useLive('visit.updated', e => onVisit(e.data))
    useLive('visit.escalated', e => onVisit(e.data.visit))

    const pending = data ?? []
    usePolling(reload, PENDING_POLL_MS, pending.length > 0 || status !== 'ready')

    return { pending, reload, loading }
}
