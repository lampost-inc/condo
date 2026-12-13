import { useNavigation, useRoute } from '@react-navigation/native'
import React, { useMemo, useState } from 'react'
import { Alert, View } from 'react-native'
import QRCode from 'react-native-qrcode-svg'

import { monthKey } from '../../core/format'
import { errorMessage } from '../../core/gql/client'
import { useApi } from '../../core/session'
import { s } from '../../core/strings'
import { colors, radius, space } from '../../core/theme'
import { useAsync } from '../../core/useAsync'
import { Avatar, Badge, Button, Card, Loading, Row, Screen, Section, Text, Toggle } from '../../core/ui'
import { ROLE_LABEL } from './DailyHelpScreen'

import type { AttendanceDay, RegularVisitor } from '../../core/types'
import type { ResidentStack } from '../navigation'
import type { RouteProp } from '@react-navigation/native'

/** Month grid (Mon-first) of days present. Exported for tests. */
export function monthGrid (month: string, days: AttendanceDay[]): Array<{ date: string, day: number, present: boolean } | null> {
    const [y, m] = month.split('-').map(Number)
    const first = new Date(y, m - 1, 1)
    const count = new Date(y, m, 0).getDate()
    const lead = (first.getDay() + 6) % 7
    const present = new Set(days.filter(d => d.inAt).map(d => d.date))
    const cells: Array<{ date: string, day: number, present: boolean } | null> = Array(lead).fill(null)
    for (let d = 1; d <= count; d++) {
        const date = `${month}-${String(d).padStart(2, '0')}`
        cells.push({ date, day: d, present: present.has(date) })
    }
    return cells
}

function shiftMonth (month: string, delta: number): string {
    const [y, m] = month.split('-').map(Number)
    return monthKey(new Date(y, m - 1 + delta, 1))
}

export function DailyHelpDetailScreen (): React.JSX.Element {
    const route = useRoute<RouteProp<ResidentStack, 'DailyHelpDetail'>>()
    const nav = useNavigation()
    const api = useApi()
    const [rv, setRv] = useState<RegularVisitor>(route.params.regularVisitor)
    const [month, setMonth] = useState(monthKey())
    const att = useAsync(() => api.attendanceMonth(rv.id, month), [rv.id, month])
    const grid = useMemo(() => monthGrid(month, att.data?.days ?? []), [month, att.data])

    const update = async (data: { entryAlertsEnabled?: boolean, isActive?: boolean }) => {
        try { setRv(await api.updateRegularVisitor(rv.id, data)) } catch (err) { Alert.alert(errorMessage(err)) }
    }

    const remove = () => Alert.alert(`Remove ${rv.name}?`, 'Their code will stop working at the gate.', [
        { text: 'Keep', style: 'cancel' },
        { text: 'Remove', style: 'destructive', onPress: async () => { await update({ isActive: false }); nav.goBack() } },
    ])

    return (
        <Screen testID='resident.helpDetail'>
            <Row gap={space.md}>
                <Avatar name={rv.name} uri={rv.photo?.publicUrl} size={64} />
                <View style={{ flex: 1 }}>
                    <Text variant='title'>{rv.name}</Text>
                    <Text muted>{ROLE_LABEL[rv.role] ?? rv.role}{rv.phone ? ` · ${rv.phone}` : ''}</Text>
                </View>
                {rv.isInside ? <Badge label='Inside' tone='success' /> : null}
            </Row>
            <Card style={{ alignItems: 'center' }}>
                <Text variant='label' muted>GATE CODE</Text>
                <Text testID='resident.helpDetail.code' style={{ fontSize: 36, fontWeight: '800', letterSpacing: 6, color: colors.brand }}>{rv.accessCode}</Text>
                <QRCode value={rv.qrToken} size={150} />
            </Card>
            <Card>
                <Toggle label={s('help.alerts')} value={rv.entryAlertsEnabled} onChange={v => update({ entryAlertsEnabled: v })} testID='resident.helpDetail.alerts' />
            </Card>
            <Section title={s('help.attendance')}>
                <Card>
                    <Row style={{ justifyContent: 'space-between' }}>
                        <Button kind='ghost' title='‹' onPress={() => setMonth(m => shiftMonth(m, -1))} testID='resident.helpDetail.prev' />
                        <Text variant='bodyStrong'>{new Date(`${month}-01T12:00:00`).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</Text>
                        <Button kind='ghost' title='›' onPress={() => setMonth(m => shiftMonth(m, 1))} disabled={month >= monthKey()} testID='resident.helpDetail.next' />
                    </Row>
                    {att.loading && !att.data ? <Loading /> : (
                        <>
                            <View style={{ flexDirection: 'row', flexWrap: 'wrap' }} testID='resident.helpDetail.calendar'>
                                {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
                                    <View key={`h${i}`} style={{ width: '14.28%', alignItems: 'center', paddingVertical: 4 }}><Text variant='label' muted>{d}</Text></View>
                                ))}
                                {grid.map((c, i) => (
                                    <View key={i} style={{ width: '14.28%', aspectRatio: 1, padding: 3 }}>
                                        {c ? (
                                            <View style={{ flex: 1, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center', backgroundColor: c.present ? colors.success : colors.bg }}>
                                                <Text variant='small' color={c.present ? '#fff' : colors.muted}>{c.day}</Text>
                                            </View>
                                        ) : null}
                                    </View>
                                ))}
                            </View>
                            <Text muted>{s('help.daysPresent', { count: att.data?.daysPresent ?? 0 })}</Text>
                        </>
                    )}
                </Card>
            </Section>
            <Button kind='danger' title='Remove' onPress={remove} testID='resident.helpDetail.remove' />
        </Screen>
    )
}
