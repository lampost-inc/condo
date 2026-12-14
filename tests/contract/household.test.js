// Contract 2.1: household members. Managers (escalationOrder 1) invite and remove; an invite
// becomes a membership when someone signs in with the invited phone.
//
// Seed: A-101 has Asha (manager, order 1) and Rohan (order 2). demo-resident-8 (Meera,
// +919900000008) and demo-resident-9 (Dev, +919900000009) belong nowhere yet.

import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { client, control, createVisit, escalate, expectCode, guard, hasControls, resident, startServer } from './helpers.js'

let server, g, asha, rohan, kiran, controls, meeraInviteId

const INVITE = 'id status invitedName invitedPhone relation receivesApprovals expiresAt acceptedAt acceptedHost { id } invitedBy { id name } hostLocation { id name }'
const MEMBERS = 'householdMembers(hostLocationId: $l) { isManager isMe host { id name phone escalationOrder receivesApprovals } }'

const members = (who, l) => who.gql(`query ($l: ID!) { ${MEMBERS} }`, { l }).then(d => d.householdMembers)
const invite = (who, d) => who.gql(`mutation ($d: InviteHouseholdMemberInput!) { inviteHouseholdMember(data: $d) { ${INVITE} } }`, { d })
    .then(r => r.inviteHouseholdMember)
const invitesOf = (who, l) => who.gql(`query ($l: ID!) { allHouseholdInvites(where: { hostLocation: { id: $l } }) { ${INVITE} } }`, { l })
    .then(r => r.allHouseholdInvites)

async function signIn (n) {
    const { authenticateWithCondoToken } = await client(server.url)(`mutation ($t: String!) {
        authenticateWithCondoToken(data: { condoToken: $t }) { token me { hosts { id escalationOrder hostLocation { id } } } }
    }`, { t: `demo-resident-${n}` })
    return { ...authenticateWithCondoToken, gql: client(server.url, authenticateWithCondoToken.token) }
}

beforeAll(async () => {
    server = await startServer()
    controls = await hasControls(server.url)
    g = await guard(server.url)
    asha = await resident(server.url, 1)
    rohan = await resident(server.url, 2)
    kiran = await resident(server.url, 3)
})
afterAll(() => server.close())

