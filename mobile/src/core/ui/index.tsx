// Small UI kit shared by both apps. Built on React Native primitives with the
// tokens in ../theme. Every interactive component takes a testID.

import React from 'react'
import {
    ActivityIndicator,
    Image,
    Pressable,
    ScrollView,
    StyleSheet,
    Text as RNText,
    TextInput,
    View,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { initials } from '../format'
import { colors, radius, shadow, space, touch, type } from '../theme'

import type { TextInputProps, TextProps, TextStyle, ViewStyle, StyleProp } from 'react-native'

// ---------------------------------------------------------------- text

type TextVariant = 'title' | 'heading' | 'body' | 'bodyStrong' | 'small' | 'label'

export function Text ({ variant = 'body', muted, color, style, ...rest }: TextProps & { variant?: TextVariant, muted?: boolean, color?: string }): React.JSX.Element {
    return <RNText {...rest} style={[type[variant], { color: color ?? (muted ? colors.muted : colors.ink) }, style]} />
}

// ---------------------------------------------------------------- layout

export function Screen ({ children, scroll = true, padded = true, testID, refreshControl, style }: {
    children: React.ReactNode
    scroll?: boolean
    padded?: boolean
    testID?: string
    refreshControl?: React.ReactElement
    style?: StyleProp<ViewStyle>
}): React.JSX.Element {
    const inner = padded ? { padding: space.lg, gap: space.lg } : undefined
    return (
        <SafeAreaView style={[styles.screen, style]} edges={['left', 'right', 'bottom']} testID={testID}>
            {scroll
                ? <ScrollView contentContainerStyle={inner} refreshControl={refreshControl as never} keyboardShouldPersistTaps='handled'>{children}</ScrollView>
                : <View style={[{ flex: 1 }, inner]}>{children}</View>}
        </SafeAreaView>
    )
}

export function Card ({ children, style, onPress, testID }: { children: React.ReactNode, style?: StyleProp<ViewStyle>, onPress?: () => void, testID?: string }): React.JSX.Element {
    if (onPress) {
        return (
            <Pressable onPress={onPress} testID={testID} accessibilityRole='button'
                style={({ pressed }) => [styles.card, pressed && { opacity: 0.85 }, style]}>
                {children}
            </Pressable>
        )
    }
    return <View style={[styles.card, style]} testID={testID}>{children}</View>
}

export function Row ({ children, gap = space.sm, style }: { children: React.ReactNode, gap?: number, style?: StyleProp<ViewStyle> }): React.JSX.Element {
    return <View style={[{ flexDirection: 'row', alignItems: 'center', gap }, style]}>{children}</View>
}

export function Section ({ title, action, children }: { title: string, action?: React.ReactNode, children: React.ReactNode }): React.JSX.Element {
    return (
        <View style={{ gap: space.sm }}>
            <Row style={{ justifyContent: 'space-between' }}>
                <Text variant='label' muted>{title.toUpperCase()}</Text>
                {action}
            </Row>
            {children}
        </View>
    )
}

// ---------------------------------------------------------------- controls

type ButtonKind = 'primary' | 'secondary' | 'danger' | 'success' | 'ghost'

export function Button ({ title, onPress, kind = 'primary', disabled, loading, testID, size = 'md', style, icon }: {
    title: string
    onPress?: () => void
    kind?: ButtonKind
    disabled?: boolean
    loading?: boolean
    testID?: string
    size?: 'md' | 'lg' | 'xl'
    style?: StyleProp<ViewStyle>
    icon?: React.ReactNode
}): React.JSX.Element {
    const palette: Record<ButtonKind, { bg: string, fg: string, border?: string }> = {
        primary: { bg: colors.brand, fg: '#fff' },
        secondary: { bg: colors.surface, fg: colors.brand, border: colors.brand },
        danger: { bg: colors.danger, fg: '#fff' },
        success: { bg: colors.success, fg: '#fff' },
        ghost: { bg: 'transparent', fg: colors.brand },
    }
    const p = palette[kind]
    const height = size === 'xl' ? 72 : size === 'lg' ? 56 : touch.min
    const isDisabled = disabled || loading
    return (
        <Pressable
            testID={testID}
            accessibilityRole='button'
            accessibilityState={{ disabled: !!isDisabled, busy: !!loading }}
            disabled={isDisabled}
            onPress={onPress}
            style={({ pressed }) => [
                styles.button,
                { backgroundColor: p.bg, minHeight: height, borderColor: p.border ?? p.bg, borderWidth: p.border ? 2 : 0 },
                pressed && { opacity: 0.85 },
                isDisabled && { opacity: 0.5 },
                style,
            ]}
        >
            {loading ? <ActivityIndicator color={p.fg} /> : (
                <Row gap={space.sm}>
                    {icon}
                    <Text variant='bodyStrong' color={p.fg} style={size === 'xl' ? { fontSize: 20 } : undefined}>{title}</Text>
                </Row>
            )}
        </Pressable>
    )
}

export function TextField ({ label, error, testID, style, ...rest }: TextInputProps & { label: string, error?: string | null, testID?: string }): React.JSX.Element {
    return (
        <View style={{ gap: space.xs }}>
            <Text variant='label' muted>{label}</Text>
            <TextInput
                {...rest}
                testID={testID}
                accessibilityLabel={label}
                placeholderTextColor={colors.muted}
                style={[styles.input, error ? { borderColor: colors.danger } : null, style as TextStyle]}
            />
            {error ? <Text variant='small' color={colors.danger} testID={testID ? `${testID}.error` : undefined}>{error}</Text> : null}
        </View>
    )
}

export function Segmented<T extends string> ({ value, options, onChange, testID }: {
    value: T
    options: Array<{ value: T, label: string }>
    onChange: (v: T) => void
    testID?: string
}): React.JSX.Element {
    return (
        <View style={styles.segmented} testID={testID}>
            {options.map(o => {
                const on = o.value === value
                return (
                    <Pressable key={o.value} testID={testID ? `${testID}.${o.value}` : undefined}
                        accessibilityRole='button' accessibilityState={{ selected: on }}
                        onPress={() => onChange(o.value)}
                        style={[styles.segment, on && { backgroundColor: colors.surface, ...shadow.card }]}>
                        <Text variant='bodyStrong' color={on ? colors.brand : colors.muted}>{o.label}</Text>
                    </Pressable>
                )
            })}
        </View>
    )
}

export function Chip ({ label, selected, onPress, testID }: { label: string, selected?: boolean, onPress?: () => void, testID?: string }): React.JSX.Element {
    return (
        <Pressable onPress={onPress} testID={testID} accessibilityRole='button' accessibilityState={{ selected: !!selected }}
            style={[styles.chip, selected && { backgroundColor: colors.brand, borderColor: colors.brand }]}>
            <Text variant='label' color={selected ? '#fff' : colors.ink}>{label}</Text>
        </Pressable>
    )
}

export function Toggle ({ value, onChange, label, testID }: { value: boolean, onChange: (v: boolean) => void, label: string, testID?: string }): React.JSX.Element {
    return (
        <Pressable onPress={() => onChange(!value)} testID={testID} accessibilityRole='switch' accessibilityState={{ checked: value }}
            style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: touch.min }}>
            <Text>{label}</Text>
            <View style={[styles.toggle, value && { backgroundColor: colors.success }]}>
                <View style={[styles.knob, value && { alignSelf: 'flex-end' }]} />
            </View>
        </Pressable>
    )
}

