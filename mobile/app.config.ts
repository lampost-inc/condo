import type { ConfigContext, ExpoConfig } from 'expo/config'

// One codebase, two store apps. Pick the variant with APP_VARIANT=resident|guard
// (EAS: set it per build profile). Everything variant-specific lives here.
type Variant = 'resident' | 'guard'

const VARIANT: Variant = process.env.APP_VARIANT === 'guard' ? 'guard' : 'resident'

const VARIANTS: Record<Variant, { name: string, slug: string, bundleId: string, scheme: string, orientation: 'portrait' | 'default' }> = {
    resident: {
        name: 'Society Resident',
        slug: 'society-resident',
        bundleId: 'com.lampost.society.resident',
        scheme: 'societyresident',
        orientation: 'portrait',
    },
    guard: {
        name: 'Society Guard',
        slug: 'society-guard',
        bundleId: 'com.lampost.society.guard',
        scheme: 'societyguard',
        // Guard phones sit in a wall mount at the gate, sometimes landscape.
        orientation: 'default',
    },
}

const v = VARIANTS[VARIANT]

export default ({ config }: ConfigContext): ExpoConfig => ({
    ...config,
    name: v.name,
    slug: v.slug,
    scheme: v.scheme,
    version: '0.1.0',
    orientation: v.orientation,
    icon: './assets/icon.png',
    userInterfaceStyle: 'automatic',
    ios: {
        bundleIdentifier: v.bundleId,
        supportsTablet: VARIANT === 'guard',
        infoPlist: {
            NSCameraUsageDescription: VARIANT === 'guard'
                ? 'The camera takes the visitor\'s photo and scans pass QR codes.'
                : 'The camera adds photos to complaints and daily-help profiles.',
            NSPhotoLibraryUsageDescription: 'Choose a photo to attach.',
            // Lets approval pushes break through Focus as time-sensitive alerts.
            UIBackgroundModes: ['remote-notification'],
        },
        entitlements: {
            'com.apple.developer.usernotifications.time-sensitive': true,
        },
    },
    android: {
        package: v.bundleId,
        adaptiveIcon: {
            backgroundColor: '#0B3D2E',
            foregroundImage: './assets/android-icon-foreground.png',
            backgroundImage: './assets/android-icon-background.png',
            monochromeImage: './assets/android-icon-monochrome.png',
        },
        permissions: ['CAMERA', 'POST_NOTIFICATIONS', 'VIBRATE'],
        predictiveBackGestureEnabled: false,
    },
    web: { favicon: './assets/favicon.png' },
    plugins: [
        'expo-secure-store',
        [
            'expo-notifications',
            {
                // Loud, distinct sound for visitor approvals (placeholder tone; replace before release).
                sounds: ['./assets/sounds/gate_approval.wav'],
                defaultChannel: 'gate_approvals',
                color: '#0B3D2E',
            },
        ],
        [
            'expo-camera',
            {
                cameraPermission: VARIANT === 'guard'
                    ? 'The camera takes the visitor\'s photo and scans pass QR codes.'
                    : 'The camera adds photos to complaints and daily-help profiles.',
                recordAudioAndroid: false,
            },
        ],
        [
            'expo-image-picker',
            { cameraPermission: 'The camera takes visitor and parcel photos.' },
        ],
    ],
    extra: {
        appVariant: VARIANT,
        // Notification channel and category ids shared with the Gate service (contracts/events.md).
        notifications: {
            approvalChannelId: 'gate_approvals',
            approvalSound: 'gate_approval.wav',
            approvalCategoryId: 'VISIT_APPROVAL',
        },
    },
})
