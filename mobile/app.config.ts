import type { ConfigContext, ExpoConfig } from 'expo/config'

// One codebase, two store apps. Pick the variant with APP_VARIANT=resident|guard
// (EAS: set it per build profile). Everything variant-specific lives here.
type Variant = 'resident' | 'guard'

const VARIANT: Variant = process.env.APP_VARIANT === 'guard' ? 'guard' : 'resident'

const VARIANTS: Record<Variant, {
    name: string, slug: string, bundleId: string, scheme: string, orientation: 'portrait' | 'default',
    /** Brand colour behind the icon mark and on the splash screen (scripts/make-icons.py). */
    color: string
}> = {
    resident: {
        name: 'Society Resident',
        slug: 'society-resident',
        bundleId: 'com.lampost.society.resident',
        scheme: 'societyresident',
        orientation: 'portrait',
        color: '#0B3D2E',
    },
    guard: {
        name: 'Society Guard',
        slug: 'society-guard',
        bundleId: 'com.lampost.society.guard',
        scheme: 'societyguard',
        // Guard phones sit in a wall mount at the gate, sometimes landscape.
        orientation: 'default',
        color: '#13315C',
    },
}

const v = VARIANTS[VARIANT]
const assets = `./assets/${VARIANT}`

// Android permissions, kept to what each app uses (RELEASE.md, "Permissions").
// expo-image-picker adds CAMERA and RECORD_AUDIO by itself, so they are blocked where unused.
const PERMISSIONS: Record<Variant, { allow: string[], block: string[] }> = {
    resident: { allow: ['POST_NOTIFICATIONS', 'VIBRATE'], block: ['android.permission.CAMERA', 'android.permission.RECORD_AUDIO'] },
    // CAMERA comes from expo-camera's plugin.
    guard: { allow: ['POST_NOTIFICATIONS', 'VIBRATE'], block: ['android.permission.RECORD_AUDIO'] },
}

/** EAS project id, once `eas init` has linked each app (RELEASE.md). Unset: local/offline builds still work. */
const EAS_PROJECT_ID = VARIANT === 'guard' ? process.env.EAS_PROJECT_ID_GUARD : process.env.EAS_PROJECT_ID_RESIDENT

export default ({ config }: ConfigContext): ExpoConfig => ({
    ...config,
    name: v.name,
    slug: v.slug,
    scheme: v.scheme,
    version: '0.1.0',
    orientation: v.orientation,
    icon: `${assets}/icon.png`,
    // EAS Update channels are set per build profile in eas.json; the runtime follows the app version.
    runtimeVersion: { policy: 'appVersion' },
    ...(EAS_PROJECT_ID ? { updates: { url: `https://u.expo.dev/${EAS_PROJECT_ID}` } } : {}),
    userInterfaceStyle: 'automatic',
    ios: {
        bundleIdentifier: v.bundleId,
        supportsTablet: VARIANT === 'guard',
        infoPlist: {
            ...(VARIANT === 'guard' ? { NSCameraUsageDescription: 'The camera takes the visitor\'s photo and scans pass QR codes.' } : {}),
            NSPhotoLibraryUsageDescription: 'Choose a photo to attach.',
            ITSAppUsesNonExemptEncryption: false,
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
            backgroundColor: v.color,
            foregroundImage: `${assets}/adaptive-foreground.png`,
            backgroundImage: `${assets}/adaptive-background.png`,
            monochromeImage: `${assets}/adaptive-monochrome.png`,
        },
        // Native FCM tokens (src/core/push.ts) need the Firebase config: an EAS file env var
        // GOOGLE_SERVICES_JSON (one Firebase project with both packages). RELEASE.md.
        ...(process.env.GOOGLE_SERVICES_JSON ? { googleServicesFile: process.env.GOOGLE_SERVICES_JSON } : {}),
        permissions: PERMISSIONS[VARIANT].allow,
        blockedPermissions: PERMISSIONS[VARIANT].block,
        predictiveBackGestureEnabled: false,
    },
    web: { favicon: `${assets}/favicon.png` },
    plugins: [
        'expo-secure-store',
        [
            'expo-splash-screen',
            {
                image: `${assets}/splash-icon.png`,
                imageWidth: 160,
                resizeMode: 'contain',
                backgroundColor: v.color,
            },
        ],
        [
            'expo-notifications',
            {
                // Loud, distinct sound for visitor approvals (placeholder tone; replace before release).
                sounds: ['./assets/sounds/gate_approval.wav'],
                defaultChannel: 'gate_approvals',
                color: v.color,
                icon: `${assets}/adaptive-monochrome.png`,
            },
        ],
        // Only the Guard app scans QR codes and takes photos with the camera.
        ...(VARIANT === 'guard'
            ? [
                ['expo-camera', { cameraPermission: 'The camera takes the visitor\'s photo and scans pass QR codes.', recordAudioAndroid: false }],
                ['expo-image-picker', { cameraPermission: 'The camera takes visitor and parcel photos.', microphonePermission: false }],
            ] as [string, Record<string, unknown>][]
            : [
                ['expo-image-picker', { cameraPermission: false, microphonePermission: false, photosPermission: 'Choose a photo for a complaint or a daily-help profile.' }],
            ] as [string, Record<string, unknown>][]),
    ],
    extra: {
        appVariant: VARIANT,
        ...(EAS_PROJECT_ID ? { eas: { projectId: EAS_PROJECT_ID } } : {}),
        // Notification channel and category ids shared with the Gate service (contracts/events.md).
        notifications: {
            approvalChannelId: 'gate_approvals',
            approvalSound: 'gate_approval.wav',
            approvalCategoryId: 'VISIT_APPROVAL',
        },
    },
})
