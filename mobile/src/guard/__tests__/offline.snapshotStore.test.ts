import { decryptText, encryptText, SnapshotStore } from '../offline/snapshotStore'

import type { OfflineSnapshot } from '../types'

const mem = () => {
    const data = new Map<string, string>()
    return { data, getItem: async (k: string) => data.get(k) ?? null, setItem: async (k: string, v: string) => { data.set(k, v) } }
}

const snap: OfflineSnapshot = {
    gate: { id: 'g1', name: 'Main gate', site: { id: 's1', timezone: 'Asia/Kolkata' } },
    generatedAt: '2026-12-14T00:00:00Z',
    validUntil: '2026-12-14T12:00:00Z',
    passes: [{ passId: 'p', codeHash: 'a', qrHash: 'b', visitorName: 'Asha Patel', hostLocationId: 'hl', validFrom: 'x', validTo: 'y' }],
    regularVisitors: [],
    hostLocations: [{ id: 'hl', name: 'A-101 ಕ' }],
}

describe('snapshot encryption', () => {
    const key = 'a'.repeat(64)

    it('round-trips text, including non-Latin names', () => {
        const sealed = encryptText('Kamla ಕಮಲಾ', key)
        expect(sealed).not.toContain('Kamla')
        expect(decryptText(sealed, key)).toBe('Kamla ಕಮಲಾ')
    })

    it('refuses tampered or wrong-key data', () => {
        const sealed = JSON.parse(encryptText('hello world', key))
        const flipped = JSON.stringify({ ...sealed, c: (sealed.c[0] === '0' ? '1' : '0') + sealed.c.slice(1) })
        expect(decryptText(flipped, key)).toBeNull()
        expect(decryptText(JSON.stringify(sealed), 'b'.repeat(64))).toBeNull()
    })

    it('stores the snapshot encrypted with a key kept in the secret store', async () => {
        const storage = mem()
        const secrets = mem()
        const store = new SnapshotStore(storage, secrets)
        await store.save(snap)
        expect([...storage.data.values()].join('')).not.toContain('Asha')
        expect([...secrets.data.keys()]).toEqual(['guard.snapshotKey.v1'])
        // a fresh instance (app restart) reads it back with the same key
        expect(await new SnapshotStore(storage, secrets).load()).toEqual(snap)
    })

    it('falls back to plain storage when no secret store exists', async () => {
        const storage = mem()
        const store = new SnapshotStore(storage, null)
        expect(store.encrypted).toBe(false)
        await store.save(snap)
        expect(await store.load()).toEqual(snap)
    })
})
