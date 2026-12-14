// Session: who is signed in, their token, and (for residents) which flat/department
// they are acting for. Persisted in the OS keychain/keystore through expo-secure-store,
// one key per app variant so a test phone can hold both apps.
//
// Also owns the GateApi instance, because the API needs the token and must sign the
// user out when the server says the token is no longer valid.

import * as SecureStore from 'expo-secure-store'
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'

import { setCondoToken } from './condoLink'
import { APP_VARIANT, GATE_URL } from './config'
import { GraphQLClient } from './gql/client'
import { GateApi } from './gql/operations'

import type { AuthResult, Host, ID, Me, Site, SiteType } from './types'

const STORAGE_KEY = `society.session.${APP_VARIANT}`

interface Stored { token: string, me: Me, activeHostId: ID | null }

export interface SessionState {
    /** False until the stored session has been read at launch. */
    ready: boolean
    token: string | null
    me: Me | null
    /** Resident: the Host row (flat membership) currently in use. */
    activeHost: Host | null
    signIn: (auth: AuthResult) => Promise<void>
    signOut: () => Promise<void>
    setActiveHost: (hostId: ID) => Promise<void>
    /** Re-read `me` from the server (e.g. after the office links a new flat). */
    refreshMe: () => Promise<void>
    api: GateApi
}

const SessionContext = createContext<SessionState | null>(null)

export interface SessionProviderProps {
    children: React.ReactNode
    /** Tests inject an API with a fake fetch. */
    api?: GateApi
    /** Tests can start signed in. */
    initial?: Stored | null
}

function pickHost (me: Me | null, hostId: ID | null): Host | null {
    if (!me || me.hosts.length === 0) return null
    if (hostId) {
        const found = me.hosts.find(h => h.id === hostId)
        if (found) return found
    }
    return me.hosts.length === 1 ? me.hosts[0] : null
}

export function SessionProvider ({ children, api: injectedApi, initial }: SessionProviderProps): React.JSX.Element {
    const [ready, setReady] = useState(initial !== undefined)
    const [state, setState] = useState<Stored | null>(initial ?? null)
    const tokenRef = useRef<string | null>(initial?.token ?? null)
    tokenRef.current = state?.token ?? null

    const persist = useCallback(async (next: Stored | null) => {
        setState(next)
        tokenRef.current = next?.token ?? null
        try {
            if (next) await SecureStore.setItemAsync(STORAGE_KEY, JSON.stringify(next))
            else await SecureStore.deleteItemAsync(STORAGE_KEY)
        } catch {
            // Secure storage can be unavailable (web, some emulators). The session still works in memory.
        }
    }, [])

    const signOutRef = useRef<() => void>(() => undefined)

    const api = useMemo(() => injectedApi ?? new GateApi(new GraphQLClient({
        url: GATE_URL,
        getToken: () => tokenRef.current,
        onUnauthenticated: () => signOutRef.current(),
    })), [injectedApi])

    useEffect(() => {
        if (initial !== undefined) return
        let alive = true
        SecureStore.getItemAsync(STORAGE_KEY)
            .then(raw => {
                if (!alive || !raw) return
                const parsed = JSON.parse(raw) as Stored
                if (parsed?.token && parsed?.me) {
                    tokenRef.current = parsed.token
                    setState(parsed)
                }
            })
            .catch(() => undefined)
            .finally(() => { if (alive) setReady(true) })
        return () => { alive = false }
    }, [initial])

    const signIn = useCallback(async (auth: AuthResult) => {
        const activeHostId = auth.me.hosts.length === 1 ? auth.me.hosts[0].id : null
        await persist({ token: auth.token, me: auth.me, activeHostId })
    }, [persist])

    const signOut = useCallback(async () => {
        await persist(null)
        await setCondoToken(null).catch(() => undefined)
    }, [persist])
    signOutRef.current = () => { void signOut() }

    const setActiveHost = useCallback(async (hostId: ID) => {
        if (!state) return
        await persist({ ...state, activeHostId: hostId })
    }, [persist, state])

    const refreshMe = useCallback(async () => {
        if (!state) return
        const me = await api.me()
        if (!me) { await persist(null); return }
        await persist({ ...state, me })
    }, [api, persist, state])

    const value = useMemo<SessionState>(() => ({
        ready,
        token: state?.token ?? null,
        me: state?.me ?? null,
        activeHost: pickHost(state?.me ?? null, state?.activeHostId ?? null),
        signIn,
        signOut,
        setActiveHost,
        refreshMe,
        api,
    }), [ready, state, signIn, signOut, setActiveHost, refreshMe, api])

    return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
}

export function useSession (): SessionState {
    const ctx = useContext(SessionContext)
    if (!ctx) throw new Error('useSession must be used inside <SessionProvider>')
    return ctx
}

/** The GateApi for the signed-in user. */
export function useApi (): GateApi {
    return useSession().api
}

/** Site and site type for the current context: the active flat's site (resident) or the guard's site. */
export function useSiteContext (): { site: Partial<Site> | null, siteType: SiteType | null } {
    const ctx = useContext(SessionContext)
    if (!ctx) return { site: null, siteType: null }
    const site = (ctx.activeHost?.site ?? ctx.me?.site ?? ctx.me?.hosts[0]?.site ?? null) as Partial<Site> | null
    return { site, siteType: (site?.siteType as SiteType | undefined) ?? null }
}
