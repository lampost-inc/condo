// Guard UI kit: large touch targets and type for a wall-mounted phone used in sun,
// with gloves, by someone in a hurry. Built on the shell's design tokens.

import React from 'react'
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { colors, guard, radius, space, type } from '../../core/theme'

import type { StyleProp, TextInputProps, ViewStyle } from 'react-native'

export function Screen ({ title, onBack, children, footer, testID, scroll = true }: {
    title: string
    onBack?: () => void
    children: React.ReactNode
    footer?: React.ReactNode
    testID?: string
    scroll?: boolean
}): React.JSX.Element {
    const body = scroll
        ? <ScrollView contentContainerStyle={s.body} keyboardShouldPersistTaps='handled'>{children}</ScrollView>
        : <View style={[s.body, { flex: 1 }]}>{children}</View>
    return (
        <SafeAreaView style={s.screen} testID={testID}>
            <View style={s.header}>
                {onBack ? (
                    <Pressable onPress={onBack} style={s.back} accessibilityRole='button' accessibilityLabel='Back' testID='guard.back'>
                        <Text style={s.backText}>‹</Text>
                    </Pressable>
                ) : null}
                <Text style={s.title} numberOfLines={1} accessibilityRole='header'>{title}</Text>
            </View>
            {body}
            {footer ? <View style={s.footer}>{footer}</View> : null}
        </SafeAreaView>
    )
}

type Tone = 'primary' | 'secondary' | 'danger' | 'success' | 'warning'

const toneStyle: Record<Tone, { bg: string, fg: string, border: string }> = {
    primary: { bg: colors.brand, fg: '#FFFFFF', border: colors.brand },
    secondary: { bg: colors.surface, fg: colors.ink, border: colors.ink },
    danger: { bg: colors.danger, fg: '#FFFFFF', border: colors.danger },
    success: { bg: colors.success, fg: '#FFFFFF', border: colors.success },
    warning: { bg: colors.accent, fg: colors.ink, border: colors.accent },
}

export function BigButton ({ label, onPress, tone = 'primary', disabled, busy, testID, style }: {
    label: string
    onPress: () => void
    tone?: Tone
    disabled?: boolean
    busy?: boolean
    testID?: string
    style?: StyleProp<ViewStyle>
}): React.JSX.Element {
    const t = toneStyle[tone]
    const off = disabled || busy
    return (
        <Pressable
            testID={testID}
            onPress={onPress}
            disabled={off}
            accessibilityRole='button'
            accessibilityState={{ disabled: !!off, busy: !!busy }}
            style={({ pressed }) => [s.btn, { backgroundColor: t.bg, borderColor: t.border, opacity: off ? 0.5 : pressed ? 0.85 : 1 }, style]}
        >
            {busy ? <ActivityIndicator color={t.fg} /> : <Text style={[s.btnText, { color: t.fg }]}>{label}</Text>}
        </Pressable>
    )
}

export function Tile ({ label, hint, onPress, testID, badge }: { label: string, hint?: string, onPress: () => void, testID?: string, badge?: number }): React.JSX.Element {
    return (
        <Pressable testID={testID} onPress={onPress} accessibilityRole='button' style={({ pressed }) => [s.tile, pressed && { opacity: 0.85 }]}>
            <Text style={s.tileLabel}>{label}</Text>
            {hint ? <Text style={s.tileHint}>{hint}</Text> : null}
            {badge ? <View style={s.badge}><Text style={s.badgeText}>{badge}</Text></View> : null}
        </Pressable>
    )
}

export function Card ({ children, tone, testID, style }: { children: React.ReactNode, tone?: 'success' | 'danger' | 'warning' | 'info', testID?: string, style?: StyleProp<ViewStyle> }): React.JSX.Element {
    const bg = tone === 'success' ? colors.successSoft : tone === 'danger' ? colors.dangerSoft : tone === 'warning' ? colors.warningSoft : tone === 'info' ? colors.infoSoft : colors.surface
    const border = tone === 'success' ? colors.success : tone === 'danger' ? colors.danger : tone === 'warning' ? colors.warning : tone === 'info' ? colors.info : colors.line
    return <View testID={testID} style={[s.card, { backgroundColor: bg, borderColor: border }, style]}>{children}</View>
}

export function Field (props: TextInputProps & { label: string }): React.JSX.Element {
    const { label, style, ...rest } = props
    return (
        <View style={{ gap: space.xs }}>
            <Text style={s.label}>{label}</Text>
            <TextInput placeholderTextColor={colors.muted} style={[s.input, style]} accessibilityLabel={label} {...rest} />
        </View>
    )
}

