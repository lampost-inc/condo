import { useFocusEffect } from '@react-navigation/native'
import React, { useCallback } from 'react'
import { RefreshControl, View } from 'react-native'

import { formatDateTime } from '../../core/format'
import { errorMessage } from '../../core/gql/client'
import { useLive } from '../../core/live'
import { useApi } from '../../core/session'
import { s } from '../../core/strings'
import { useTerms } from '../../core/terms'
import { colors, space } from '../../core/theme'
import { useAsync } from '../../core/useAsync'
import { Badge, Card, EmptyState, ErrorNote, ListRow, Loading, Row, Screen, Section, Text } from '../../core/ui'
import { useHostContext } from '../useHostContext'

export function ParcelsScreen (): React.JSX.Element {
    const api = useApi()
    const { tl } = useTerms()
    const { hostLocationId } = useHostContext()
    const { data, error, loading, reload } = useAsync(() => api.deliveries({ hostLocationId }), [hostLocationId])
    useFocusEffect(useCallback(() => { void reload() }, [reload]))
    useLive('delivery.updated', e => { if (e.data.hostLocation.id === hostLocationId) void reload() })

    const waiting = (data ?? []).filter(d => d.status === 'at_gate')
    const done = (data ?? []).filter(d => d.status !== 'at_gate')
    return (
        <Screen testID='resident.parcels' refreshControl={<RefreshControl refreshing={false} onRefresh={() => { void reload() }} />}>
            {error ? <ErrorNote message={errorMessage(error)} onRetry={() => { void reload() }} /> : null}
            {loading && !data ? <Loading /> : null}
            <Section title={s('parcels.waiting')}>
                {waiting.length === 0 ? <Card><EmptyState title={`No ${tl('deliveries')} waiting.`} /></Card> : waiting.map(d => (
                    <Card key={d.id} testID={`resident.parcel.${d.id}`}>
                        <Row style={{ justifyContent: 'space-between' }}>
                            <Text variant='heading'>{d.courier || 'Parcel'}</Text>
                            <Badge label='At gate' tone='warning' />
                        </Row>
                        <Text muted>{d.gate.name} · {formatDateTime(d.receivedAt)}</Text>
                        {d.note ? <Text muted>{d.note}</Text> : null}
                        {d.collectionOtp ? (
                            <View style={{ backgroundColor: colors.brandSoft, padding: space.md, borderRadius: 12, alignItems: 'center' }}>
                                <Text variant='small' muted>{s('parcels.otp')}</Text>
                                <Text testID={`resident.parcel.otp.${d.id}`} style={{ fontSize: 34, fontWeight: '800', letterSpacing: 6, color: colors.brand }}>{d.collectionOtp}</Text>
                            </View>
                        ) : null}
                    </Card>
                ))}
            </Section>
            <Section title={s('parcels.collected')}>
                <Card>
                    {done.length === 0 ? <EmptyState title='Nothing yet.' /> : done.map(d => (
                        <ListRow key={d.id} title={d.courier || 'Parcel'}
                            subtitle={`${d.status === 'collected' ? 'Collected' : 'Returned'} ${formatDateTime(d.collectedAt ?? d.receivedAt)}`} />
                    ))}
                </Card>
            </Section>
        </Screen>
    )
}
