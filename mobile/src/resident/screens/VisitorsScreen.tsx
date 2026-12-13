import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native'
import React, { useCallback, useState } from 'react'
import { Alert, RefreshControl } from 'react-native'

import { formatDateTime, timeAgo } from '../../core/format'
import { errorMessage } from '../../core/gql/client'
import { useLive } from '../../core/live'
import { useApi } from '../../core/session'
import { s } from '../../core/strings'
import { useTerms } from '../../core/terms'
import { useAsync } from '../../core/useAsync'
import { Avatar, Badge, Button, Card, EmptyState, ErrorNote, ListRow, Loading, Screen, Segmented } from '../../core/ui'
import { useHostContext } from '../useHostContext'

import type { EntryKind, VisitStatus } from '../../core/types'
import type { ResidentStack, ResidentTabs } from '../navigation'
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs'
import type { NativeStackNavigationProp } from '@react-navigation/native-stack'

type Segment = 'inside' | 'history' | 'passes'

const KIND_LABEL: Record<EntryKind, string> = { visit: 'Visitor', pass: 'Pass', regular_visitor: 'Daily help', delivery: 'Delivery' }
const STATUS: Record<VisitStatus, { label: string, tone: 'warning' | 'success' | 'danger' | 'info' | 'neutral' }> = {
    pending: { label: 'Waiting', tone: 'warning' },
    approved: { label: 'Approved', tone: 'success' },
    denied: { label: 'Denied', tone: 'danger' },
    leave_at_gate: { label: 'Left at gate', tone: 'info' },
    no_response: { label: 'No response', tone: 'neutral' },
    cancelled: { label: 'Cancelled', tone: 'neutral' },
}

export function VisitorsScreen (): React.JSX.Element {
    const route = useRoute<BottomTabScreenProps<ResidentTabs, 'Visitors'>['route']>()
    const nav = useNavigation<NativeStackNavigationProp<ResidentStack>>()
    const api = useApi()
    const { t } = useTerms()
    const { hostLocationId } = useHostContext()
    const [segment, setSegment] = useState<Segment>(route.params?.segment ?? 'inside')

    const inside = useAsync(() => api.entryLogs({ hostLocationId, insideOnly: true }), [hostLocationId])
    const history = useAsync(() => api.visits({ hostLocationId }, 50), [hostLocationId])
    const passes = useAsync(() => api.passes(hostLocationId), [hostLocationId])

    useFocusEffect(useCallback(() => { void inside.reload(); void history.reload(); void passes.reload() // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [hostLocationId]))
    useLive('entry.created', () => { void inside.reload() })
    useLive('entry.exited', () => { void inside.reload() })
    useLive('visit.updated', () => { void history.reload() })

    const revoke = (id: string, name: string) => {
        Alert.alert('Cancel this pass?', `${name} won't be able to use it.`, [
            { text: 'Keep', style: 'cancel' },
            {
                text: 'Cancel pass', style: 'destructive', onPress: async () => {
                    try { await api.revokeGuestPass(id); await passes.reload() } catch (err) { Alert.alert(errorMessage(err)) }
                },
            },
        ])
    }

    const current = segment === 'inside' ? inside : segment === 'history' ? history : passes
    return (
        <Screen testID='resident.visitors' refreshControl={<RefreshControl refreshing={false} onRefresh={() => { void current.reload() }} />}>
            <Segmented value={segment} onChange={setSegment} testID='resident.visitors.segment' options={[
                { value: 'inside', label: s('visitors.inside') },
                { value: 'history', label: s('visitors.history') },
                { value: 'passes', label: s('visitors.passes') },
            ]} />
            {current.error ? <ErrorNote message={errorMessage(current.error)} onRetry={() => { void current.reload() }} /> : null}
            {current.loading && !current.data ? <Loading /> : null}

            {segment === 'inside' && inside.data ? (
                <Card testID='resident.visitors.inside'>
                    {inside.data.length === 0 ? <EmptyState title='Nobody is inside for you right now.' /> : inside.data.map(e => (
                        <ListRow key={e.id} left={<Avatar name={e.personName} size={40} />} title={e.personName}
                            subtitle={`${KIND_LABEL[e.kind]} · in ${timeAgo(e.inAt)} · ${e.gate.name}`} />
                    ))}
                </Card>
            ) : null}

            {segment === 'history' && history.data ? (
                <Card testID='resident.visitors.history'>
                    {history.data.length === 0 ? <EmptyState title={`No ${t('visits').toLowerCase()} yet.`} /> : history.data.map(v => (
                        <ListRow key={v.id} left={<Avatar name={v.visitorName} uri={v.photo?.publicUrl} size={40} />} title={v.visitorName}
                            subtitle={`${v.purpose} · ${formatDateTime(v.createdAt)}${v.decidedBy ? ` · ${v.decidedBy.name}` : ''}`}
                            right={<Badge label={STATUS[v.status].label} tone={STATUS[v.status].tone} />}
                            onPress={v.status === 'pending' ? () => nav.navigate('Approval', { visitId: v.id, visit: v }) : undefined} />
                    ))}
                </Card>
            ) : null}

            {segment === 'passes' && passes.data ? (
                <>
                    <Button title={s('home.inviteGuest')} onPress={() => nav.navigate('InviteGuest')} testID='resident.visitors.invite' />
                    <Card testID='resident.visitors.passes'>
                        {passes.data.length === 0 ? <EmptyState title='No active passes.' /> : passes.data.map(p => (
                            <ListRow key={p.id} title={`${p.visitorName} · ${p.code}`}
                                subtitle={`${p.kind === 'recurring' ? 'Recurring' : 'One time'} · until ${formatDateTime(p.validTo)} · used ${p.uses}${p.maxUses ? `/${p.maxUses}` : ''}`}
                                onPress={() => nav.navigate('PassShare', { pass: p })}
                                right={<Button kind='ghost' title='Cancel' onPress={() => revoke(p.id, p.visitorName)} testID={`resident.pass.revoke.${p.id}`} />} />
                        ))}
                    </Card>
                </>
            ) : null}
        </Screen>
    )
}
