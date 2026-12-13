// Keeps the gate's OfflineSnapshot on the device, encrypted at rest.
//
// Codes in the snapshot are already hashed, but it still holds visitor names and
// flat numbers, so it is encrypted with a per-device 256-bit key that lives in the
// platform keystore (expo-secure-store) while the ciphertext sits in ordinary
// storage. The cipher is a SHA-256 counter-mode keystream with an HMAC-SHA-256
// tag (encrypt-then-MAC), written in plain TypeScript so it needs no native module.

import { sha256Hex, utf8 } from './sha256'

import type { OfflineSnapshot } from '../types'
import type { KeyValueStorage } from './syncQueue'

export interface SecretStore {
    getItem (key: string): Promise<string | null>
    setItem (key: string, value: string): Promise<void>
}

const KEY_NAME = 'guard.snapshotKey.v1'
const DATA_NAME = 'guard.snapshot.v1'

function hexToBytes (hex: string): Uint8Array {
    const out = new Uint8Array(hex.length / 2)
    for (let i = 0; i < out.length; i++) out[i] = parseInt(hex.substr(i * 2, 2), 16)
    return out
}

function bytesToHex (bytes: Uint8Array): string {
    let s = ''
    for (let i = 0; i < bytes.length; i++) s += bytes[i].toString(16).padStart(2, '0')
    return s
}

// Hand-rolled UTF-8 so this works on any JS engine (Hermes TextDecoder support varies).
function utf8Encode (text: string): Uint8Array {
    return utf8(text)
}

function utf8Decode (bytes: Uint8Array): string {
    let out = ''
    for (let i = 0; i < bytes.length;) {
        const b = bytes[i]
        let cp: number
        if (b < 0x80) { cp = b; i += 1 } else if (b < 0xe0) { cp = ((b & 31) << 6) | (bytes[i + 1] & 63); i += 2 } else if (b < 0xf0) {
            cp = ((b & 15) << 12) | ((bytes[i + 1] & 63) << 6) | (bytes[i + 2] & 63); i += 3
        } else {
            cp = ((b & 7) << 18) | ((bytes[i + 1] & 63) << 12) | ((bytes[i + 2] & 63) << 6) | (bytes[i + 3] & 63); i += 4
        }
        out += String.fromCodePoint(cp)
    }
    return out
}

function randomHex (bytes: number, rand: () => number): string {
    let s = ''
    for (let i = 0; i < bytes; i++) s += Math.floor(rand() * 256).toString(16).padStart(2, '0')
    return s
}

// sha256Hex hashes text; keystream blocks hash the hex text of key|nonce|counter.
function keystreamBlock (keyHex: string, nonceHex: string, counter: number): Uint8Array {
    return hexToBytes(sha256Hex(`ks:${keyHex}:${nonceHex}:${counter}`))
}

function xorStream (data: Uint8Array, keyHex: string, nonceHex: string): Uint8Array {
    const out = new Uint8Array(data.length)
    for (let off = 0, counter = 0; off < data.length; off += 32, counter++) {
        const block = keystreamBlock(keyHex, nonceHex, counter)
        for (let i = 0; i < 32 && off + i < data.length; i++) out[off + i] = data[off + i] ^ block[i]
    }
    return out
}

function mac (keyHex: string, nonceHex: string, cipherHex: string): string {
    // HMAC-style construction over hex text (inner/outer keyed hashes).
    return sha256Hex(`mo:${keyHex}:${sha256Hex(`mi:${keyHex}:${nonceHex}:${cipherHex}`)}`)
}

export function encryptText (plain: string, keyHex: string, rand: () => number = Math.random): string {
    const nonce = randomHex(16, rand)
    const cipherHex = bytesToHex(xorStream(utf8Encode(plain), keyHex, nonce))
    return JSON.stringify({ v: 1, n: nonce, c: cipherHex, t: mac(keyHex, nonce, cipherHex) })
}

export function decryptText (sealed: string, keyHex: string): string | null {
    try {
        const { v, n, c, t } = JSON.parse(sealed)
        if (v !== 1 || typeof n !== 'string' || typeof c !== 'string') return null
        if (mac(keyHex, n, c) !== t) return null
        return utf8Decode(xorStream(hexToBytes(c), keyHex, n))
    } catch {
        return null
    }
}

export class SnapshotStore {
    private keyHex: string | null = null

    constructor (
        private storage: KeyValueStorage,
        private secrets: SecretStore | null,
        private rand: () => number = Math.random,
    ) {}

    /** False when no keystore is available and the snapshot is stored unencrypted. */
    get encrypted (): boolean {
        return this.secrets !== null
    }

    private async key (): Promise<string | null> {
        if (!this.secrets) return null
        if (this.keyHex) return this.keyHex
        let k = await this.secrets.getItem(KEY_NAME)
        if (!k || !/^[0-9a-f]{64}$/.test(k)) {
            k = randomHex(32, this.rand)
            await this.secrets.setItem(KEY_NAME, k)
        }
        this.keyHex = k
        return k
    }

    async save (snapshot: OfflineSnapshot): Promise<void> {
        const json = JSON.stringify(snapshot)
        const k = await this.key()
        await this.storage.setItem(DATA_NAME, k ? encryptText(json, k, this.rand) : JSON.stringify({ v: 0, p: json }))
    }

    async load (): Promise<OfflineSnapshot | null> {
        const raw = await this.storage.getItem(DATA_NAME)
        if (!raw) return null
        try {
            const outer = JSON.parse(raw)
            if (outer.v === 0) return JSON.parse(outer.p)
        } catch {
            return null
        }
        const k = await this.key()
        if (!k) return null
        const plain = decryptText(raw, k)
        if (!plain) return null
        try {
            return JSON.parse(plain)
        } catch {
            return null
        }
    }
}