describe('household members', () => {
    it('lists the flat\'s members to its members, with the manager and "me" marked', async () => {
        const list = await members(asha, 'hl-A-101')
        const byName = Object.fromEntries(list.map(m => [m.host.name, m]))
        expect(byName['Asha Mehta']).toMatchObject({ isManager: true, isMe: true, host: { escalationOrder: 1 } })
        expect(byName['Rohan Mehta']).toMatchObject({ isManager: false, isMe: false, host: { escalationOrder: 2 } })
        expect(byName['Rohan Mehta'].host.phone).toMatch(/^\+91\d{10}$/)
    })

    it('hides another flat\'s members from residents and all members from guards', async () => {
        await expectCode(members(kiran, 'hl-A-101'), 'FORBIDDEN')
        await expectCode(members(g, 'hl-A-101'), 'FORBIDDEN')
    })

    it('lets only a manager invite', async () => {
        await expectCode(invite(rohan, { hostLocationId: 'hl-A-101', name: 'Someone', phone: '9825000077', relation: 'family' }), 'FORBIDDEN')
        await expectCode(invite(kiran, { hostLocationId: 'hl-A-101', name: 'Someone', phone: '9825000077', relation: 'family' }), 'FORBIDDEN')
    })

    it('creates a pending invite, normalises the phone and expires it in 7 days', async () => {
        const inv = await invite(asha, { hostLocationId: 'hl-A-101', name: 'Meera Iyer', phone: '99000 00008', relation: 'family' })
        meeraInviteId = inv.id
        expect(inv).toMatchObject({ status: 'pending', invitedPhone: '+919900000008', relation: 'family', invitedBy: { name: 'Asha Mehta' }, hostLocation: { name: 'A-101' } })
        const days = (new Date(inv.expiresAt) - Date.now()) / 86400000
        expect(days).toBeGreaterThan(6.9)
        expect(days).toBeLessThanOrEqual(7.01)
        // the flat's members can see it
        expect((await invitesOf(rohan, 'hl-A-101')).map(i => i.id)).toContain(inv.id)
        // another flat can't
        expect((await invitesOf(kiran, 'hl-A-101')).map(i => i.id)).not.toContain(inv.id)
    })

    it('returns the same pending invite, with a fresh expiry, when the same phone is invited again', async () => {
        const first = (await invitesOf(asha, 'hl-A-101')).find(i => i.id === meeraInviteId)
        const again = await invite(asha, { hostLocationId: 'hl-A-101', name: 'Meera Iyer', phone: '+91 99000-00008', relation: 'family' })
        expect(again.id).toBe(first.id)
        expect(new Date(again.expiresAt).getTime()).toBeGreaterThanOrEqual(new Date(first.expiresAt).getTime())
    })

    it('makes the invitee a member when they sign in with that phone', async () => {
        const meera = await signIn(8)
        const here = meera.me.hosts.find(h => h.hostLocation.id === 'hl-A-101')
        expect(here).toBeTruthy()
        // added after the existing members
        expect(here.escalationOrder).toBeGreaterThan(2)
        const inv = (await invitesOf(asha, 'hl-A-101')).find(i => i.id === meeraInviteId)
        expect(inv.status).toBe('accepted')
        expect(inv.acceptedAt).toBeTruthy()
        expect(inv.acceptedHost.id).toBe(here.id)
        const list = await members(asha, 'hl-A-101')
        expect(list.find(m => m.host.id === here.id)).toMatchObject({ isManager: false, host: { name: 'Meera Iyer' } })
        // and now sees the flat's visitors
        const v = await createVisit(g, 'hl-A-101', { visitorName: 'Seen By Meera' })
        const { allVisits } = await meera.gql('query { allVisits { id } }')
        expect(allVisits.map(x => x.id)).toContain(v.id)
    })

    it('a revoked invite gives nothing at sign-in, and can\'t be revoked twice', async () => {
        const inv = await invite(asha, { hostLocationId: 'hl-B-102', name: 'Dev Patel', phone: '9900000009', relation: 'tenant' })
        const { revokeHouseholdInvite } = await asha.gql('mutation ($i: ID!) { revokeHouseholdInvite(data: { inviteId: $i }) { id status } }', { i: inv.id })
        expect(revokeHouseholdInvite.status).toBe('revoked')
        await expectCode(signIn(9), 'GATE_WRONG_CREDENTIALS')
        await expectCode(asha.gql('mutation ($i: ID!) { revokeHouseholdInvite(data: { inviteId: $i }) { id } }', { i: inv.id }), 'BAD_USER_INPUT')
        // and only a manager may revoke
        const other = await invite(asha, { hostLocationId: 'hl-A-101', name: 'Cousin', phone: '9825000066', relation: 'family' })
        await expectCode(rohan.gql('mutation ($i: ID!) { revokeHouseholdInvite(data: { inviteId: $i }) { id } }', { i: other.id }), 'FORBIDDEN')
    })

    it('an expired invite gives nothing at sign-in; inviting again starts a new one', async () => {
        if (!controls) return // needs the mock's clock control
        const inv = await invite(asha, { hostLocationId: 'hl-B-102', name: 'Dev Patel', phone: '9900000009', relation: 'tenant' })
        await control(server.url, `expire-invite/${inv.id}`)
        const [now] = (await invitesOf(asha, 'hl-B-102')).filter(i => i.id === inv.id)
        expect(now.status).toBe('expired')
        await expectCode(signIn(9), 'GATE_WRONG_CREDENTIALS')
        const fresh = await invite(asha, { hostLocationId: 'hl-B-102', name: 'Dev Patel', phone: '9900000009', relation: 'tenant' })
        expect(fresh.id).not.toBe(inv.id)
        expect(fresh.status).toBe('pending')
    })

    it('keeps at least one manager', async () => {
        const list = await members(asha, 'hl-A-101')
        const me = list.find(m => m.isMe)
        await expectCode(asha.gql('mutation ($h: ID!) { removeHouseholdMember(data: { hostId: $h }) { id } }', { h: me.host.id }), 'BAD_USER_INPUT')
        await expectCode(asha.gql('mutation ($h: ID!) { updateHouseholdMember(data: { hostId: $h, escalationOrder: 2 }) { id } }', { h: me.host.id }), 'BAD_USER_INPUT')
        // with a second manager in place, the first can step down; then put things back
        const rohanHost = list.find(m => m.host.name === 'Rohan Mehta').host
        await asha.gql('mutation ($h: ID!) { updateHouseholdMember(data: { hostId: $h, escalationOrder: 1 }) { id escalationOrder } }', { h: rohanHost.id })
        const { updateHouseholdMember } = await asha.gql('mutation ($h: ID!) { updateHouseholdMember(data: { hostId: $h, escalationOrder: 2 }) { escalationOrder } }', { h: me.host.id })
        expect(updateHouseholdMember.escalationOrder).toBe(2)
        // Asha is no longer a manager, so Rohan (now one) puts her back, then she steps him down
        await expectCode(asha.gql('mutation ($h: ID!) { updateHouseholdMember(data: { hostId: $h, escalationOrder: 1 }) { id } }', { h: me.host.id }), 'FORBIDDEN')
        await rohan.gql('mutation ($h: ID!) { updateHouseholdMember(data: { hostId: $h, escalationOrder: 1 }) { id } }', { h: me.host.id })
        await asha.gql('mutation ($h: ID!) { updateHouseholdMember(data: { hostId: $h, escalationOrder: 2 }) { id } }', { h: rohanHost.id })
    })

    it('lets a manager turn a member\'s approvals off, and only a manager', async () => {
        const meeraHost = (await members(asha, 'hl-A-101')).find(m => m.host.name === 'Meera Iyer').host
        await expectCode(rohan.gql('mutation ($h: ID!) { updateHouseholdMember(data: { hostId: $h, receivesApprovals: false }) { id } }', { h: meeraHost.id }), 'FORBIDDEN')
        const { updateHouseholdMember } = await asha.gql('mutation ($h: ID!) { updateHouseholdMember(data: { hostId: $h, receivesApprovals: false }) { receivesApprovals } }', { h: meeraHost.id })
        expect(updateHouseholdMember.receivesApprovals).toBe(false)
        await asha.gql('mutation ($h: ID!) { updateHouseholdMember(data: { hostId: $h, receivesApprovals: true }) { id } }', { h: meeraHost.id })
    })

    it('removing a member ends their access to the flat at once', async () => {
        const meera = await signIn(8)
        const meeraHost = (await members(asha, 'hl-A-101')).find(m => m.host.name === 'Meera Iyer').host
        await expectCode(rohan.gql('mutation ($h: ID!) { removeHouseholdMember(data: { hostId: $h }) { id } }', { h: meeraHost.id }), 'FORBIDDEN')
        const { removeHouseholdMember } = await asha.gql('mutation ($h: ID!) { removeHouseholdMember(data: { hostId: $h }) { id } }', { h: meeraHost.id })
        expect(removeHouseholdMember.id).toBe(meeraHost.id)
        expect((await members(asha, 'hl-A-101')).map(m => m.host.id)).not.toContain(meeraHost.id)
        // Meera's existing token no longer reaches A-101. With no flat left, the real service refuses
        // her list reads outright (Keystone's access error); the mock gives an empty list. Either hides it.
        const v = await createVisit(g, 'hl-A-101', { visitorName: 'After Removal' })
        const seen = await meera.gql('query { allVisits { id } }').then(r => r.allVisits.map(x => x.id), (err) => {
            expect(err.codes).toContain('FORBIDDEN')
            return []
        })
        expect(seen).not.toContain(v.id)
        await expectCode(members(meera, 'hl-A-101'), 'FORBIDDEN')
        // and no push asks her any more, at any escalation level
        if (controls) {
            await escalate(server, g, v.id)
            const pushes = await (await fetch(`${server.url}/__control/pushes`)).json()
            const asked = pushes.filter(p => p.kind === 'visit_approval' && p.data.visitId === v.id).flatMap(p => p.condoUserIds)
            expect(asked).not.toContain('condo-user-8')
        }
    })
})
