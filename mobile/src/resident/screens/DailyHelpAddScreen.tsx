import { useNavigation } from '@react-navigation/native'
import * as ImagePicker from 'expo-image-picker'
import React, { useState } from 'react'
import { View } from 'react-native'

import { errorMessage } from '../../core/gql/client'
import { useApi } from '../../core/session'
import { useTerms } from '../../core/terms'
import { space } from '../../core/theme'
import { Avatar, Banner, Button, Card, Chip, Screen, Text, TextField } from '../../core/ui'
import { useHostContext } from '../useHostContext'
import { ROLE_LABEL } from './DailyHelpScreen'

import type { RegularVisitorRole } from '../../core/types'
import type { ResidentStack } from '../navigation'
import type { NativeStackNavigationProp } from '@react-navigation/native-stack'

const SOCIETY_ROLES: RegularVisitorRole[] = ['maid', 'cook', 'driver', 'cleaner', 'nanny', 'other']
const FACTORY_ROLES: RegularVisitorRole[] = ['contractor', 'supplier', 'driver', 'cleaner', 'other']

export function DailyHelpAddScreen (): React.JSX.Element {
    const nav = useNavigation<NativeStackNavigationProp<ResidentStack>>()
    const api = useApi()
    const { tl, siteType } = useTerms()
    const { hostLocationId, siteId } = useHostContext()
    const [name, setName] = useState('')
    const [phone, setPhone] = useState('')
    const [role, setRole] = useState<RegularVisitorRole>(siteType === 'factory' ? 'contractor' : 'maid')
    const [photo, setPhoto] = useState<{ uri: string, name: string, type: string } | null>(null)
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState<string | null>(null)

    // The Resident app has no camera permission (RELEASE.md, "Permissions"): the photo comes
    // from the system photo picker, which needs no permission on current Android and iOS.
    const pickPhoto = async () => {
        const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.6, allowsEditing: true, aspect: [1, 1] })
        if (!r.canceled && r.assets[0]) {
            const a = r.assets[0]
            setPhoto({ uri: a.uri, name: a.fileName ?? 'photo.jpg', type: a.mimeType ?? 'image/jpeg' })
        }
    }

    const save = async () => {
        if (name.trim().length < 2) { setError('Enter their name.'); return }
        setBusy(true); setError(null)
        try {
            const rv = await api.createRegularVisitor({
                siteId, name: name.trim(), phone: phone.trim() || undefined, role, hostLocationIds: [hostLocationId], photo: photo ?? undefined,
            })
            nav.replace('DailyHelpDetail', { regularVisitor: rv })
        } catch (err) {
            setError(errorMessage(err))
        } finally {
            setBusy(false)
        }
    }

    return (
        <Screen testID='resident.helpAdd'>
            <Text variant='title'>Add {tl('regularVisitor')}</Text>
            {error ? <Banner tone='danger' text={error} testID='resident.helpAdd.error' /> : null}
            <Card>
                <View style={{ alignItems: 'center', gap: space.sm }}>
                    <Avatar name={name || '?'} uri={photo?.uri} size={88} />
                    <Button kind='ghost' title={photo ? 'Retake photo' : 'Take photo'} onPress={pickPhoto} testID='resident.helpAdd.photo' />
                </View>
                <TextField label='Name' value={name} onChangeText={setName} autoCapitalize='words' testID='resident.helpAdd.name' />
                <TextField label='Phone (optional)' value={phone} onChangeText={setPhone} keyboardType='phone-pad' testID='resident.helpAdd.phone' />
                <Text variant='label' muted>Role</Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.xs }}>
                    {(siteType === 'factory' ? FACTORY_ROLES : SOCIETY_ROLES).map(r => (
                        <Chip key={r} label={ROLE_LABEL[r]} selected={role === r} onPress={() => setRole(r)} testID={`resident.helpAdd.role.${r}`} />
                    ))}
                </View>
            </Card>
            <Button size='lg' title='Save' onPress={save} loading={busy} testID='resident.helpAdd.save' />
        </Screen>
    )
}