// ---------------------------------------------------------------- display

type Tone = 'neutral' | 'success' | 'danger' | 'warning' | 'info' | 'brand'

const TONES: Record<Tone, { bg: string, fg: string }> = {
    neutral: { bg: colors.line, fg: colors.ink },
    success: { bg: colors.successSoft, fg: colors.success },
    danger: { bg: colors.dangerSoft, fg: colors.danger },
    warning: { bg: colors.warningSoft, fg: colors.warning },
    info: { bg: colors.infoSoft, fg: colors.info },
    brand: { bg: colors.brandSoft, fg: colors.brand },
}

export function Badge ({ label, tone = 'neutral', testID }: { label: string, tone?: Tone, testID?: string }): React.JSX.Element {
    const t = TONES[tone]
    return (
        <View style={[styles.badge, { backgroundColor: t.bg }]} testID={testID}>
            <Text variant='label' color={t.fg}>{label}</Text>
        </View>
    )
}

export function Banner ({ text, tone = 'info', action, testID }: { text: string, tone?: Tone, action?: React.ReactNode, testID?: string }): React.JSX.Element {
    const t = TONES[tone]
    return (
        <View style={[styles.banner, { backgroundColor: t.bg }]} testID={testID}>
            <Text variant='bodyStrong' color={t.fg} style={{ flex: 1 }}>{text}</Text>
            {action}
        </View>
    )
}

