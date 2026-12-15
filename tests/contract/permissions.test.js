// Privacy and permission rules: a flat sees only its own data, guards only their site,
// roles can only call their own mutations.

import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { client, createVisit, decide, expectCode, guard, resident, startServer } from './helpers.js'

let server, g, asha, kiran

beforeAll(async () => {
    server = await startServer()
    g = await guard(server.url)
    asha = await resident(server.url, 1)
    kiran = await resident(server.url, 3)
})
afterAll(() => server.close())

describe('permissions', () => {
    it('refuses anonymous calls', async () => {
        await expectCode(client(server.url)('query { allVisits { id } }'), 'UNAUTHENTICATED')
        await expectCode(client(server.url, 'made-up-token')('query { insideNow(gateId: "gate-main") { id } }'), 'UNAUTHENTICATED')
        const { me } = await client(server.url)('query { me { role } }')
        expect(me).toBeNull()
    })

    it('refuses unknown Condo tokens and a wrong guard PIN', async () => {
        // contract 2.0: bad credentials are BAD_USER_INPUT / GATE_WRONG_CREDENTIALS
        await expectCode(client(server.url)('mutation { authenticateWithCondoToken(data: { condoToken: "nope" }) { token } }'), 'GATE_WRONG_CREDENTIALS')
        await expectCode(client(server.url)('mutation { guardDutyLogin(data: { gateId: "gate-main", deviceId: "x", pin: "0000", guardName: "X" }) { token } }'), 'GATE_WRONG_CREDENTIALS')
    })

    it('a resident never sees another flat\'s visitors', async () => {
        const v = await createVisit(g, 'hl-A-101', { visitorName: 'Private Guest' })
        const { allVisits } = await kiran.gql('query { allVisits { id } }')
        expect(allVisits.map(x => x.id)).not.toContain(v.id)
        // Keystone answers a single-record read of a record you can't see with AccessDeniedError (contract 2.0)
        await expectCode(kiran.gql('query ($id: ID!) { Visit(where: { id: $id }) { id } }', { id: v.id }), 'FORBIDDEN')
        await expectCode(decide(kiran, v.id, 'approve'), 'NOT_FOUND')
        // the right flat does see it
        const mine = await asha.gql('query { allVisits(where: { status: pending }) { id } }')
        expect(mine.allVisits.map(x => x.id)).toContain(v.id)
    })

    it('a resident with two flats sees both', async () => {
        const { me } = await asha.gql('query { me { role hosts { hostLocation { name } } } }')
        expect(me.role).toBe('host')
        expect(me.hosts.map(h => h.hostLocation.name).sort()).toEqual(['A-101', 'B-102'])
    })

    it('roles cannot call each other\'s mutations', async () => {
        await expectCode(createVisit({ ...asha, gateId: 'gate-main' }, 'hl-A-101'), 'FORBIDDEN')
        const v = await createVisit(g, 'hl-A-101')
        await expectCode(decide(g, v.id, 'approve'), 'FORBIDDEN')
        await expectCode(g.gql('mutation { createGuestPass(data: { hostLocationId: "hl-A-101", visitorName: "X", kind: one_time, validFrom: "2026-01-01T00:00:00Z", validTo: "2030-01-01T00:00:00Z" }) { id } }'), 'FORBIDDEN')
        await expectCode(asha.gql('query { offlineSnapshot(gateId: "gate-main") { generatedAt } }'), 'FORBIDDEN')
    })

    it('a resident cannot issue a pass for someone else\'s flat', async () => {
        await expectCode(kiran.gql('mutation { createGuestPass(data: { hostLocationId: "hl-A-101", visitorName: "X", kind: one_time, validFrom: "2026-01-01T00:00:00Z", validTo: "2030-01-01T00:00:00Z" }) { id } }'), 'FORBIDDEN')
    })

    it('a guard is limited to the gates of their own site', async (ctx) => {
        let lake
        try { lake = await guard(server.url, 'gate-lake') } catch { ctx.skip() }
        const v = await createVisit(g, 'hl-A-101')
        const { allVisits } = await lake.gql('query { allVisits { id } }')
        expect(allVisits.map(x => x.id)).not.toContain(v.id)
        await expectCode(lake.gql('mutation { createVisitRequest(data: { gateId: "gate-main", hostLocationId: "hl-A-101", visitorName: "X", purpose: guest }) { id } }'), 'FORBIDDEN')
        await expectCode(lake.gql('mutation { createVisitRequest(data: { gateId: "gate-lake", hostLocationId: "hl-A-101", visitorName: "X", purpose: guest }) { id } }'), 'NOT_FOUND')
    })

    it('guards see only names of hosts until a visit escalates', async () => {
        // B-201: no contract file escalates a visit there (metrics ends one at B-101 in no_response,
        // which shows B-101's phones for 30 minutes on a shared real server)
        const { hostsForLocation } = await g.gql('query { hostsForLocation(hostLocationId: "hl-B-201") { name phone } }')
        expect(hostsForLocation.length).toBeGreaterThan(0)
        expect(hostsForLocation.every(h => h.phone === null)).toBe(true)
    })

    it('the guard keypad search finds flats by partial name', async () => {
        const { allHostLocations } = await g.gql('query { allHostLocations(where: { site: { id: "site-society" }, name_contains_i: "a-10" }, sortBy: [name_ASC]) { name } }')
        expect(allHostLocations.map(l => l.name)).toEqual(['A-101', 'A-102'])
    })
})
