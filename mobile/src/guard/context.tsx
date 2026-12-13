// GuardProvider: the duty session's shared state for every guard screen.
// Owns the GuardOffline controller (online-first actions with offline fallback),
// the gate and site, and the visits the guard is tracking on the home screen.

import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'

import { useSession } from '../core/session'

import { guardApiFrom } from './api'
import { GuardOffline } from './offline/controller'
import { guardStorage, secretStore } from './offline/storage'

import type { GuardApi } from './api'
import type { GuardOfflineState } from './offline/controller'

export interface GuardContextValue {
    gateId: string
    gateName: string
    siteId: string
    timezone: string
    guardName: string
    api: GuardApi
    offline: GuardOffline
    state: GuardOfflineState
}

const GuardContext = createContext<GuardContextValue | null>(null)

export interface GuardProviderProps {
    children: React.ReactNode
    /** Tests inject a ready controller and API. */
    controller?: GuardOffline
    api?: GuardApi
}

export function GuardProvider ({ children, controller, api: injectedApi }: GuardProviderProps): React.JSX.Element | null {
    const session = useSession()
    const me = session.me
    const gate = me?.guardDevice?.gate
    const gateId = gate?.id ?? ''
    const api = useMemo(() => injectedApi ?? guardApiFrom(session.api), [injectedApi, session.api])

    const offline = useMemo(() => {
        if (controller) return controller
        const { storage, durable } = guardStorage()
        return new GuardOffline(api, gateId, storage, secretStore(), { durable })
    }, [controller, api, gateId])

    const [state, setState] = useState<GuardOfflineState>(() => offline.state())

    useEffect(() => {
        const unsub = offline.subscribe(setState)
        if (!controller) void offline.start()
        return () => { unsub(); if (!controller) offline.stop() }
    }, [offline, controller])

    if (!gate) return null
    const snapshotSite = offline.getSnapshot()?.gate.site
    const value: GuardContextValue = {
        gateId,
        gateName: gate.name,
        siteId: me?.site?.id ?? gate.site?.id ?? snapshotSite?.id ?? '',
        timezone: me?.site?.timezone ?? snapshotSite?.timezone ?? 'Asia/Kolkata',
        guardName: me?.guardDevice?.onDutyGuardName ?? me?.name ?? '',
        api,
        offline,
        state,
    }
    return <GuardContext.Provider value={value}>{children}</GuardContext.Provider>
}

export function useGuard (): GuardContextValue {
    const ctx = useContext(GuardContext)
    if (!ctx) throw new Error('useGuard must be used inside <GuardProvider>')
    return ctx
}
