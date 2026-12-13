import { useFocusEffect, useNavigation } from '@react-navigation/native'
import React, { useCallback } from 'react'
import { RefreshControl } from 'react-native'

import { errorMessage } from '../../core/gql/client'
import { useLive } from '../../core/live'
import { useApi } from '../../core/session'
import { s } from '../../core/strings'
import { useTerms } from '../../core/terms'
import { useAsync } from '../../core/useAsync'
import { Avatar, Badge, Button, Card, EmptyState, ErrorNote, ListRow, Loading, Screen, Text } from '../../core/ui'
import { useHostContext } from '../useHostContext'

import type { ResidentStack } from '../navigation'
import type { NativeStackNavigationProp } from '@react-navigation/native-stack'

export const ROLE_LABEL: Record<string, string> = {
    maid: 'Maid', driver: 'Driver', cook: 'Cook', cleaner: 'Cleaner', nanny: 'Nanny',
    contractor: 'Contractor', supplier: 'Supplier', other: 'Other',
}

export function DailyHelpScreen (): React.JSX.Element {
    const nav = useNavigation<NativeStackNavigationProp<ResidentStack>>()
    const api = useApi()
    const { t, tl } = useTerms()
    const { hostLocationId } = useHostContext()
    const { data, error, loading, reload } = useAsync(() => api.regularVisitors(hostLocationId), [hostLocationId])
    useFocusEffect(useCallback(() => { void reload() }, [reload]))
    useLive('attendance.updated', () => { void reload() })

    return (
        <Screen testID='resident.help' refreshControl={<RefreshControl refreshing={false} onRefresh={() => { void reload() }} />}>
            <Button title={`${s('help.add')} ${tl('regularVisitor')}`} onPress={() => nav.navigate('DailyHelpAdd')} testID='resident.help.add' />
            {error ? <ErrorNote message={errorMessage(error)} onRetry={() => { void reload() }} /> : null}
            {loading && !data ? <Loading /> : null}
            {data ? (
                <Card>
                    {data.length === 0
                        ? <EmptyState title={`No ${tl('regularVisitors')} added yet.`} hint={`Add your ${tl('regularVisitor')} once; the ${tl('guard')} checks them in with a code.`} />
                        : data.map(rv => (
                            <ListRow key={rv.id} testID={`resident.help.${rv.id}`}
                                left={<Avatar name={rv.name} uri={rv.photo?.publicUrl} size={44} />}
                                title={rv.name}
                                subtitle={`${ROLE_LABEL[rv.role] ?? rv.role} · code ${rv.accessCode}`}
                                right={rv.isInside ? <Badge label='Inside' tone='success' /> : <Badge label='Out' />}
                                onPress={() => nav.navigate('DailyHelpDetail', { regularVisitor: rv })} />
                        ))}
                </Card>
            ) : null}
            <Text variant='small' muted>{t('regularVisitors')} check in at the gate with their code or QR. You get an alert when they arrive if alerts are on.</Text>
        </Screen>
    )
}
