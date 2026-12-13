// Number pad with large keys. Used for flat numbers, pass codes and duty PINs.

import React from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'

import { colors, guard, radius, space } from '../../core/theme'

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'clear', '0', 'back']

export function Keypad ({ onKey, testIDPrefix = 'guard.keypad', disabled }: {
    onKey: (key: string) => void
    testIDPrefix?: string
    disabled?: boolean
}): React.JSX.Element {
    return (
        <View style={st.grid} accessibilityRole='keyboardkey'>
            {KEYS.map(k => (
                <Pressable
                    key={k}
                    testID={`${testIDPrefix}.${k}`}
                    disabled={disabled}
                    onPress={() => onKey(k)}
                    accessibilityRole='button'
                    accessibilityLabel={k === 'back' ? 'Delete' : k === 'clear' ? 'Clear' : k}
                    style={({ pressed }) => [st.key, (k === 'back' || k === 'clear') && st.fn, pressed && { backgroundColor: colors.brandSoft }]}
                >
                    <Text style={[st.keyText, (k === 'back' || k === 'clear') && st.fnText]}>{k === 'back' ? '⌫' : k === 'clear' ? 'Clear' : k}</Text>
                </Pressable>
            ))}
        </View>
    )
}

/** Applies a keypad key to a value, keeping at most maxLength characters. */
export function applyKey (value: string, key: string, maxLength = 6): string {
    if (key === 'back') return value.slice(0, -1)
    if (key === 'clear') return ''
    if (value.length >= maxLength) return value
    return value + key
}

/** Six boxes showing the digits typed so far. */
export function CodeBoxes ({ value, length = 6, masked, testID }: { value: string, length?: number, masked?: boolean, testID?: string }): React.JSX.Element {
    return (
        <View style={st.boxes} testID={testID} accessibilityLabel={`Code ${value.split('').join(' ')}`}>
            {Array.from({ length }, (_, i) => (
                <View key={i} style={[st.box, i === value.length && st.boxActive]}>
                    <Text style={st.boxText}>{value[i] ? (masked ? '•' : value[i]) : ''}</Text>
                </View>
            ))}
        </View>
    )
}

const st = StyleSheet.create({
    grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, maxWidth: 3 * guard.keypadKey + 2 * space.sm + 80, alignSelf: 'center' },
    key: { width: '31%', minWidth: guard.keypadKey, height: guard.keypadKey, borderRadius: radius.md, backgroundColor: colors.surface, borderWidth: 2, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' },
    fn: { backgroundColor: colors.bg },
    keyText: { fontSize: 34, fontWeight: '800', color: colors.ink },
    fnText: { fontSize: 20, fontWeight: '700', color: colors.muted },
    boxes: { flexDirection: 'row', gap: space.sm, alignSelf: 'center' },
    box: { width: 50, height: 64, borderRadius: radius.sm, borderWidth: 2, borderColor: colors.line, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
    boxActive: { borderColor: colors.brand },
    boxText: { fontSize: 32, fontWeight: '800', color: colors.ink },
})
