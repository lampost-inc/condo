// P0: guard app with live approve/deny — visitor requests, decisions, escalation, cancel.

import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { control, createVisit, decide, expectCode, guard, hasControls, resident, startServer } from './helpers.js'

let server, g, asha, rohan, controls

beforeAll(async () => {
    server = await startServer()
    g = await guard(server.url)
    asha = await resident(server.url, 1)
    rohan = await resident(server.url, 2)
    controls = await hasControls(server.url)
})
afterAll(() => server.close())

describe('visitor approval', () => {
    it('guard creates a pending request at escalation level 1', async () => {
        const v = await createVisit(g, 'hl-A-101')
        expect(v.status).toBe('pending')
        expect(v.escalationLevel).toBe(1)
        expect(v.hostLocation.name).toBe('A-101')
    })

    it('approve lets the visitor in and puts them on the inside list', async () => {
        const v = await createVisit(g, 'hl-A-101', { visitorName: 'Approved Guest' })
        const d = await decide(asha, v.id, 'approve')
        expect(d.status).toBe('approved')
        expect(d.decidedBy.name).toBe('Asha Mehta')
        const { insideNow } = await g.gql('query ($g: ID!) { insideNow(gateId: $g) { kind sourceId personName outAt } }', { g: 'gate-main' })
        expect(insideNow).toContainEqual(expect.objectContaining({ kind: 'visit', sourceId: v.id, personName: 'Approved Guest', outAt: null }))
    })

    it('deny and leave at gate are final decisions; nobody is let in', async () => {
        const a = await createVisit(g, 'hl-A-101', { visitorName: 'Denied Person' })
        expect((await decide(asha, a.id, 'deny')).status).toBe('denied')
        const b = await createVisit(g, 'hl-A-101', { visitorName: 'Courier', purpose: 'delivery' })
        expect((await decide(rohan, b.id, 'leave_at_gate')).status).toBe('leave_at_gate')
        const { insideNow } = await g.gql('query { insideNow(gateId: "gate-main") { sourceId } }')
        expect(insideNow.map(e => e.sourceId)).not.toContain(a.id)
        expect(insideNow.map(e => e.sourceId)).not.toContain(b.id)
    })

    it('a decided visit cannot be decided again', async () => {
        const v = await createVisit(g, 'hl-A-101')
        await decide(asha, v.id, 'approve')
        await expectCode(decide(rohan, v.id, 'deny'), 'VISIT_NOT_PENDING')
    })

    it('guard can cancel a pending request, and only a pending one', async () => {
        const v = await createVisit(g, 'hl-A-101')
        const { cancelVisitRequest } = await g.gql('mutation ($id: ID!) { cancelVisitRequest(data: { visitId: $id }) { status } }', { id: v.id })
        expect(cancelVisitRequest.status).toBe('cancelled')
        await expectCode(decide(asha, v.id, 'approve'), 'VISIT_NOT_PENDING')
        await expectCode(g.gql('mutation ($id: ID!) { cancelVisitRequest(data: { visitId: $id }) { status } }', { id: v.id }), 'VISIT_NOT_PENDING')
    })

    it('replaying the same clientRequestId returns the same visit (offline queue)', async () => {
        const a = await createVisit(g, 'hl-A-102', { clientRequestId: 'offline-req-1' })
        const b = await createVisit(g, 'hl-A-102', { clientRequestId: 'offline-req-1' })
        expect(b.id).toBe(a.id)
    })

    it('escalates to the next household member, then ends as no_response', async (ctx) => {
        if (!controls) ctx.skip()
        const v = await createVisit(g, 'hl-A-101')
        // before escalation the guard does not get phone numbers
        const before = await g.gql('query { hostsForLocation(hostLocationId: "hl-A-101") { name phone escalationOrder } }')
        expect(before.hostsForLocation.every(h => h.phone === null)).toBe(true)

        let step = await control(server.url, `escalate/${v.id}`)
        expect(step).toMatchObject({ status: 'pending', escalationLevel: 2 })
        const after = await g.gql('query { hostsForLocation(hostLocationId: "hl-A-101") { name phone } }')
        expect(after.hostsForLocation.some(h => h.phone)).toBe(true)

        step = await control(server.url, `escalate/${v.id}`)
        expect(step.status).toBe('no_response')
        const { Visit } = await g.gql('query ($id: ID!) { Visit(where: { id: $id }) { status } }', { id: v.id })
        expect(Visit.status).toBe('no_response')
        await expectCode(decide(asha, v.id, 'approve'), 'VISIT_NOT_PENDING')
    })

    it('the second household member can answer after escalation', async (ctx) => {
        if (!controls) ctx.skip()
        const v = await createVisit(g, 'hl-A-101')
        await control(server.url, `escalate/${v.id}`)
        const d = await decide(rohan, v.id, 'approve')
        expect(d).toMatchObject({ status: 'approved', decidedBy: { name: 'Rohan Mehta' } })
    })

    it('marks exit and removes the person from the inside list', async () => {
        const v = await createVisit(g, 'hl-A-102', { visitorName: 'Exit Tester' })
        const kiran = await resident(server.url, 3)
        await decide(kiran, v.id, 'approve')
        const { insideNow } = await g.gql('query { insideNow(gateId: "gate-main") { id sourceId } }')
        const row = insideNow.find(e => e.sourceId === v.id)
        const { markExit } = await g.gql('mutation ($e: ID!) { markExit(data: { entryLogId: $e, gateId: "gate-back" }) { outAt exitGate { id } } }', { e: row.id })
        expect(markExit.outAt).toBeTruthy()
        expect(markExit.exitGate.id).toBe('gate-back')
        const again = await g.gql('query { insideNow(gateId: "gate-main") { sourceId } }')
        expect(again.insideNow.map(e => e.sourceId)).not.toContain(v.id)
    })

    it('replays markExit with the same clientRequestId without failing (contract 1.1)', async () => {
        const v = await createVisit(g, 'hl-A-102', { visitorName: 'Replay Tester' })
        const kiran = await resident(server.url, 3)
        await decide(kiran, v.id, 'approve')
        const { insideNow } = await g.gql('query { insideNow(gateId: "gate-main") { id sourceId } }')
        const row = insideNow.find(e => e.sourceId === v.id)
        const q = 'mutation ($e: ID!, $r: String) { markExit(data: { entryLogId: $e, gateId: "gate-main", clientRequestId: $r }) { id outAt } }'
        const first = await g.gql(q, { e: row.id, r: `exit-${row.id}` })
        const second = await g.gql(q, { e: row.id, r: `exit-${row.id}` })
        expect(second.markExit).toEqual(first.markExit)
    })

    it('rejects a visitor without a name', async () => {
        await expectCode(createVisit(g, 'hl-A-101', { visitorName: '  ' }), 'BAD_USER_INPUT')
    })
})
