import { useNavigation } from '@react-navigation/native'
import React, { useState } from 'react'
import { View } from 'react-native'

import { weekdayName } from '../../core/format'
import { errorMessage } from '../../core/gql/client'
import { useApi } from '../../core/session'
import { s } from '../../core/strings'
import { useTerms } from '../../core/terms'
import { space } from '../../core/theme'
import { Banner, Button, Card, Chip, Row, Screen, Segmented, Text, TextField } from '../../core/ui'
import { defaultInviteForm, toCreatePassInput, today, validateInvite } from '../invite'
import { useHostContext } from '../useHostContext'

import type { InviteErrors, InviteForm } from '../invite'
import type { ResidentStack } from '../navigation'
import type { NativeStackNavigationProp } from '@react-navigation/native-stack'

export function InviteGuestScreen (): React.JSX.Element {
    const nav = useNavigation<NativeStackNavigationProp<ResidentStack>>()
    const api = useApi()
    const { t } = useTerms()
    const { hostLocationId } = useHostContext()
    const [form, setForm] = useState<InviteForm>(() => defaultInviteForm())
    const [tomorrow] = useState(() => today(new Date(Date.now() + 86400000)))
    const [errors, setErrors] = useState<InviteErrors>({})
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const set = <K extends keyof InviteForm>(key: K, value: InviteForm[K]) => {
        setForm(f => ({ ...f, [key]: value }))
        if (errors[key]) setErrors(e => ({ ...e, [key]: undefined }))
    }

    const toggleDay = (d: number) => set('daysOfWeek', form.daysOfWeek.includes(d) ? form.daysOfWeek.filter(x => x !== d) : [...form.daysOfWeek, d])

    const create = async () => {
        const found = validateInvite(form)
        setErrors(found)
        if (Object.values(found).some(Boolean)) return
        setBusy(true); setError(null)
        try {
            const pass = await api.createGuestPass(toCreatePassInput(form, hostLocationId))
            nav.replace('PassShare', { pass })
        } catch (err) {
            setError(errorMessage(err))
        } finally {
            setBusy(false)
        }
    }

    return (
        <Screen testID='resident.invite'>
            <Text variant='title'>{s('invite.title')}</Text>
            <Text muted>They show the code or QR to the {t('guard').toLowerCase()} and walk in. No call needed.</Text>
            {error ? <Banner tone='danger' text={error} testID='resident.invite.error' /> : null}
            <Card>
                <TextField label={s('invite.name')} value={form.visitorName} onChangeText={v => set('visitorName', v)}
                    error={errors.visitorName} autoCapitalize='words' testID='resident.invite.name' />
                <TextField label={s('invite.phone')} value={form.visitorPhone} onChangeText={v => set('visitorPhone', v)}
                    error={errors.visitorPhone} keyboardType='phone-pad' testID='resident.invite.phone' />
                <Segmented value={form.kind} onChange={v => set('kind', v)} testID='resident.invite.kind'
                    options={[{ value: 'one_time', label: s('invite.oneTime') }, { value: 'recurring', label: s('invite.recurring') }]} />
            </Card>
            <Card>
                {form.kind === 'one_time' ? (
                    <>
                        <Row>
                            <Chip label='Today' selected={form.date === today()} onPress={() => set('date', today())} testID='resident.invite.today' />
                            <Chip label='Tomorrow' selected={form.date === tomorrow} onPress={() => set('date', tomorrow)} testID='resident.invite.tomorrow' />
                        </Row>
                        <TextField label={`${s('invite.date')} (YYYY-MM-DD)`} value={form.date} onChangeText={v => set('date', v)}
                            error={errors.date} testID='resident.invite.date' />
                    </>
                ) : (
                    <>
                        <Text variant='label' muted>{s('invite.days')}</Text>
                        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.xs }}>
                            {[1, 2, 3, 4, 5, 6, 7].map(d => (
                                <Chip key={d} label={weekdayName(d)} selected={form.daysOfWeek.includes(d)} onPress={() => toggleDay(d)} testID={`resident.invite.day.${d}`} />
                            ))}
                        </View>
                        {errors.daysOfWeek ? <Text variant='small' color='#C2362B' testID='resident.invite.days.error'>{errors.daysOfWeek}</Text> : null}
                        <TextField label='First day (YYYY-MM-DD)' value={form.date} onChangeText={v => set('date', v)} error={errors.date} testID='resident.invite.date' />
                        <TextField label='Last day (YYYY-MM-DD)' value={form.untilDate} onChangeText={v => set('untilDate', v)} error={errors.untilDate} testID='resident.invite.until' />
                    </>
                )}
                <Row gap={space.sm}>
                    <View style={{ flex: 1 }}>
                        <TextField label={s('invite.from')} value={form.fromTime} onChangeText={v => set('fromTime', v)} error={errors.fromTime} testID='resident.invite.from' />
                    </View>
                    <View style={{ flex: 1 }}>
                        <TextField label={s('invite.to')} value={form.toTime} onChangeText={v => set('toTime', v)} error={errors.toTime} testID='resident.invite.to' />
                    </View>
                </Row>
            </Card>
            <Button size='lg' title={s('invite.create')} onPress={create} loading={busy} testID='resident.invite.create' />
        </Screen>
    )
}
