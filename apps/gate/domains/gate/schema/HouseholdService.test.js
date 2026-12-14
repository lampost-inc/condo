const { faker } = require('@faker-js/faker')

const { makeLoggedInAdminClient, makeClient } = require('@open-condo/keystone/test.utils')

const condo = require('@gate/domains/gate/utils/condo')
const integrations = require('@gate/domains/gate/utils/integrations')
const {
    Host, HouseholdInvite,
    makeSocietyFixture, makeHostClient, createTestHostLocation, logDeliveryByTestClient,
    householdMembersByTestClient, inviteHouseholdMemberByTestClient, revokeHouseholdInviteByTestClient,
    removeHouseholdMemberByTestClient, updateHouseholdMemberByTestClient,
    authenticateWithCondoTokenByTestClient, meByTestClient, expectGateError,
} = require('@gate/domains/gate/utils/testSchema')

const SENDER = { dv: 1, sender: { dv: 1, fingerprint: 'household-test' } }

/** A resident signing in to the app with a Condo token whose user has this phone. */
async function signInWithPhone (phone, name = faker.name.fullName()) {
    const condoUser = { id: faker.datatype.uuid(), name, phone }
    jest.spyOn(condo, 'getCondoUser').mockResolvedValue(condoUser)
    jest.spyOn(condo, 'getResidentUnits').mockResolvedValue([])
    const client = await makeClient()
    const [result] = await authenticateWithCondoTokenByTestClient(client, { condoToken: `token-${faker.random.alphaNumeric(8)}` })
    client.setHeaders({ Authorization: `Bearer ${result.token}` })
    return { client, result, condoUser }
}

