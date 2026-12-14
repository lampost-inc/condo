// Contract 2.1: data retention. Closed records older than the site's visitorDataRetentionDays
// (90 in the society seed) lose the visitor's phone, photo and name; counts stay for metrics;
// open records, registrations and hosts are kept.
//
// Needs the mock's housekeeping control, which runs the daily task "as if" N days had passed.
// The real service proves the same in its own task test.

import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { admin, control, createVisit, decide, guard, hasControls, resident, startServer } from './helpers.js'

let server, g, kiran, boss, controls

// a period around now that pilotMetrics accepts (at most 366 days)
const span = () => ({ a: new Date(Date.now() - 300 * 86400000).toISOString(), b: new Date(Date.now() + 60 * 86400000).toISOString() })

beforeAll(async () => {
    server = await startServer()
    controls = await hasControls(server.url)
    g = await guard(server.url)
    kiran = await resident(server.url, 3)
    boss = await admin(server.url)
})
afterAll(() => server.close())

describe('visitor data retention', () => {
    it('keeps everything inside the window and purges visitor details after it', async () => {
        if (!controls) return
        // a closed visit with an entry that has ended
        const v = await createVisit(g, 'hl-A-102', { visitorName: 'Retention Guest', visitorPhone: '+919811100001' })
        await decide(kiran, v.id, 'approve')
        const { insideNow } = await g.gql('query { insideNow(gateId: "gate-main") { id sourceId } }')
        const entry = insideNow.find(e => e.sourceId === v.id)
        await g.gql('mutation ($e: ID!) { markExit(data: { entryLogId: $e, gateId: "gate-main" }) { id } }', { e: entry.id })
        // a pass that has run out
        const { createGuestPass } = await kiran.gql(`mutation ($d: CreateGuestPassInput!) { createGuestPass(data: $d) { id } }`, {
            d: { hostLocationId: 'hl-A-102', visitorName: 'Retention Pass', visitorPhone: '+919811100002', kind: 'one_time', validFrom: new Date().toISOString(), validTo: new Date(Date.now() + 3600000).toISOString() },
        })
        // a visit still pending
        const open = await createVisit(g, 'hl-A-102', { visitorName: 'Still Waiting', visitorPhone: '+919811100003' })

        const read = async () => {
            const { allVisits } = await kiran.gql('query { allVisits { id visitorName visitorPhone } }')
            const { allEntryLogs } = await g.gql('query { allEntryLogs { id personName } }')
            const { allPasses } = await kiran.gql('query { allPasses { id visitorPhone visitorName } }')
            return {
                visit: allVisits.find(x => x.id === v.id),
                open: allVisits.find(x => x.id === open.id),
                entry: allEntryLogs.find(x => x.id === entry.id),
                pass: allPasses.find(x => x.id === createGuestPass.id),
            }
        }

        await control(server.url, 'housekeeping?aheadDays=30')
        let now = await read()
        expect(now.visit.visitorPhone).toBe('+919811100001')
        expect(now.entry.personName).toBe('Retention Guest')
        expect(now.pass.visitorPhone).toBe('+919811100002')

        const before = (await boss.gql('query ($s: ID!, $a: String!, $b: String!) { pilotMetrics(siteId: $s, from: $a, to: $b) { visitsTotal } }', { s: boss.me.site.id, ...span() })).pilotMetrics.visitsTotal
        await control(server.url, 'housekeeping?aheadDays=91')
        now = await read()
        expect(now.visit.visitorPhone).toBeNull()
        expect(now.entry.personName).toBe('Visitor')
        expect(now.pass.visitorPhone).toBeNull()
        // open records keep their details; counts for metrics stay
        expect(now.open.visitorPhone).toBe('+919811100003')
        const after = (await boss.gql('query ($s: ID!, $a: String!, $b: String!) { pilotMetrics(siteId: $s, from: $a, to: $b) { visitsTotal } }', { s: boss.me.site.id, ...span() })).pilotMetrics.visitsTotal
        expect(after).toBe(before)
        // registrations are not purged
        const { allRegularVisitors } = await kiran.gql('query { allRegularVisitors { name phone } }')
        expect(allRegularVisitors.find(r => r.name === 'Sunita Ben').phone).toBe('+919825111001')
    })
})
