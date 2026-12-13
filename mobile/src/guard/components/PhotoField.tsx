// Takes a photo with the device camera (expo-image-picker) and returns it in the
// { uri, name, type } shape the GraphQL client uploads.

import * as ImagePicker from 'expo-image-picker'
import React, { useState } from 'react'
import { Image, StyleSheet, View } from 'react-native'

import { radius } from '../../core/theme'

import { BigButton, Muted } from './ui'

import type { UploadFile } from '../api'

export function PhotoField ({ value, onChange, label, retakeLabel, testID }: {
    value: UploadFile | null
    onChange: (f: UploadFile | null) => void
    label: string
    retakeLabel: string
    testID?: string
}): React.JSX.Element {
    const [error, setError] = useState<string | null>(null)
    const take = async () => {
        setError(null)
        try {
            const perm = await ImagePicker.requestCameraPermissionsAsync()
            if (!perm.granted) { setError('Camera permission is off. Turn it on in Settings.'); return }
            const r = await ImagePicker.launchCameraAsync({ quality: 0.5, allowsEditing: false })
            if (r.canceled || !r.assets?.[0]) return
            const a = r.assets[0]
            onChange({ uri: a.uri, name: a.fileName ?? `photo-${Date.now()}.jpg`, type: a.mimeType ?? 'image/jpeg' })
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Camera not available')
        }
    }
    return (
        <View style={{ gap: 8 }}>
            {value ? <Image source={{ uri: value.uri }} style={st.photo} accessibilityLabel='Photo taken' /> : null}
            <BigButton testID={testID} tone='secondary' label={value ? retakeLabel : label} onPress={take} />
            {error ? <Muted>{error}</Muted> : null}
        </View>
    )
}

const st = StyleSheet.create({ photo: { width: 160, height: 160, borderRadius: radius.md } })
