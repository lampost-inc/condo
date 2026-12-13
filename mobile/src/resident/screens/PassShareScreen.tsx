import { useNavigation, useRoute } from '@react-navigation/native'
import React from 'react'
import { Share, View } from 'react-native'
import QRCode from 'react-native-qrcode-svg'

import { formatDateTime, weekdayName } from '../../core/format'
import { s } from '../../core/strings'
import { colors, space } from '../../core/theme'
import { Badge, Button, Card, Screen, Text } from '../../core/ui'

import type { Pass } from '../../core/types'
import type { ResidentStack } from '../navigation'
import type { RouteProp } from '@react-navigation/native'

export function passValidity (pass: Pass): string {
    if (pass.kind === 'recurring' && pass.recurrence) {
        const days = pass.recurrence.daysOfWeek.map(weekdayName).join(', ')
        return `${days}, ${pass.recurrence.fromTime}–${pass.recurrence.toTime}, until ${formatDateTime(pass.validTo)}`
    }
    return `${formatDateTime(pass.validFrom)} – ${formatDateTime(pass.validTo)}`
}

export function PassShareScreen (): React.JSX.Element {
    const { pass } = useRoute<RouteProp<ResidentStack, 'PassShare'>>().params
    const nav = useNavigation()
    const share = () => {
        void Share.share({ message: pass.shareText }).catch(() => undefined)
    }
    return (
        <Screen testID='resident.pass'>
            <Text variant='title'>{pass.visitorName}</Text>
            <Badge label={pass.kind === 'recurring' ? 'Recurring pass' : 'One-time pass'} tone='brand' />
            <Card style={{ alignItems: 'center', gap: space.md }}>
                <Text variant='label' muted>CODE</Text>
                <Text testID='resident.invite.code' style={{ fontSize: 44, fontWeight: '800', letterSpacing: 8, color: colors.brand }}>{pass.code}</Text>
                <View style={{ padding: space.md, backgroundColor: '#fff' }} testID='resident.pass.qr'>
                    <QRCode value={pass.qrToken} size={200} />
                </View>
                <Text muted style={{ textAlign: 'center' }}>{passValidity(pass)}</Text>
            </Card>
            <Button size='lg' title={s('invite.share')} onPress={share} testID='resident.pass.share' />
            <Button kind='ghost' title={s('common.done')} onPress={() => nav.goBack()} testID='resident.pass.done' />
        </Screen>
    )
}
