// P0: delivery and parcel handling — leave at gate, log with photo, collect with OTP.

import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { createVisit, decide, expectCode, guard, resident, startServer } from './helpers.js'

let server, g, asha, kiran

// guards must not select collectionOtp (contract 2.0, "Field access"); hosts may
const G = 'id status courier collectedAt visit { id } hostLocation { name }'
const D = `${G} collectionOtp`

beforeAll(async () => {
    server = await startServer()
    g = await guard(server.url)
    asha = await resident(server.url, 1)
    kiran = await resident(server.url, 3)
})
afterAll(() => server.close())

describe('parcels', () => {
    it('leave at gate → guard logs it → resident collects with the OTP', async () => {
        const v = await createVisit(g, 'hl-A-101', { visitorName: 'Amazon courier', purpose: 'delivery' })
        await decide(asha, v.id, 'leave_at_gate')

        const { logDelivery } = await g.gql(`mutation ($v: ID!) { logDelivery(data: { gateId: "gate-main", hostLocationId: "hl-A-101", courier: "Amazon", visitId: $v }) { ${G} } }`, { v: v.id })
        expect(logDelivery).toMatchObject({ status: 'at_gate', courier: 'Amazon', visit: { id: v.id }, hostLocation: { name: 'A-101' } })
        // guards never see the code: selecting it is refused
        await expectCode(g.gql('query ($id: ID!) { allDeliveries(where: { id: $id }) { collectionOtp } }', { id: logDelivery.id }), 'FORBIDDEN')

        const { allDeliveries } = await asha.gql(`query { allDeliveries(where: { status: at_gate }) { ${D} } }`)
        const mine = allDeliveries.find(d => d.id === logDelivery.id)
        expect(mine.collectionOtp).toMatch(/^\d{6}$/)

        const wrong = mine.collectionOtp === '000000' ? '111111' : '000000'
        await expectCode(g.gql('mutation ($id: ID!, $o: String!) { collectDelivery(data: { deliveryId: $id, otp: $o }) { id } }', { id: mine.id, o: wrong }), 'DELIVERY_WRONG_OTP')

        // the guard types the code the resident shows
        const { collectDelivery } = await g.gql(`mutation ($id: ID!, $o: String!) { collectDelivery(data: { deliveryId: $id, otp: $o }) { ${G} } }`, { id: mine.id, o: mine.collectionOtp })
        expect(collectDelivery.status).toBe('collected')
        expect(collectDelivery.collectedAt).toBeTruthy()

        await expectCode(asha.gql('mutation ($id: ID!, $o: String!) { collectDelivery(data: { deliveryId: $id, otp: $o }) { id } }', { id: mine.id, o: mine.collectionOtp }), 'GATE_ALREADY_CLOSED')
    })

    it('a parcel can be logged without a visit (courier dropped it off)', async () => {
        const { logDelivery } = await g.gql(`mutation { logDelivery(data: { gateId: "gate-main", hostLocationId: "hl-A-102", courier: "Blue Dart", note: "Big box" }) { ${G} } }`)
        expect(logDelivery.status).toBe('at_gate')
        const { allDeliveries } = await kiran.gql('query { allDeliveries { id } }')
        expect(allDeliveries.map(d => d.id)).toContain(logDelivery.id)
    })

    it('refuses linking a visit that was not left at the gate', async () => {
        const v = await createVisit(g, 'hl-A-101', { purpose: 'delivery' })
        await expectCode(g.gql('mutation ($v: ID!) { logDelivery(data: { gateId: "gate-main", hostLocationId: "hl-A-101", visitId: $v }) { id } }', { v: v.id }), 'BAD_USER_INPUT')
    })

    it('another flat cannot see or collect the parcel', async () => {
        const { logDelivery } = await g.gql(`mutation { logDelivery(data: { gateId: "gate-main", hostLocationId: "hl-A-101", courier: "Flipkart" }) { id } }`)
        const { allDeliveries } = await kiran.gql('query { allDeliveries { id } }')
        expect(allDeliveries.map(d => d.id)).not.toContain(logDelivery.id)
        await expectCode(kiran.gql('mutation ($id: ID!) { collectDelivery(data: { deliveryId: $id, otp: "123456" }) { id } }', { id: logDelivery.id }), 'NOT_FOUND')
    })
})