describe('HouseholdService', () => {
    let admin, f, pushSpy

    beforeAll(async () => {
        admin = await makeLoggedInAdminClient()
    })

    beforeEach(async () => {
        pushSpy = jest.spyOn(integrations, 'sendPush').mockResolvedValue({ sent: 1, skipped: 0 })
        jest.spyOn(integrations, 'publishSiteEvent').mockResolvedValue(null)
        jest.spyOn(integrations, 'enqueueEscalation').mockResolvedValue(null)
        f = await makeSocietyFixture(admin)
    })

    afterEach(() => jest.restoreAllMocks())

    describe('householdMembers', () => {
        test('members of the flat see each other, managers first, with isMe', async () => {
            const members = await householdMembersByTestClient(f.hostA2, f.flatA)
            expect(members.map(m => m.host.id)).toEqual([f.hostA1.host.id, f.hostA2.host.id])
            expect(members.map(m => m.isManager)).toEqual([true, false])
            expect(members.map(m => m.isMe)).toEqual([false, true])
        })

        test('other flats and guards are refused; signed-out callers too', async () => {
            await expectGateError(async () => await householdMembersByTestClient(f.hostB, f.flatA), { code: 'FORBIDDEN' })
            await expectGateError(async () => await householdMembersByTestClient(f.guard, f.flatA), { code: 'FORBIDDEN' })
            await expectGateError(async () => await householdMembersByTestClient(await makeClient(), f.flatA), { code: 'UNAUTHENTICATED' })
        })
    })

    describe('inviteHouseholdMember', () => {
        test('the manager invites; the phone is stored in E.164; the flat sees it, others do not', async () => {
            const [invite] = await inviteHouseholdMemberByTestClient(f.hostA1, f.flatA, { phone: '98765 43210', name: 'Meera', relation: 'tenant' })
            expect(invite).toEqual(expect.objectContaining({ invitedPhone: '+919876543210', invitedName: 'Meera', relation: 'tenant', status: 'pending', receivesApprovals: true }))
            expect(invite.invitedBy.id).toEqual(f.hostA1.host.id)
            const days = (new Date(invite.expiresAt) - Date.now()) / 86400000
            expect(days).toBeGreaterThan(6.9)
            expect(days).toBeLessThanOrEqual(7)

            expect(await HouseholdInvite.getAll(f.hostA2, { id: invite.id })).toHaveLength(1)
            expect(await HouseholdInvite.getAll(f.hostB, { id: invite.id })).toHaveLength(0)
            const { errors } = await f.guard.query(require('graphql-tag')`query ($id: ID!) { allHouseholdInvites(where: { id: $id }) { id } }`, { id: invite.id })
            expect(errors && errors.some(e => /access/i.test(e.message))).toBe(true)
        })

        test('inviting the same phone again refreshes the pending invite', async () => {
            const [first] = await inviteHouseholdMemberByTestClient(f.hostA1, f.flatA, { phone: '+919811100001' })
            await HouseholdInvite.update(admin, first.id, { ...SENDER, expiresAt: new Date(Date.now() + 3600 * 1000).toISOString() })
            const [second] = await inviteHouseholdMemberByTestClient(f.hostA1, f.flatA, { phone: '9811100001', name: 'New name' })
            expect(second.id).toEqual(first.id)
            expect(second.invitedName).toEqual('New name')
            expect(new Date(second.expiresAt) - Date.now()).toBeGreaterThan(6 * 86400000)
        })

        test('non-managers, other flats and guards cannot invite', async () => {
            await expectGateError(async () => await inviteHouseholdMemberByTestClient(f.hostA2, f.flatA), { code: 'FORBIDDEN' })
            await expectGateError(async () => await inviteHouseholdMemberByTestClient(f.hostB, f.flatA), { code: 'FORBIDDEN' })
            await expectGateError(async () => await inviteHouseholdMemberByTestClient(f.guard, f.flatA), { code: 'FORBIDDEN' })
        })

        test('a site admin may invite to any flat of the site', async () => {
            const { makeSiteAdminClient } = require('@gate/domains/gate/utils/testSchema')
            const siteAdmin = await makeSiteAdminClient(admin, f.site)
            const [invite] = await inviteHouseholdMemberByTestClient(siteAdmin, f.flatB)
            expect(invite.status).toEqual('pending')
            expect(invite.invitedBy).toBeNull()
        })

        test('bad phones and existing members are refused', async () => {
            await expectGateError(async () => await inviteHouseholdMemberByTestClient(f.hostA1, f.flatA, { phone: '12' }), { type: 'GATE_INVALID_INPUT' })
            await expectGateError(async () => await inviteHouseholdMemberByTestClient(f.hostA1, f.flatA, { name: '  ' }), { type: 'GATE_INVALID_INPUT' })
            const phone = '+919822200002'
            await Host.update(admin, f.hostA2.host.id, { ...SENDER, phone })
            await expectGateError(async () => await inviteHouseholdMemberByTestClient(f.hostA1, f.flatA, { phone: '9822200002' }), { type: 'GATE_INVALID_INPUT' })
        })

        test('a manager can send at most 20 invites a day', async () => {
            for (let i = 0; i < 20; i++) {
                await inviteHouseholdMemberByTestClient(f.hostA1, f.flatA, { phone: `+9198333${String(i).padStart(5, '0')}` })
            }
            await expectGateError(async () => await inviteHouseholdMemberByTestClient(f.hostA1, f.flatA), { code: 'TOO_MANY_REQUESTS', type: 'GATE_TOO_MANY_REQUESTS' })
        })
    })

    describe('acceptance at sign-in', () => {
        test('the invited phone signs in and joins the flat as the next member', async () => {
            const phone = '+919844400004'
            const [invite] = await inviteHouseholdMemberByTestClient(f.hostA1, f.flatA, { phone, name: 'Kiran', receivesApprovals: false })

            const { client, result } = await signInWithPhone(phone, 'Kiran K')
            expect(result.me.hosts.map(h => h.hostLocation.id)).toEqual([f.flatA.id])
            const [joined] = await Host.getAll(admin, { hostLocation: { id: f.flatA.id }, phone })
            expect(joined).toEqual(expect.objectContaining({ escalationOrder: 3, receivesApprovals: false, name: 'Kiran K' }))

            const [after] = await HouseholdInvite.getAll(admin, { id: invite.id })
            expect(after.status).toEqual('accepted')
            expect(after.acceptedHost.id).toEqual(joined.id)
            expect(after.acceptedAt).toBeTruthy()

            // the new member sees the household and the flat's visits
            const members = await householdMembersByTestClient(client, f.flatA)
            expect(members.find(m => m.isMe).host.id).toEqual(joined.id)
            const me = await meByTestClient(client)
            expect(me.hosts.map(h => h.id)).toEqual([joined.id])
        })

        test('expired and revoked invites are not accepted', async () => {
            const phone = '+919855500005'
            const [expired] = await inviteHouseholdMemberByTestClient(f.hostA1, f.flatA, { phone })
            await HouseholdInvite.update(admin, expired.id, { ...SENDER, expiresAt: new Date(Date.now() - 1000).toISOString() })
            const [revoked] = await inviteHouseholdMemberByTestClient(f.hostB, f.flatB, { phone })
            await revokeHouseholdInviteByTestClient(f.hostB, revoked)

            await expectGateError(async () => await signInWithPhone(phone), { type: 'GATE_NO_SITE' })
            const [e] = await HouseholdInvite.getAll(admin, { id: expired.id })
            expect(e.status).toEqual('expired')
            expect(await Host.getAll(admin, { phone })).toHaveLength(0)
        })

        test('a demo resident (development sign-in) joins through an invite to their demo phone', async () => {
            const previous = process.env.GATE_DEV_FAKE_CONDO
            process.env.GATE_DEV_FAKE_CONDO = 'true'
            try {
                const n = String(faker.datatype.number({ min: 5000, max: 9999 }))
                await inviteHouseholdMemberByTestClient(f.hostA1, f.flatA, { phone: condo.demoPhone(n), name: 'Demo' })
                const client = await makeClient()
                const [result] = await authenticateWithCondoTokenByTestClient(client, { condoToken: `demo-resident-${n}` })
                expect(result.me.hosts.map(h => h.hostLocation.id)).toEqual([f.flatA.id])
            } finally {
                if (previous === undefined) delete process.env.GATE_DEV_FAKE_CONDO
                else process.env.GATE_DEV_FAKE_CONDO = previous
            }
        })
    })

    describe('revokeHouseholdInvite', () => {
        test('the manager revokes once; others cannot see or revoke it', async () => {
            const [invite] = await inviteHouseholdMemberByTestClient(f.hostA1, f.flatA)
            await expectGateError(async () => await revokeHouseholdInviteByTestClient(f.hostB, invite), { code: 'NOT_FOUND' })
            await expectGateError(async () => await revokeHouseholdInviteByTestClient(f.hostA2, invite), { code: 'FORBIDDEN' })
            const [revoked] = await revokeHouseholdInviteByTestClient(f.hostA1, invite)
            expect(revoked.status).toEqual('revoked')
            await expectGateError(async () => await revokeHouseholdInviteByTestClient(f.hostA1, invite), { type: 'GATE_ALREADY_CLOSED' })
        })
    })

    describe('removeHouseholdMember', () => {
        test('the manager removes a member: no more access or pushes for that flat', async () => {
            const [removed] = await removeHouseholdMemberByTestClient(f.hostA1, f.hostA2.host)
            expect(removed.deletedAt).toBeTruthy()

            await expectGateError(async () => await householdMembersByTestClient(f.hostA2, f.flatA), { code: 'FORBIDDEN' })
            const [visit] = await require('@gate/domains/gate/utils/testSchema').createVisitRequestByTestClient(f.guard, f.gate, f.flatA)
            // a removed member with no other flat has no rights left at all
            const { errors } = await f.hostA2.query(require('graphql-tag')`query ($id: ID!) { allVisits(where: { id: $id }) { id } }`, { id: visit.id })
            expect(errors && errors.some(e => /access/i.test(e.message))).toBe(true)

            pushSpy.mockClear()
            await logDeliveryByTestClient(f.guard, f.gate, f.flatA)
            const push = pushSpy.mock.calls.map(c => c[0]).find(p => p.kind === 'delivery_received')
            expect(push.userIds).toEqual([f.hostA1.user.id])
        })

        test('the last manager cannot be removed; non-managers cannot remove; other flats get not found', async () => {
            await expectGateError(async () => await removeHouseholdMemberByTestClient(f.hostA1, f.hostA1.host), { type: 'GATE_INVALID_INPUT' })
            await expectGateError(async () => await removeHouseholdMemberByTestClient(f.hostA2, f.hostA1.host), { code: 'FORBIDDEN' })
            await expectGateError(async () => await removeHouseholdMemberByTestClient(f.hostB, f.hostA2.host), { code: 'NOT_FOUND' })
        })
    })

    describe('updateHouseholdMember', () => {
        test('the manager changes approvals and order; the flat always keeps a manager', async () => {
            const [quiet] = await updateHouseholdMemberByTestClient(f.hostA1, f.hostA2.host, { receivesApprovals: false })
            expect(quiet.receivesApprovals).toBe(false)

            await expectGateError(async () => await updateHouseholdMemberByTestClient(f.hostA1, f.hostA1.host, { escalationOrder: 2 }), { type: 'GATE_INVALID_INPUT' })
            await expectGateError(async () => await updateHouseholdMemberByTestClient(f.hostA1, f.hostA2.host, { escalationOrder: 0 }), { type: 'GATE_INVALID_INPUT' })

            const [promoted] = await updateHouseholdMemberByTestClient(f.hostA1, f.hostA2.host, { escalationOrder: 1 })
            expect(promoted.escalationOrder).toEqual(1)
            const [demoted] = await updateHouseholdMemberByTestClient(f.hostA2, f.hostA1.host, { escalationOrder: 2 })
            expect(demoted.escalationOrder).toEqual(2)
            await expectGateError(async () => await updateHouseholdMemberByTestClient(f.hostA1, f.hostA2.host, { receivesApprovals: true }), { code: 'FORBIDDEN' })
        })

        test('a member of another flat cannot touch this flat', async () => {
            const [flatC] = await createTestHostLocation(admin, f.site, { name: 'C-303' })
            const other = await makeHostClient(admin, f.site, flatC, { escalationOrder: 1 })
            await expectGateError(async () => await updateHouseholdMemberByTestClient(other, f.hostA2.host, { receivesApprovals: false }), { code: 'NOT_FOUND' })
        })
    })
})
