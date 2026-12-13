// One visitor at the gate and what the household decided, updated live.

import React from 'react'
import { Image, Linking, StyleSheet, View } from 'react-native'

import { colors, radius, space } from '../../core/theme'
import { gs, purposeLabel, statusKey } from '../strings'

import { Big, BigButton, Body, Card, Muted } from './ui'

import type { Terms } from '../../core/terms'
import type { Visit } from '../types'

export interface VisitStatusCardProps {
    visit: Visit
    terms: Terms
    /** Phone to call once escalated or unanswered (from hostsForLocation). */
    callPhone?: string | null
    onCancel?: () => void
    onLogParcel?: () => void
    onDismiss?: () => void
    now?: Date
}

const TONE: Record<Visit['status'], 'info' | 'success' | 'danger' | 'warning' | undefined> = {
    pending: 'info',
    approved: 'success',
    denied: 'danger',
    leave_at_gate: 'warning',
    no_response: 'warning',
    cancelled: undefined,
}

export function VisitStatusCard ({ visit, terms, callPhone, onCancel, onLogParcel, onDismiss }: VisitStatusCardProps): React.JSX.Element {
    const escalated = visit.status === 'pending' && visit.escalationLevel > 1
    const statusText = escalated
        ? gs('status.escalated', terms, { fallback: terms.escalationFallback, level: visit.escalationLevel })
        : gs(statusKey(visit.status), terms)
    const showCall = !!callPhone && (escalated || visit.status === 'no_response')
    return (
        <Card tone={TONE[visit.status]} testID={`guard.visit.${visit.id}`}>
            <View style={st.row}>
                {visit.photo?.publicUrl ? <Image source={{ uri: visit.photo.publicUrl }} style={st.photo} /> : null}
                <View style={{ flex: 1, gap: 2 }}>
                    <Big style={{ fontSize: 26, lineHeight: 30 }}>{visit.visitorName}</Big>
                    <Muted>{`${terms.hostLocation} ${visit.hostLocation.name ?? ''} · ${purposeLabel(visit.purpose, terms)}`}</Muted>
                </View>
            </View>
            <Body testID='guard.visit.status' style={{ fontWeight: '800', color: visit.status === 'denied' ? colors.danger : colors.ink }}>
                {statusText}
            </Body>
            {visit.decidedBy?.name && visit.status !== 'pending' ? <Muted>{gs('status.decidedBy', terms, { name: visit.decidedBy.name })}</Muted> : null}
            <View style={st.actions}>
                {showCall ? (
                    <BigButton testID='guard.visit.call' tone='warning' label={gs('status.call', terms)} onPress={() => { void Linking.openURL(`tel:${callPhone}`) }} />
                ) : null}
                {visit.status === 'leave_at_gate' && onLogParcel ? (
                    <BigButton testID='guard.visit.logParcel' label={gs('status.logParcel', terms)} onPress={onLogParcel} />
                ) : null}
                {visit.status === 'pending' && onCancel ? (
                    <BigButton testID='guard.visit.cancel' tone='secondary' label={gs('status.cancel', terms)} onPress={onCancel} />
                ) : null}
                {visit.status !== 'pending' && onDismiss ? (
                    <BigButton testID='guard.visit.dismiss' tone='secondary' label={gs('status.dismiss', terms)} onPress={onDismiss} />
                ) : null}
            </View>
        </Card>
    )
}

const st = StyleSheet.create({
    row: { flexDirection: 'row', gap: space.md, alignItems: 'center' },
    photo: { width: 72, height: 72, borderRadius: radius.md },
    actions: { gap: space.sm, marginTop: space.xs },
})
