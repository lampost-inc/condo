// Design tokens shared by both variants. Guard screens use the `guard` scale
// (bigger targets and type for a wall-mounted phone used with gloves or in sun).

export const colors = {
    brand: '#0B3D2E',
    brandSoft: '#E3F1EA',
    accent: '#F2A900',
    bg: '#F6F7F5',
    surface: '#FFFFFF',
    ink: '#14181A',
    muted: '#5D676C',
    line: '#E2E6E4',
    success: '#16794C',
    successSoft: '#DDF3E7',
    danger: '#C2362B',
    dangerSoft: '#FBE4E1',
    warning: '#A15C00',
    warningSoft: '#FFF0D6',
    info: '#1F5FA8',
    infoSoft: '#E2ECF8',
    overlay: 'rgba(10, 20, 16, 0.55)',
}

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 }

export const radius = { sm: 8, md: 12, lg: 18, pill: 999 }

export const type = {
    title: { fontSize: 26, fontWeight: '700' as const, lineHeight: 32 },
    heading: { fontSize: 20, fontWeight: '700' as const, lineHeight: 26 },
    body: { fontSize: 16, fontWeight: '400' as const, lineHeight: 22 },
    bodyStrong: { fontSize: 16, fontWeight: '600' as const, lineHeight: 22 },
    small: { fontSize: 13, fontWeight: '400' as const, lineHeight: 18 },
    label: { fontSize: 13, fontWeight: '600' as const, lineHeight: 18 },
}

/** Larger scale for the Guard app. */
export const guard = {
    touch: 64,
    keypadKey: 76,
    title: { fontSize: 32, fontWeight: '800' as const, lineHeight: 38 },
    body: { fontSize: 20, fontWeight: '500' as const, lineHeight: 26 },
}

export const touch = { min: 48 }

export const shadow = {
    card: { shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 10, shadowOffset: { width: 0, height: 3 }, elevation: 2 },
}
