// This phone's gate assignment, kept in the keystore so it survives restarts.
// Set once by whoever installs the phone at the gate; guards then only sign in.

import * as SecureStore from 'expo-secure-store'

import { newClientRequestId } from './offline/syncQueue'

const GATE_KEY = 'guard.gateId'
const DEVICE_KEY = 'guard.deviceId'
const LABEL_KEY = 'guard.deviceLabel'

export interface DeviceConfig { gateId: string | null, deviceId: string, label: string | null }

async function get (k: string): Promise<string | null> {
    try { return await SecureStore.getItemAsync(k) } catch { return null }
}

async function set (k: string, v: string | null): Promise<void> {
    try {
        if (v === null) await SecureStore.deleteItemAsync(k)
        else await SecureStore.setItemAsync(k, v)
    } catch {
        // keystore unavailable (web/emulator): keep working for this session
    }
}

export async function loadDeviceConfig (): Promise<DeviceConfig> {
    let deviceId = await get(DEVICE_KEY)
    if (!deviceId) {
        deviceId = `guard-${newClientRequestId()}`
        await set(DEVICE_KEY, deviceId)
    }
    return { gateId: await get(GATE_KEY), deviceId, label: await get(LABEL_KEY) }
}

export async function saveGate (gateId: string | null, label: string | null): Promise<void> {
    await set(GATE_KEY, gateId)
    await set(LABEL_KEY, label)
}
