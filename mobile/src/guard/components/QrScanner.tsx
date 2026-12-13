// Full-screen QR scanner (expo-camera). Calls onScan once per distinct code.

import { CameraView, useCameraPermissions } from 'expo-camera'
import React, { useRef } from 'react'
import { StyleSheet, View } from 'react-native'

import { BigButton, Body } from './ui'

export function QrScanner ({ onScan, onClose, closeLabel }: { onScan: (data: string) => void, onClose: () => void, closeLabel: string }): React.JSX.Element {
    const [permission, requestPermission] = useCameraPermissions()
    const last = useRef<string | null>(null)

    if (!permission?.granted) {
        return (
            <View style={st.center} testID='guard.scan.permission'>
                <Body>Camera permission is needed to scan codes.</Body>
                <BigButton label='Allow camera' onPress={() => { void requestPermission() }} />
                <BigButton tone='secondary' label={closeLabel} onPress={onClose} />
            </View>
        )
    }
    return (
        <View style={st.fill} testID='guard.scan'>
            <CameraView
                style={st.fill}
                facing='back'
                barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
                onBarcodeScanned={({ data }) => {
                    if (!data || data === last.current) return
                    last.current = data
                    onScan(data)
                }}
            />
            <View style={st.bottom}><BigButton tone='secondary' label={closeLabel} onPress={onClose} /></View>
        </View>
    )
}

const st = StyleSheet.create({
    fill: { flex: 1, backgroundColor: '#000' },
    center: { flex: 1, padding: 24, gap: 16, justifyContent: 'center' },
    bottom: { position: 'absolute', left: 16, right: 16, bottom: 24 },
})
