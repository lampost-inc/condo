// Load data for a screen: { data, error, loading, reload, setData }.
// Keeps the last good data while reloading, so lists don't flash empty.

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'

export interface AsyncState<T> {
    data: T | undefined
    error: unknown
    loading: boolean
    /** Re-run the loader. Resolves when done; never throws. */
    reload: () => Promise<void>
    setData: (updater: T | ((prev: T | undefined) => T)) => void
}

function sameDeps (a: unknown[], b: unknown[]): boolean {
    return a.length === b.length && a.every((v, i) => Object.is(v, b[i]))
}

export function useAsync<T> (loader: () => Promise<T>, deps: unknown[], enabled = true): AsyncState<T> {
    const [data, setDataState] = useState<T | undefined>(undefined)
    const [error, setError] = useState<unknown>(null)
    const [loading, setLoading] = useState<boolean>(enabled)
    const loaderRef = useRef(loader)
    // Keep the newest loader for reload(); updated after render, before any effect or handler runs.
    useLayoutEffect(() => { loaderRef.current = loader })
    const seq = useRef(0)

    // New deps (or re-enabling) means a load is about to start: show it in this render
    // rather than setting state inside the effect below.
    const [prev, setPrev] = useState({ enabled, deps })
    if (prev.enabled !== enabled || !sameDeps(prev.deps, deps)) {
        setPrev({ enabled, deps })
        if (enabled) setLoading(true)
    }

    /** Apply the result of one run, unless a newer run has started since. */
    const settle = useCallback((run: Promise<T>, mine: number): Promise<void> => run
        .then(result => {
            if (mine === seq.current) { setDataState(result); setError(null) }
        }, err => {
            if (mine === seq.current) setError(err)
        })
        .finally(() => {
            if (mine === seq.current) setLoading(false)
        }), [])

    const reload = useCallback(async () => {
        const mine = ++seq.current
        setLoading(true)
        await settle(loaderRef.current(), mine)
    }, [settle])

    useEffect(() => {
        if (!enabled) return
        void settle(loaderRef.current(), ++seq.current)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [enabled, settle, ...deps])

    const setData = useCallback((updater: T | ((prev: T | undefined) => T)) => {
        setDataState(prev => (typeof updater === 'function' ? (updater as (p: T | undefined) => T)(prev) : updater))
    }, [])

    // A disabled loader is never loading.
    return { data, error, loading: enabled && loading, reload, setData }
}
