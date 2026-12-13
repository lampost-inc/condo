import React, { useState } from 'react'
import { View } from 'react-native'

import { useTerms } from '../../core/terms'
import { OfflineBanner } from '../components/OfflineBanner'
import { PhotoField } from '../components/PhotoField'
import { BigButton, Body, Card, Chip, Field, Screen, s } from '../components/ui'
import { useGuard } from '../context'
import { useGateVisits } from '../hooks/visits'
import { gs, PURPOSES, purposeLabel } from '../strings'

import type { UploadFile } from '../api'
import type { GuardScreenProps } from '../navigation'
import type { VisitPurpose } from '../types'

export function VisitorFormScreen ({ navigation, route }: GuardScreenProps<'VisitorForm'>): React.JSX.Element {
    const { terms } = useTerms()
    const { offline } = useGuard()
    const { upsert } = useGateVisits()
    const [name, setName] = useState('')
    const [phone, setPhone] = useState('')
    const [purpose, setPurpose] = useState<VisitPurpose>('guest')
    const [note, setNote] = useState('')
    const [photo, setPhoto] = useState<UploadFile | null>(null)
    const [busy, setBusy] = useState(false)
    const [message, setMessage] = useState<{ tone: 'warning' | 'danger', text: string } | null>(null)

    const submit = async () => {
        setBusy(true)
        setMessage(null)
        try {
            const r = await offline.createVisit({
                hostLocationId: route.params.hostLocationId,
                visitorName: name.trim(),
                visitorPhone: phone.trim() || null,
                purpose,
                note: note.trim() || null,
                photo,
            })
            if (r.queued) {
                setMessage({ tone: 'warning', text: gs('offline.queuedVisitor', terms) })
            } else {
                upsert(r.value)
                navigation.popToTop()
            }
        } catch (e) {
            setMessage({ tone: 'danger', text: gs('common.error', terms, { message: e instanceof Error ? e.message : String(e) }) })
        } finally {
            setBusy(false)
        }
    }

    return (
        <Screen
            title={gs('visitor.title', terms, { location: route.params.hostLocationName })}
            onBack={() => navigation.goBack()}
            testID='guard.visitor'
            footer={<BigButton testID='guard.visitor.send' label={gs('visitor.send', terms)} disabled={!name.trim()} busy={busy} onPress={submit} />}
        >
            <OfflineBanner />
            {message ? <Card tone={message.tone} testID='guard.visitor.message'><Body>{message.text}</Body></Card> : null}
            <Field testID='guard.visitor.name' label={gs('visitor.name', terms)} value={name} onChangeText={setName} autoCapitalize='words' returnKeyType='next' />
            <Field testID='guard.visitor.phone' label={gs('visitor.phone', terms)} value={phone} onChangeText={setPhone} keyboardType='phone-pad' />
            <Body style={{ fontWeight: '800' }}>{gs('visitor.purpose', terms)}</Body>
            <View style={s.row} accessibilityRole='radiogroup'>
                {PURPOSES.map(p => <Chip key={p} testID={`guard.visitor.purpose.${p}`} label={purposeLabel(p, terms)} selected={purpose === p} onPress={() => setPurpose(p)} />)}
            </View>
            {purpose !== 'guest' ? <Field testID='guard.visitor.note' label={gs('visitor.note', terms)} value={note} onChangeText={setNote} /> : null}
            <PhotoField testID='guard.visitor.photo' value={photo} onChange={setPhoto} label={gs('visitor.photo', terms)} retakeLabel={gs('visitor.retake', terms)} />
        </Screen>
    )
}
