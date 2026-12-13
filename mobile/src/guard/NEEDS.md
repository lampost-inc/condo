# Guard app: native modules used

All are installed by the shell (W4): `expo-camera` (QR scanning), `expo-image-picker`
(visitor and parcel photos), `expo-file-system` (offline queue and encrypted snapshot
files), `expo-secure-store` (snapshot key, gate assignment, device ID).
`app.config.ts` must carry the camera permission text (`expo-camera` config plugin,
`NSCameraUsageDescription`) — check with W4 that it is there.
