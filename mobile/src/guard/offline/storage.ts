// Storage backends for the guard's offline data: the sync queue and the encrypted
// snapshot live in files in the app's document directory (expo-file-system); the
// snapshot's key lives in the keystore (expo-secure-store).

import { File, Paths } from 'expo-file-system'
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

/** One JSON file per key under the app's documents directory. */
export function fileStorage (): KeyValueStorage {
    const file = (k: string) => new File(Paths.document, `${k.replace(/[^a-z0-9._-]/gi, '_')}.json`)
    return {
        getItem: async (k) => {
            const f = file(k)
            return f.exists ? f.text() : null
        },
        setItem: async (k, v) => {
            const f = file(k)
            if (!f.exists) f.create()
            await f.write(v)
        },
    }
}

/** Files when the platform has them (phones), memory otherwise (web, tests). */
export function guardStorage (): { storage: KeyValueStorage, durable: boolean } {
    try {
        const probe = new File(Paths.document, 'guard.probe.json')
        void probe.exists
        return { storage: fileStorage(), durable: true }
    } catch {
        return { storage: memoryStorage(), durable: false }
    }
}

/** The platform keystore (Keychain / Keystore) through expo-secure-store. */
export function secretStore (): SecretStore | null {
    if (typeof SecureStore.getItemAsync !== 'function') return null
    return {
        getItem: (k) => SecureStore.getItemAsync(k),
        setItem: (k, v) => SecureStore.setItemAsync(k, v),
    }
}
