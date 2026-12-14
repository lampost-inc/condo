// Live channel: the guard sees a resident's decision within 3 seconds (gate G3),
// and events never leak to other flats.

import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { createVisit, decide, guard, resident, sleep, socket, startServer } from './helpers.js'

let server, g, asha, kiran, guardWs, ashaWs, kiranWs

beforeAll(async () => {
    server = await startServer()
    g = await guard(server.url)
    asha = await resident(server.url, 1)
    kiran = await resident(server.url, 3)
    guardWs = await socket(server.url, g.token)
    ashaWs = await socket(server.url, asha.token)
    kiranWs = await socket(server.url, kiran.token)
})
afterAll(async () => {
    for (const s of [guardWs, ashaWs, kiranWs]) s?.close()
    await server.close()
})

describe('live events', () => {
    it('resident gets visit.created; guard gets visit.updated within 3 s of the decision', async () => {
        const v = await createVisit(g, 'hl-A-101', { visitorName: 'Live Guest' })
        const forV = (e) => e.data?.id === v.id || e.data?.sourceId === v.id
        const created = await ashaWs.next('visit.created', 3000, forV)
        expect(created.data).toMatchObject({ id: v.id, status: 'pending', visitorName: 'Live Guest', hostLocation: { id: 'hl-A-101', name: 'A-101' } })

        const started = Date.now()
        await decide(asha, v.id, 'approve')
        const updated = await guardWs.next('visit.updated', 3000, forV)
        expect(Date.now() - started).toBeLessThan(3000)
        expect(updated.data).toMatchObject({ id: v.id, status: 'approved', decidedBy: { name: 'Asha Mehta' } })
        expect(typeof updated.at).toBe('string')
        const entry = await guardWs.next('entry.created', 3000, forV)
        expect(entry.data).toMatchObject({ kind: 'visit', sourceId: v.id })
    })

    it('another flat receives nothing about it', async () => {
        await sleep(300)
        const leaked = kiranWs.events.filter(e => JSON.stringify(e).includes('Live Guest'))
        expect(leaked).toEqual([])
    })

    it('parcel events carry the OTP to the resident but not to the guard', async () => {
        await g.gql('mutation { logDelivery(data: { gateId: "gate-main", hostLocationId: "hl-A-101", courier: "Zomato" }) { id } }')
        const forGuard = await guardWs.next('delivery.updated', 3000, e => e.data?.courier === 'Zomato')
        const forResident = await ashaWs.next('delivery.updated', 3000, e => e.data?.courier === 'Zomato')
        expect(forGuard.data.collectionOtp ?? null).toBeNull() // absent or null for guards
        expect(forResident.data.collectionOtp).toMatch(/^\d{6}$/)
    })

    it('rejects a socket with a bad token', async () => {
        await expect(socket(server.url, 'bad-token')).rejects.toThrow()
    })
})
