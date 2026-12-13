# Guard app: dependencies requested from W4 (shell owner)

Install with `npx expo install <name>` so versions match the Expo SDK.

| Package | Why | Used in | Fallback until added |
| --- | --- | --- | --- |
| `expo-camera` | QR scanning for passes and daily-help codes (`CameraView` with `barcodeScannerSettings: { barcodeTypes: ['qr'] }`), and the visitor/parcel photo | `screens/ScanScreen.tsx`, `components/PhotoField.tsx` | Typed 6-digit code only; photos via `expo-image-picker` (camera) which is already installed |
| `expo-file-system` (or `@react-native-async-storage/async-storage`) | Durable storage for the offline sync queue and the encrypted offline snapshot (too large for SecureStore) | `offline/storage.ts` | In-memory storage: works offline while the app stays open, lost on restart |

`expo-secure-store` (installed) holds the snapshot encryption key.
`app.config.ts` also needs the camera permission text for iOS (`NSCameraUsageDescription`) when `expo-camera` is added, via its config plugin.