export function Chip ({ label, selected, onPress, testID }: { label: string, selected: boolean, onPress: () => void, testID?: string }): React.JSX.Element {
    return (
        <Pressable
            testID={testID}
            onPress={onPress}
            accessibilityRole='radio'
            accessibilityState={{ selected }}
            style={[s.chip, selected && { backgroundColor: colors.brand, borderColor: colors.brand }]}
        >
            <Text style={[s.chipText, selected && { color: '#FFFFFF' }]}>{label}</Text>
        </Pressable>
    )
}

export function Banner ({ text, tone = 'warning', onPress, testID }: { text: string, tone?: 'warning' | 'danger' | 'info' | 'success', onPress?: () => void, testID?: string }): React.JSX.Element {
    const bg = { warning: colors.accent, danger: colors.danger, info: colors.info, success: colors.success }[tone]
    const fg = tone === 'warning' ? colors.ink : '#FFFFFF'
    return (
        <Pressable testID={testID} onPress={onPress} disabled={!onPress} style={[s.banner, { backgroundColor: bg }]} accessibilityRole={onPress ? 'button' : 'text'} accessibilityLiveRegion='polite'>
            <Text style={[s.bannerText, { color: fg }]}>{text}</Text>
        </Pressable>
    )
}

export const Big = ({ children, style, testID }: { children: React.ReactNode, style?: object, testID?: string }) => (
    <Text testID={testID} style={[s.big, style]}>{children}</Text>
)

export const Body = ({ children, style, testID }: { children: React.ReactNode, style?: object, testID?: string }) => (
    <Text testID={testID} style={[s.bodyText, style]}>{children}</Text>
)

export const Muted = ({ children }: { children: React.ReactNode }) => <Text style={s.muted}>{children}</Text>

export const s = StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.bg },
    header: { flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingHorizontal: space.lg, paddingVertical: space.md, backgroundColor: colors.brand },
    back: { width: guard.touch, height: guard.touch, alignItems: 'center', justifyContent: 'center', marginLeft: -space.md },
    backText: { color: '#FFFFFF', fontSize: 44, lineHeight: 48, fontWeight: '700' },
    title: { flex: 1, color: '#FFFFFF', ...guard.title, fontSize: 26, lineHeight: 32 },
    body: { padding: space.lg, gap: space.lg },
    footer: { padding: space.lg, gap: space.md, borderTopWidth: 1, borderTopColor: colors.line, backgroundColor: colors.surface },
    btn: { minHeight: guard.touch, borderRadius: radius.md, borderWidth: 2, alignItems: 'center', justifyContent: 'center', paddingHorizontal: space.xl },
    btnText: { ...guard.body, fontWeight: '800' },
    tile: { flexGrow: 1, flexBasis: '45%', minHeight: 120, borderRadius: radius.lg, backgroundColor: colors.surface, borderWidth: 2, borderColor: colors.line, padding: space.lg, justifyContent: 'flex-end' },
    tileLabel: { ...guard.body, fontSize: 24, lineHeight: 30, fontWeight: '800', color: colors.ink },
    tileHint: { ...type.body, color: colors.muted },
    badge: { position: 'absolute', top: space.md, right: space.md, minWidth: 34, height: 34, borderRadius: 17, backgroundColor: colors.danger, alignItems: 'center', justifyContent: 'center', paddingHorizontal: space.sm },
    badgeText: { color: '#FFFFFF', fontWeight: '800', fontSize: 18 },
    card: { borderRadius: radius.lg, borderWidth: 2, padding: space.lg, gap: space.sm },
    label: { ...type.label, fontSize: 16, color: colors.muted },
    input: { minHeight: guard.touch, borderWidth: 2, borderColor: colors.line, borderRadius: radius.md, paddingHorizontal: space.lg, backgroundColor: colors.surface, color: colors.ink, fontSize: 22 },
    chip: { minHeight: 52, paddingHorizontal: space.lg, borderRadius: radius.pill, borderWidth: 2, borderColor: colors.ink, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface },
    chipText: { fontSize: 18, fontWeight: '700', color: colors.ink },
    banner: { paddingVertical: space.md, paddingHorizontal: space.lg },
    bannerText: { fontSize: 17, fontWeight: '700' },
    big: { ...guard.title, color: colors.ink },
    bodyText: { ...guard.body, color: colors.ink },
    muted: { ...type.body, fontSize: 17, color: colors.muted },
    row: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md },
})
