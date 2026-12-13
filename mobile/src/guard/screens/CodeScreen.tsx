// Shared 6-digit code entry used by pass checks and daily-help check-in/out:
// a real numeric input (works with a hardware or on-screen keyboard and in E2E
// tests as `<prefix>.code`) plus the big keypad for one-handed use.

import React from 'react'
import { StyleSheet, TextInput } from 'react-native'

import { colors, radius } from '../../core/theme'
import { applyKey, Keypad } from '../components/Keypad'

export function CodeEntry ({ value, onChange, testIDPrefix, disabled }: {
    value: string
    onChange: (v: string) => void
    testIDPrefix: string
    disabled?: boolean
}): React.JSX.Element {
    return (
        <>
            <TextInput
                testID={`${testIDPrefix}.code`}
                value={value}
                onChangeText={t => onChange(t.replace(/\D/g, '').slice(0, 6))}
                keyboardType='number-pad'
                maxLength={6}
                editable={!disabled}
                placeholder='______'
                placeholderTextColor={colors.line}
                accessibilityLabel='6-digit code'
                style={st.code}
            />
            <Keypad testIDPrefix={`${testIDPrefix}.key`} disabled={disabled} onKey={k => onChange(applyKey(value, k, 6))} />
        </>
    )
}

const st = StyleSheet.create({
    code: { alignSelf: 'center', minWidth: 260, height: 76, borderWidth: 2, borderColor: colors.brand, borderRadius: radius.md, backgroundColor: colors.surface, textAlign: 'center', fontSize: 44, fontWeight: '800', letterSpacing: 12, color: colors.ink },
})
