// Connection to Condo's own GraphQL API (packages/condo-client, used from source).
//
// Condo is the back office: it owns phone sign-in, complaints (tickets), notices (news)
// and its own push registration. The Gate service only needs the Condo token once, to
// exchange it for a Gate session (authenticateWithCondoToken). This module keeps:
//   - the Condo session token, in the keychain/keystore, one key per app variant;
//   - a stable device id (Condo's "sender" fingerprint) and a secret deviceKey for
//     syncRemoteClient, both generated once per install;
//   - the captcha seam: Condo checks hCaptcha on the phone flow unless the server runs
//     with DISABLE_CAPTCHA=true.

import { createCondoClient } from '@society/condo-client'
import * as SecureStore from 'expo-secure-store'

import { APP_VARIANT, CONDO_URL } from './config'

import type { CondoClient, FetchLike } from '@society/condo-client'

const TOKEN_KEY = `society.condo.token.${APP_VARIANT}`
const DEVICE_ID_KEY = 'society.condo.deviceId'
const DEVICE_KEY_KEY = 'society.condo.deviceKey'

/** Minimal storage interface so tests can run without the native keychain. */
export interface SecretStore {
    getItemAsync (key: string): Promise<string | null>
    setItemAsync (key: string, value: string): Promise<void>
    deleteItemAsync (key: string): Promise<void>
}

let store: SecretStore = SecureStore
let fetchImpl: FetchLike | undefined
let tokenCache: string | null | undefined

/** Tests: swap in an in-memory store and a fake fetch. */
export function configureCondoLink (opts: { store?: SecretStore, fetch?: FetchLike, url?: string }): void {
    if (opts.store) store = opts.store
    if (opts.fetch) fetchImpl = opts.fetch
    if (opts.url !== undefined) urlOverride = opts.url
    tokenCache = undefined
    client = null
}

let urlOverride: string | null = null
export function condoUrl (): string { return urlOverride ?? CONDO_URL }

/** The fetch used for Condo and its address service (a test fake when configured). */
export function condoFetch (): FetchLike { return fetchImpl ?? ((input, init) => fetch(input, init)) }

// ---------------------------------------------------------------- captcha seam

/** Returns a captcha token for Condo's phone flow. */
export type CaptchaProvider = (action: 'start' | 'complete' | 'resend') => Promise<string>

/**
 * Default: no captcha. Works only when Condo runs with DISABLE_CAPTCHA=true (or its
 * CAPTCHA_CHECK_ENABLED feature flag is off); Condo ignores the value then.
 *
 * TODO(production): plug in hCaptcha here (e.g. @hcaptcha/react-native-hcaptcha shown
 * in a modal from the login screen) and call setCaptchaProvider() with a function that
 * resolves the token the widget returns. Condo validates it server-side.
 */
let captchaProvider: CaptchaProvider = async () => 'captcha-disabled'

export function setCaptchaProvider (p: CaptchaProvider): void { captchaProvider = p }
export function getCaptchaToken (action: 'start' | 'complete' | 'resend'): Promise<string> { return captchaProvider(action) }

// ---------------------------------------------------------------- ids and token

function randomId (len: number): string {
    const alphabet = 'abcdefghijklmnopqrstuvwxyz0123456789'
    const bytes = new Uint8Array(len)
    const c = (globalThis as { crypto?: { getRandomValues?: (a: Uint8Array) => Uint8Array } }).crypto
    if (c?.getRandomValues) c.getRandomValues(bytes)
    else for (let i = 0; i < len; i++) bytes[i] = Math.floor(Math.random() * 256)
    let out = ''
    for (const b of bytes) out += alphabet[b % alphabet.length]
    return out
}

async function readOrCreate (key: string, len: number): Promise<string> {
    const existing = await store.getItemAsync(key)
    if (existing) return existing
    const value = randomId(len)
    await store.setItemAsync(key, value)
    return value
}

/** Stable per install; also Condo's sender fingerprint (5–42 safe chars). */
export function getDeviceId (): Promise<string> { return readOrCreate(DEVICE_ID_KEY, 24) }

/** Secret random key Condo requires for syncRemoteClient. Never leaves the device except to Condo. */
export function getDeviceKey (): Promise<string> { return readOrCreate(DEVICE_KEY_KEY, 40) }

export async function getCondoToken (): Promise<string | null> {
    if (tokenCache !== undefined) return tokenCache
    tokenCache = await store.getItemAsync(TOKEN_KEY)
    return tokenCache
}

export async function setCondoToken (token: string | null): Promise<void> {
    tokenCache = token
    if (token) await store.setItemAsync(TOKEN_KEY, token)
    else await store.deleteItemAsync(TOKEN_KEY)
}

// ---------------------------------------------------------------- client

let client: CondoClient | null = null

/** The Condo client, or null when no Condo URL is configured (demo / mock mode). */
export async function getCondoClient (): Promise<CondoClient | null> {
    const url = condoUrl()
    if (!url) return null
    if (client) return client
    client = createCondoClient({
        url,
        fingerprint: await getDeviceId(),
        getToken: () => getCondoToken(),
        ...(fetchImpl ? { fetch: fetchImpl } : {}),
    })
    return client
}

/** Condo app id used for syncRemoteClient (Condo routes pushes by it). */
export const CONDO_APP_ID = APP_VARIANT === 'guard' ? 'com.lampost.society.guard' : 'com.lampost.society.resident'

/**
 * Register this phone with Condo's own push (news, ticket updates). No-op without a Condo
 * URL or a signed-in Condo session. Safe to repeat: Condo upserts by deviceId.
 */
export async function syncCondoDevice (pushToken: string | undefined, platform: 'ios' | 'android'): Promise<boolean> {
    const c = await getCondoClient()
    if (!c || !(await getCondoToken())) return false
    await c.syncDevice({
        appId: CONDO_APP_ID,
        deviceId: await getDeviceId(),
        deviceKey: await getDeviceKey(),
        platform,
        ...(pushToken ? { pushToken } : {}),
    })
    return true
}