export function Avatar ({ name, uri, size = 48 }: { name?: string | null, uri?: string | null, size?: number }): React.JSX.Element {
    if (uri) return <Image source={{ uri }} style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: colors.line }} />
    return (
        <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: colors.brandSoft, alignItems: 'center', justifyContent: 'center' }}>
            <Text variant='bodyStrong' color={colors.brand} style={{ fontSize: size * 0.38 }}>{initials(name)}</Text>
        </View>
    )
}

export function ListRow ({ title, subtitle, right, left, onPress, testID }: {
    title: string
    subtitle?: string | null
    right?: React.ReactNode
    left?: React.ReactNode
    onPress?: () => void
    testID?: string
}): React.JSX.Element {
    const body = (
        <Row gap={space.md} style={{ paddingVertical: space.md }}>
            {left}
            <View style={{ flex: 1, gap: 2 }}>
                <Text variant='bodyStrong' numberOfLines={1}>{title}</Text>
                {subtitle ? <Text variant='small' muted numberOfLines={2}>{subtitle}</Text> : null}
            </View>
            {right}
        </Row>
    )
    if (!onPress) return <View testID={testID} style={styles.listRow}>{body}</View>
    return <Pressable testID={testID} onPress={onPress} accessibilityRole='button' style={({ pressed }) => [styles.listRow, pressed && { opacity: 0.7 }]}>{body}</Pressable>
}

export function EmptyState ({ title, hint, action, testID }: { title: string, hint?: string, action?: React.ReactNode, testID?: string }): React.JSX.Element {
    return (
        <View style={{ alignItems: 'center', paddingVertical: space.xxl, gap: space.sm }} testID={testID}>
            <Text variant='bodyStrong'>{title}</Text>
            {hint ? <Text muted style={{ textAlign: 'center' }}>{hint}</Text> : null}
            {action}
        </View>
    )
}

export function Loading ({ testID }: { testID?: string }): React.JSX.Element {
    return <View style={{ padding: space.xxl, alignItems: 'center' }} testID={testID}><ActivityIndicator color={colors.brand} /></View>
}

export function ErrorNote ({ message, onRetry, testID }: { message: string, onRetry?: () => void, testID?: string }): React.JSX.Element {
    return (
        <Banner tone='danger' text={message} testID={testID}
            action={onRetry ? <Button kind='ghost' title='Retry' onPress={onRetry} testID={testID ? `${testID}.retry` : undefined} /> : undefined} />
    )
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.bg },
    card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: space.lg, gap: space.sm, ...shadow.card },
    button: { borderRadius: radius.md, paddingHorizontal: space.lg, alignItems: 'center', justifyContent: 'center' },
    input: { minHeight: touch.min, borderWidth: 1, borderColor: colors.line, borderRadius: radius.md, paddingHorizontal: space.md, fontSize: 16, color: colors.ink, backgroundColor: colors.surface },
    segmented: { flexDirection: 'row', backgroundColor: colors.line, borderRadius: radius.md, padding: 3 },
    segment: { flex: 1, minHeight: 42, alignItems: 'center', justifyContent: 'center', borderRadius: radius.sm },
    chip: { minHeight: 36, paddingHorizontal: space.md, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.line, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface },
    toggle: { width: 50, height: 30, borderRadius: 15, backgroundColor: colors.line, padding: 3, justifyContent: 'center' },
    knob: { width: 24, height: 24, borderRadius: 12, backgroundColor: '#fff' },
    badge: { alignSelf: 'flex-start', paddingHorizontal: space.sm, paddingVertical: 3, borderRadius: radius.pill },
    banner: { flexDirection: 'row', alignItems: 'center', gap: space.sm, padding: space.md, borderRadius: radius.md },
    listRow: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.line },
})
