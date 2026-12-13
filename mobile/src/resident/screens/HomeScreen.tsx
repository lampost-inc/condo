import { useNavigation } from '@react-navigation/native'
import React, { useCallback, useState } from 'react'
import { RefreshControl, View } from 'react-native'

import { createCondoService } from '../../core/condo'
import { timeAgo } from '../../core/format'
import { useLiveStatus } from '../../core/live'
import { useSession } from '../../core/session'
import { s } from '../../core/strings'
import { useTerms } from '../../core/terms'
import { colors, space } from '../../core/theme'
import { useAsync } from '../../core/useAsync'
import { Avatar, Badge, Banner, Button, Card, Row, Section, Text } from '../../core/ui'
import { Screen } from '../../core/ui'
import { openApproval } from '../navigation'
import { useHostContext } from '../useHostContext'
import { usePendingVisits } from '../usePendingVisits'

import type { ResidentStack } from '../navigation'
import type { NativeStackNavigationProp } from '@react-navigation/native-stack'

export function HomeScreen (): React.JSX.Element {
    const nav = useNavigation<NativeStackNavigationProp<ResidentStack>>()
    const { me } = useSession()
    const { host, hostLocationId } = useHostContext()
    const { t, tl } = useTerms()
    const live = useLiveStatus()
    const { pending, reload } = usePendingVisits(hostLocationId)
    const condo = createCondoService()
    const notices = useAsync(() => condo.listNotices(host.hostLocation.condoPropertyId), [hostLocationId])
    const [refreshing, setRefreshing] = useState(false)

    const refresh = useCallback(async () => {
        setRefreshing(true)
        await Promise.all([reload(), notices.reload()])
        setRefreshing(false)
    }, [reload, notices])

    const first = pending[0]
    return (
        <Screen testID='resident.home' refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}>
            <View style={{ gap: 2 }}>
                <Text variant='title'>{s('home.greeting', { name: (me?.name ?? host.name).split(' ')[0] })}</Text>
                <Text muted>{t('hostLocation')} {host.hostLocation.name} · {host.site.name}</Text>
            </View>

            {live === 'offline' ? <Banner tone='warning' text={s('common.reconnecting')} testID='resident.home.offline' /> : null}

            {first ? (
                <Card onPress={() => openApproval(first.id, { visit: first })} testID='resident.home.pendingBanner'
                    style={{ backgroundColor: colors.warningSoft, borderWidth: 2, borderColor: colors.accent }}>
                    <Row gap={space.md}>
                        <Avatar name={first.visitorName} uri={first.photo?.publicUrl} size={52} />
                        <View style={{ flex: 1 }}>
                            <Text variant='heading'>
                                {pending.length === 1
                                    ? s('home.pendingOne', { visitor: first.visitorName })
                                    : s('home.pending', { count: `${pending.length} ${tl('visits')}` })}
                            </Text>
                            <Text muted>{first.purpose} · {first.gate.name} · {timeAgo(first.createdAt)}</Text>
                        </View>
                    </Row>
                    <Button title='Respond' onPress={() => openApproval(first.id, { visit: first })} testID='resident.home.respond' />
                </Card>
            ) : null}

            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
                <QuickAction label={s('home.inviteGuest')} testID='resident.invite.open' onPress={() => nav.navigate('InviteGuest')} />
                <QuickAction label={t('regularVisitors')} testID='resident.home.dailyHelp' onPress={() => nav.navigate('Tabs', { screen: 'DailyHelp' })} />
                <QuickAction label={t('deliveries')} testID='resident.home.parcels' onPress={() => nav.navigate('Tabs', { screen: 'Parcels' })} />
                <QuickAction label={s('home.raiseComplaint', { ticket: tl('ticket') })} testID='resident.home.ticket' onPress={() => nav.navigate('TicketNew')} />
            </View>

            <Section title={s('home.latestNotices', { notices: tl('notices') })}
                action={<Button kind='ghost' title='All' onPress={() => nav.navigate('Notices')} testID='resident.home.notices' />}>
                {condo.isMock ? <Text variant='small' muted>{s('mock.banner')}</Text> : null}
                {(notices.data ?? []).slice(0, 3).map(n => (
                    <Card key={n.id} onPress={() => nav.navigate('Notices')}>
                        <Row style={{ justifyContent: 'space-between' }}>
                            <Text variant='bodyStrong' style={{ flex: 1 }} numberOfLines={1}>{n.title}</Text>
                            {n.type === 'emergency' ? <Badge label='Urgent' tone='danger' /> : null}
                        </Row>
                        <Text muted numberOfLines={2}>{n.body}</Text>
                        <Text variant='small' muted>{timeAgo(n.sentAt)}</Text>
                    </Card>
                ))}
            </Section>
        </Screen>
    )
}

function QuickAction ({ label, onPress, testID }: { label: string, onPress: () => void, testID: string }): React.JSX.Element {
    return (
        <Card onPress={onPress} testID={testID} style={{ flexBasis: '47%', flexGrow: 1, minHeight: 84, justifyContent: 'center' }}>
            <Text variant='bodyStrong'>{label}</Text>
        </Card>
    )
}
