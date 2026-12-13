import { useNavigation } from '@react-navigation/native'
import React, { useState } from 'react'

import { useSession } from '../../core/session'
import { registerForPush } from '../../core/push'
import { s } from '../../core/strings'
import { useTerms } from '../../core/terms'
import { Button, Card, ListRow, Screen, Text } from '../../core/ui'

import type { ResidentStack } from '../navigation'
import type { NativeStackNavigationProp } from '@react-navigation/native-stack'

export function MoreScreen (): React.JSX.Element {
    const nav = useNavigation<NativeStackNavigationProp<ResidentStack>>()
    const { me, activeHost, signOut, api } = useSession()
    const { t, tl } = useTerms()
    const [push, setPush] = useState<string | null>(null)
    const testPush = async () => {
        const r = await registerForPush(api, 'resident')
        setPush(r.ok ? 'Notifications are on for this phone.' : `Notifications are off (${r.reason.replace(/_/g, ' ')}).`)
    }
    return (
        <Screen testID='resident.more'>
            <Card>
                <Text variant='heading'>{me?.name ?? activeHost?.name}</Text>
                <Text muted>{me?.phone}</Text>
                <Text muted>{t('hostLocation')} {activeHost?.hostLocation.name} · {activeHost?.site.name}</Text>
            </Card>
            <Card>
                {(me?.hosts.length ?? 0) > 1 ? <ListRow title={s('more.switchLocation', { hostLocation: tl('hostLocation') })} onPress={() => nav.navigate('SwitchLocation')} testID='resident.more.switch' /> : null}
                <ListRow title={t('tickets')} onPress={() => nav.navigate('Tickets')} testID='resident.more.tickets' />
                <ListRow title={t('notices')} onPress={() => nav.navigate('Notices')} testID='resident.more.notices' />
                <ListRow title={t('household')} onPress={() => nav.navigate('Household')} testID='resident.more.household' />
                <ListRow title='Notifications' subtitle={push ?? 'Check that visitor alerts reach this phone.'} onPress={testPush} testID='resident.more.push' />
            </Card>
            <Button kind='secondary' title={s('more.signOut')} onPress={() => { void signOut() }} testID='resident.more.signOut' />
        </Screen>
    )
}
