// Load data for a screen: { data, error, loading, reload, setData }.
// Keeps the last good data while reloading, so lists don't flash empty.

import { useCallback, useEffect, useRef, useState } from 'react'

export interface AsyncState<T> {
    data: T | undefined
    error: unknown
    loading: boolean
    /** Re-run the loader. Resolves when done; never throws. */
    reload: () => Promise<void>
    setData: (updater: T | ((prev: T | undefined) => T)) => void
}

export function useAsync<T> (loader: () => Promise<T>, deps: unknown[], enabled = true): AsyncState<T> {
    const [data, setDataState] = useState<T | undefined>(undefined)
    const [error, setError] = useState<unknown>(null)
    const [loading, setLoading] = useState<boolean>(enabled)
    const loaderRef = useRef(loader)
    loaderRef.current = loader
    const seq = useRef(0)

    const reload = useCallback(async () => {
        const mine = ++seq.current
        setLoading(true)
        try {
            const result = await loaderRef.current()
            if (mine === seq.current) { setDataState(result); setError(null) }
        } catch (err) {
            if (mine === seq.current) setError(err)
        } finally {
            if (mine === seq.current) setLoading(false)
        }
    }, [])

    useEffect(() => {
        if (!enabled) { setLoading(false); return }
        void reload()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [enabled, reload, ...deps])

    const setData = useCallback((updater: T | ((prev: T | undefined) => T)) => {
        setDataState(prev => (typeof updater === 'function' ? (updater as (p: T | undefined) => T)(prev) : updater))
    }, [])

    return { data, error, loading, reload, setData }
}
