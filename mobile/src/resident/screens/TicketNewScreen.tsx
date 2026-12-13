import { useNavigation } from '@react-navigation/native'
import * as ImagePicker from 'expo-image-picker'
import React, { useState } from 'react'
import { Image, View } from 'react-native'

import { TICKET_CATEGORIES, createCondoService } from '../../core/condo'
import { errorMessage } from '../../core/gql/client'
import { s } from '../../core/strings'
import { useTerms } from '../../core/terms'
import { radius, space } from '../../core/theme'
import { Banner, Button, Card, Chip, Screen, Text, TextField } from '../../core/ui'
import { useHostContext } from '../useHostContext'

import type { ResidentStack } from '../navigation'
import type { NativeStackNavigationProp } from '@react-navigation/native-stack'

export function TicketNewScreen (): React.JSX.Element {
    const nav = useNavigation<NativeStackNavigationProp<ResidentStack>>()
    const { tl } = useTerms()
    const { host } = useHostContext()
    const condo = createCondoService()
    const [category, setCategory] = useState(TICKET_CATEGORIES[0])
    const [details, setDetails] = useState('')
    const [photos, setPhotos] = useState<Array<{ uri: string, name: string, type: string }>>([])
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const addPhoto = async () => {
        const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.6, selectionLimit: 3, allowsMultipleSelection: true })
        if (!r.canceled) setPhotos(p => [...p, ...r.assets.map(a => ({ uri: a.uri, name: a.fileName ?? 'photo.jpg', type: a.mimeType ?? 'image/jpeg' }))].slice(0, 5))
    }

    const submit = async () => {
        if (details.trim().length < 5) { setError('Describe the problem in a few words.'); return }
        setBusy(true); setError(null)
        try {
            const t = await condo.createTicket({
                unitName: host.hostLocation.condoUnitName ?? host.hostLocation.name,
                propertyId: host.hostLocation.condoPropertyId,
                category, details: details.trim(), photos,
            })
            nav.replace('TicketDetail', { ticketId: t.id })
        } catch (err) {
            setError(errorMessage(err))
        } finally {
            setBusy(false)
        }
    }

    return (
        <Screen testID='resident.ticketNew'>
            <Text variant='title'>{s('tickets.new', { ticket: tl('ticket') })}</Text>
            {condo.isMock ? <Banner tone='info' text={s('mock.banner')} /> : null}
            {error ? <Banner tone='danger' text={error} testID='resident.ticketNew.error' /> : null}
            <Card>
                <Text variant='label' muted>Category</Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.xs }}>
                    {TICKET_CATEGORIES.map(c => <Chip key={c} label={c} selected={c === category} onPress={() => setCategory(c)} testID={`resident.ticketNew.cat.${c}`} />)}
                </View>
                <TextField label='What happened?' value={details} onChangeText={setDetails} multiline numberOfLines={5}
                    style={{ minHeight: 110, textAlignVertical: 'top', paddingTop: 10 }} testID='resident.ticketNew.details' />
                <View style={{ flexDirection: 'row', gap: space.sm, flexWrap: 'wrap' }}>
                    {photos.map((p, i) => <Image key={i} source={{ uri: p.uri }} style={{ width: 72, height: 72, borderRadius: radius.sm }} />)}
                </View>
                <Button kind='secondary' title='Add photos' onPress={addPhoto} testID='resident.ticketNew.photos' />
            </Card>
            <Button size='lg' title='Submit' onPress={submit} loading={busy} testID='resident.ticketNew.submit' />
        </Screen>
    )
}
