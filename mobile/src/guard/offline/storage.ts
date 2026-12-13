// Storage backends for the guard's offline data.
//
// Metro resolves every require() at bundle time, so this file only imports modules
// that are installed. Durable storage for the queue and snapshot needs expo-file-system
// or AsyncStorage (see NEEDS.md); once the shell installs one, it passes an adapter to
// configureGuardStorage(). Until then the queue lives in memory for the app's lifetime.

import * as SecureStore from 'expo-secure-store'

import type { SecretStore } from './snapshotStore'
import type { KeyValueStorage } from './syncQueue'

export function memoryStorage (): KeyValueStorage {
    const data = new Map<string, string>()
    return {
        getItem: async (k) => data.get(k) ?? null,
        setItem: async (k, v) => { data.set(k, v) },
    }
}

let configured: KeyValueStorage | null = null

/** Called by the shell with a durable key-value adapter (file system or AsyncStorage). */
export function configureGuardStorage (storage: KeyValueStorage): void {
    configured = storage
}

export function guardStorage (): { storage: KeyValueStorage, durable: boolean } {
    if (configured) return { storage: configured, durable: true }
    return { storage: memoryStorage(), durable: false }
}

/** The platform keystore (Keychain / Keystore) through expo-secure-store. */
export function secretStore (): SecretStore | null {
    if (typeof SecureStore.getItemAsync !== 'function') return null
    return {
        getItem: (k) => SecureStore.getItemAsync(k),
        setItem: (k, v) => SecureStore.setItemAsync(k, v),
    }
}
