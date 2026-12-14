import React, { useCallback, useEffect, useState } from 'react'
import { Image } from 'react-native'

import { useLive } from '../../core/live'
import { formatTime } from '../../core/format'
import { useTerms } from '../../core/terms'
import { OfflineBanner } from '../components/OfflineBanner'
import { PhotoField } from '../components/PhotoField'
import { Big, BigButton, Body, Card, Field, Muted, Screen } from '../components/ui'
import { useGuard } from '../context'
import { gs, guardErrorText } from '../strings'

import type { UploadFile } from '../api'
import type { GuardScreenProps } from '../navigation'
import type { Delivery } from '../types'

export function ParcelsScreen ({ navigation, route }: GuardScreenProps<'Parcels'>): React.JSX.Element {
    const { terms } = useTerms()
    const { api, gateId, offline } = useGuard()
    const target = route.params?.hostLocationId ? route.params : null
    const [list, setList] = useState<Delivery[]>([])
    const [courier, setCourier] = useState(route.params?.courier ?? '')
    const [note, setNote] = useState('')
    const [photo, setPhoto] = useState<UploadFile | null>(null)
    const [busy, setBusy] = useState(false)
    const [message, setMessage] = useState<{ tone: 'success' | 'warning' | 'danger', text: string } | null>(null)

    const [handing, setHanding] = useState<{ id: string, otp: string } | null>(null)

    const load = useCallback(() => { api.deliveriesAtGate(gateId).then(setList).catch(() => undefined) }, [api, gateId])
    useEffect(load, [load])
    useLive('delivery.updated', load)

    const save = async () => {
        if (!target?.hostLocationId) return
        setBusy(true)
        setMessage(null)
        try {
            const r = await offline.logDelivery({
                hostLocationId: target.hostLocationId,
                courier: courier.trim() || null,
                note: note.trim() || null,
                photo,
                visitId: target.visitId ?? null,
            })
            setMessage(r.queued ? { tone: 'warning', text: gs('offline.queued', terms) } : { tone: 'success', text: gs('parcel.saved', terms) })
            navigation.setParams({ hostLocationId: undefined, hostLocationName: undefined, visitId: undefined, courier: undefined })
            setCourier(''); setNote(''); setPhoto(null)
            load()
        } catch (e) {
            setMessage({ tone: 'danger', text: guardErrorText(e, terms) })
        } finally {
            setBusy(false)
        }
    }

    const handOver = async () => {
        if (!handing || handing.otp.trim().length === 0) return
        setBusy(true)
        setMessage(null)
        try {
            await api.collectDelivery(handing.id, handing.otp.trim())
            setHanding(null)
            setMessage({ tone: 'success', text: gs('parcel.handedOver', terms) })
            load()
        } catch (e) {
            // Wrong codes and the 5-try limit come back from the server (contract 2.1).
            setMessage({ tone: 'danger', text: guardErrorText(e, terms) })
        } finally {
            setBusy(false)
        }
    }

    if (target?.hostLocationId) {
        return (
            <Screen title={gs('parcel.log', terms)} onBack={() => navigation.goBack()} testID='guard.parcel.form'
                footer={<BigButton testID='guard.parcel.save' label={gs('parcel.save', terms)} busy={busy} onPress={save} />}>
                <OfflineBanner />
                <Big>{gs('parcel.for', terms, { location: target.hostLocationName ?? '' })}</Big>
                {message ? <Card tone={message.tone}><Body>{message.text}</Body></Card> : null}
                <Field testID='guard.parcel.courier' label={gs('parcel.courier', terms)} value={courier} onChangeText={setCourier} />
                <Field testID='guard.parcel.note' label={gs('parcel.note', terms)} value={note} onChangeText={setNote} />
                <PhotoField testID='guard.parcel.photo' value={photo} onChange={setPhoto} label={gs('visitor.photo', terms)} retakeLabel={gs('visitor.retake', terms)} />
            </Screen>
        )
    }

    return (
        <Screen title={gs('parcel.title', terms)} onBack={() => navigation.goBack()} testID='guard.parcels'
            footer={<BigButton testID='guard.parcel.new' label={gs('parcel.log', terms)} onPress={() => navigation.navigate('PickLocation', { mode: 'parcel' })} />}>
            <OfflineBanner />
            {message ? <Card tone={message.tone} testID='guard.parcel.message'><Body>{message.text}</Body></Card> : null}
            {list.length === 0 ? <Body>{gs('parcel.none', terms)}</Body> : null}
            {list.map(d => (
                <Card key={d.id} testID={`guard.parcel.${d.id}`}>
                    {d.photo?.publicUrl ? <Image source={{ uri: d.photo.publicUrl }} style={{ width: 72, height: 72, borderRadius: 8 }} /> : null}
                    <Body style={{ fontWeight: '800' }}>{`${terms.hostLocation} ${d.hostLocation.name ?? ''}`}</Body>
                    <Muted>{[d.courier, formatTime(d.receivedAt)].filter(Boolean).join(' · ')}</Muted>
                    {handing?.id === d.id ? (
                        <>
                            <Field testID={`guard.parcel.otp.${d.id}`} label={gs('parcel.otp', terms)} value={handing.otp}
                                keyboardType='number-pad' maxLength={8} autoFocus
                                onChangeText={otp => setHanding({ id: d.id, otp: otp.replace(/\D/g, '') })} />
                            <BigButton testID={`guard.parcel.confirm.${d.id}`} label={gs('parcel.confirm', terms)} busy={busy}
                                disabled={handing.otp.length === 0} onPress={() => { void handOver() }} />
                        </>
                    ) : (
                        <BigButton testID={`guard.parcel.handOver.${d.id}`} tone='secondary' label={gs('parcel.handOver', terms)}
                            onPress={() => { setMessage(null); setHanding({ id: d.id, otp: '' }) }} />
                    )}
                </Card>
            ))}
        </Screen>
    )
}
