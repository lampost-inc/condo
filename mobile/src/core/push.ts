// Push for both apps. The Gate service sends through FCM (Android) and APNs (iOS)
// directly, so we register the *native* device token (getDevicePushTokenAsync),
// not an Expo push token. Channel and category ids match contracts/events.md.

import * as Device from 'expo-device'
import * as Notifications from 'expo-notifications'
import { AndroidImportance, AndroidNotificationVisibility } from 'expo-notifications'
import { useEffect, useEffectEvent } from 'react'
import { Platform } from 'react-native'

import { NOTIFICATIONS } from './config'
import { syncCondoDevice } from './condoLink'

import type { GateApi } from './gql/operations'
import type { ClientApp, ID, VisitDecision } from './types'

export type PushKind = 'visit_approval' | 'visitor_arrived' | 'regular_visitor_entry' | 'delivery_received' | 'delivery_collected'

export interface PushData {
    kind?: PushKind
    visitId?: ID
    deliveryId?: ID
    entryLogId?: ID
    title?: string
    body?: string
}

const ACTION_TO_DECISION: Record<string, VisitDecision> = {
    approve: 'approve',
    deny: 'deny',
    leave_at_gate: 'leave_at_gate',
}

let handlerSet = false

/** Show pushes while the app is open too (a visitor waiting must never be silent). */
export function configureForegroundPresentation (): void {
    if (handlerSet) return
    handlerSet = true
    Notifications.setNotificationHandler({
        handleNotification: async () => ({
            shouldShowBanner: true,
            shouldShowList: true,
            shouldPlaySound: true,
            shouldSetBadge: false,
        }),
    })
}

/** Android channel (loud, custom sound) and iOS category with Approve / Deny / Leave at gate. */
export async function setUpChannelsAndCategories (app: ClientApp): Promise<void> {
    if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync(NOTIFICATIONS.approvalChannelId, {
            name: 'Visitor approvals',
            description: 'Someone is waiting at the gate for your answer.',
            importance: AndroidImportance.MAX,
            sound: NOTIFICATIONS.approvalSound,
            vibrationPattern: [0, 400, 200, 400, 200, 800],
            enableVibrate: true,
            lockscreenVisibility: AndroidNotificationVisibility.PUBLIC,
            bypassDnd: false,
        })
        await Notifications.setNotificationChannelAsync('default', {
            name: 'Updates',
            importance: AndroidImportance.DEFAULT,
        })
    }
    if (app === 'resident') {
        // opensAppToForeground stays true: a killed app only receives the response
        // listener when the action brings it to the foreground (expo-notifications docs).
        await Notifications.setNotificationCategoryAsync(NOTIFICATIONS.approvalCategoryId, [
            { identifier: 'approve', buttonTitle: 'Approve', options: { opensAppToForeground: true } },
            { identifier: 'deny', buttonTitle: 'Deny', options: { opensAppToForeground: true, isDestructive: true } },
            { identifier: 'leave_at_gate', buttonTitle: 'Leave at gate', options: { opensAppToForeground: true } },
        ])
    }
}

export type PushRegistration =
    | { ok: true, token: string, platform: 'ios' | 'android' }
    | { ok: false, reason: 'not_a_device' | 'permission_denied' | 'unsupported' | 'error', error?: unknown }

/**
 * Ask permission, set up channels, get the native token and register it with the Gate service.
 * Safe to call on every launch: the server upserts by token.
 */
export async function registerForPush (api: GateApi, app: ClientApp): Promise<PushRegistration> {
    if (Platform.OS !== 'ios' && Platform.OS !== 'android') return { ok: false, reason: 'unsupported' }
    if (!Device.isDevice) return { ok: false, reason: 'not_a_device' }
    try {
        configureForegroundPresentation()
        await setUpChannelsAndCategories(app)
        const current = await Notifications.getPermissionsAsync()
        let granted = current.granted
        if (!granted) {
            const asked = await Notifications.requestPermissionsAsync({
                ios: { allowAlert: true, allowBadge: true, allowSound: true },
            })
            granted = asked.granted
        }
        if (!granted) return { ok: false, reason: 'permission_denied' }
        const native = await Notifications.getDevicePushTokenAsync()
        const platform = Platform.OS
        const token = String(native.data)
        await api.registerPushDevice(token, platform, app)
        // Condo's own pushes (news, ticket updates); no-op without a Condo URL/session.
        await syncCondoDevice(token, platform).catch(() => false)
        return { ok: true, token, platform }
    } catch (error) {
        return { ok: false, reason: 'error', error }
    }
}

export interface PushResponseHandlers {
    /** The user tapped Approve / Deny / Leave at gate on the notification itself. */
    onDecision?: (visitId: ID, decision: VisitDecision) => void
    /** The user tapped the notification body (or any push that isn't an action). */
    onOpen?: (data: PushData) => void
}

/** Decode the decision behind a notification response, if it was an action button. */
export function decisionFromResponse (actionIdentifier: string, data: PushData): { visitId: ID, decision: VisitDecision } | null {
    const decision = ACTION_TO_DECISION[actionIdentifier]
    if (!decision || !data.visitId) return null
    return { visitId: data.visitId, decision }
}

/** Route notification taps and action buttons, including the one that launched the app. */
export function usePushResponses (handlers: PushResponseHandlers, enabled = true): void {
    const onDecision = useEffectEvent((visitId: ID, decision: VisitDecision) => handlers.onDecision?.(visitId, decision))
    const onOpen = useEffectEvent((data: PushData) => handlers.onOpen?.(data))
    useEffect(() => {
        if (!enabled) return
        const seen = new Set<string>()
        const handle = (response: Notifications.NotificationResponse | null) => {
            if (!response) return
            const id = response.notification.request.identifier + ':' + response.actionIdentifier
            if (seen.has(id)) return
            seen.add(id)
            const data = (response.notification.request.content.data ?? {}) as PushData
            const decided = decisionFromResponse(response.actionIdentifier, data)
            if (decided) onDecision(decided.visitId, decided.decision)
            else onOpen(data)
        }
        try { handle(Notifications.getLastNotificationResponse()) } catch { /* not available on this platform */ }
        const sub = Notifications.addNotificationResponseReceivedListener(handle)
        return () => sub.remove()
    }, [enabled])
}
