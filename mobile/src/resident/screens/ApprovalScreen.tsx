// Full-screen "someone is at the gate" sheet. Opened from the home banner, a push
// (tap or action button) or a live event. Stays in sync with decisions made by other
// household members and by the escalation job, via live events and polling.

import { useNavigation, useRoute } from '@react-navigation/native'
import React, { useEffect, useEffectEvent, useRef, useState } from 'react'
import { Image, View } from 'react-native'

import { PENDING_POLL_MS } from '../../core/config'
import { secondsUntil, timeAgo } from '../../core/format'
import { errorMessage } from '../../core/gql/client'
import { useLive, usePolling } from '../../core/live'
import { useApi } from '../../core/session'
import { s } from '../../core/strings'
import { useTerms } from '../../core/terms'
import { colors, radius, space } from '../../core/theme'
import { Avatar, Badge, Banner, Button, Loading, Screen, Text } from '../../core/ui'

import type { Visit, VisitDecision, VisitStatus } from '../../core/types'
import type { ResidentStack } from '../navigation'
import type { RouteProp } from '@react-navigation/native'

const STATUS_LABEL: Record<VisitStatus, string> = {
    pending: 'Waiting', approved: 'Approved', denied: 'Denied', leave_at_gate: 'Leave at gate',
    no_response: 'No response', cancelled: 'Cancelled',
}
const STATUS_TONE: Record<VisitStatus, 'warning' | 'success' | 'danger' | 'info' | 'neutral'> = {
    pending: 'warning', approved: 'success', denied: 'danger', leave_at_gate: 'info', no_response: 'neutral', cancelled: 'neutral',
}
const PURPOSE_LABEL: Record<string, string> = {
    guest: 'Guest', delivery: 'Delivery', cab: 'Cab', service: 'Service', meeting: 'Meeting', other: 'Other',
}

export function ApprovalScreen (): React.JSX.Element {
    const route = useRoute<RouteProp<ResidentStack, 'Approval'>>()
    const nav = useNavigation()
    const api = useApi()
    const { t } = useTerms()
    const { visitId } = route.params
    const [visit, setVisit] = useState<Visit | null>(route.params.visit ?? null)
    const [busy, setBusy] = useState<VisitDecision | null>(null)
    const [error, setError] = useState<string | null>(null)
    const [, tick] = useState(0)
    const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

    const load = async () => {
        try {
            const v = await api.visit(visitId)
            if (v) setVisit(v)
        } catch (err) {
            if (!visit) setError(errorMessage(err))
        }
    }

    // First load when the sheet opens; later refreshes come from live events and polling.
    const onFirstLoadError = useEffectEvent((err: unknown) => { if (!visit) setError(errorMessage(err)) })
    useEffect(() => {
        let alive = true
        api.visit(visitId)
            .then(v => { if (alive && v) setVisit(v) })
            .catch(err => { if (alive) onFirstLoadError(err) })
        return () => { alive = false }
    }, [api, visitId])

    // A decision made from the notification's action button arrives here as a param.
    const decidedParam = route.params.decided
    const decideFromNotification = useEffectEvent((decision: VisitDecision) => {
        if (visit?.status === 'pending') void decide(decision)
    })
    useEffect(() => {
        if (decidedParam) decideFromNotification(decidedParam)
    }, [decidedParam, visit?.id])

    useLive('visit.updated', e => { if (e.data.id === visitId) setVisit(e.data) })
    useLive('visit.escalated', e => { if (e.data.visit.id === visitId) setVisit(e.data.visit) })
    usePolling(load, PENDING_POLL_MS, visit?.status === 'pending')

    // Countdown display for the current escalation level.
    useEffect(() => {
        if (visit?.status !== 'pending' || !visit.nextEscalationAt) return
        const timer = setInterval(() => tick(x => x + 1), 1000)
        return () => clearInterval(timer)
    }, [visit?.status, visit?.nextEscalationAt])

    // Close shortly after the visit is no longer pending.
    useEffect(() => {
        if (visit && visit.status !== 'pending') {
            closeTimer.current = setTimeout(() => { if (nav.canGoBack()) nav.goBack() }, 2500)
        }
        return () => { if (closeTimer.current) clearTimeout(closeTimer.current) }
    }, [visit, nav])

    async function decide (decision: VisitDecision): Promise<void> {
        setBusy(decision); setError(null)
        try {
            const v = await api.decideVisitRequest(visitId, decision)
            setVisit(v)
        } catch (err) {
            setError(errorMessage(err))
            await load()
        } finally {
            setBusy(null)
        }
    }

    if (!visit) return error ? <Screen><Banner tone='danger' text={error} testID='resident.approval.error' /></Screen> : <Loading testID='resident.approval.loading' />

    const pending = visit.status === 'pending'
    const seconds = secondsUntil(visit.nextEscalationAt)
    return (
        <Screen testID='resident.approval' scroll={false}>
            <View style={{ flex: 1, gap: space.lg }}>
                <Text variant='label' muted>{s('approval.title').toUpperCase()}</Text>
                <View style={{ alignItems: 'center', gap: space.md }}>
                    {visit.photo?.publicUrl
                        ? <Image source={{ uri: visit.photo.publicUrl }} style={{ width: 220, height: 220, borderRadius: radius.lg, backgroundColor: colors.line }} testID='resident.approval.photo' />
                        : <Avatar name={visit.visitorName} size={140} />}
                    <Text variant='title' testID='resident.approval.name' style={{ textAlign: 'center' }}>{visit.visitorName}</Text>
                    <Badge label={PURPOSE_LABEL[visit.purpose] ?? visit.purpose} tone='brand' />
                    {visit.note ? <Text muted style={{ textAlign: 'center' }}>{visit.note}</Text> : null}
                    <Text muted>{s('approval.for', { hostLocation: t('hostLocation'), location: visit.hostLocation.name })} · {visit.gate.name} · {timeAgo(visit.createdAt)}</Text>
                    {visit.visitorPhone ? <Text muted>{visit.visitorPhone}</Text> : null}
                </View>

                {error ? <Banner tone='danger' text={error} testID='resident.approval.error' /> : null}

                {pending ? (
                    <View style={{ gap: space.sm, marginTop: 'auto' }}>
                        {seconds > 0 ? <Text variant='small' muted style={{ textAlign: 'center' }}>{s('approval.expiresIn', { seconds })}</Text> : null}
                        <Button kind='success' size='xl' title={s('approval.approve')} onPress={() => decide('approve')}
                            loading={busy === 'approve'} disabled={!!busy} testID='resident.approval.approve' />
                        <View style={{ flexDirection: 'row', gap: space.sm }}>
                            <Button kind='danger' size='lg' style={{ flex: 1 }} title={s('approval.deny')} onPress={() => decide('deny')}
                                loading={busy === 'deny'} disabled={!!busy} testID='resident.approval.deny' />
                            <Button kind='secondary' size='lg' style={{ flex: 1 }} title={s('approval.leaveAtGate')} onPress={() => decide('leave_at_gate')}
                                loading={busy === 'leave_at_gate'} disabled={!!busy} testID='resident.approval.leaveAtGate' />
                        </View>
                    </View>
                ) : (
                    <View style={{ gap: space.sm, alignItems: 'center', marginTop: 'auto' }} testID='resident.approval.result'>
                        <Badge label={STATUS_LABEL[visit.status]} tone={STATUS_TONE[visit.status]} testID='resident.approval.status' />
                        {visit.decidedBy ? <Text muted>{s('approval.decided', { status: STATUS_LABEL[visit.status], name: visit.decidedBy.name })}</Text> : null}
                        <Button kind='ghost' title={s('common.close')} onPress={() => nav.goBack()} testID='resident.approval.close' />
                    </View>
                )}
            </View>
        </Screen>
    )
}
