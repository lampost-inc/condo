/**
 * Contract 2.1 section 4: visitor personal data is purged after the site's retention window.
 */
const { getDatabaseAdapter } = require('@open-condo/keystone/databaseAdapters/utils')
const { getSchemaCtx } = require('@open-condo/keystone/schema')
const { makeLoggedInAdminClient } = require('@open-condo/keystone/test.utils')

const { purgeVisitorData, expireHouseholdInvites } = require('@gate/domains/gate/tasks/housekeeping')
const repo = require('@gate/domains/gate/tasks/repo')
const integrations = require('@gate/domains/gate/utils/integrations')
const {
    makeSocietyFixture, createTestRegularVisitor,
    createVisitRequestByTestClient, decideVisitRequestByTestClient,
    createGuestPassByTestClient, verifyPassByTestClient, checkInRegularVisitorByTestClient,
    logDeliveryByTestClient, collectDeliveryByTestClient, inviteHouseholdMemberByTestClient,
    Delivery, HouseholdInvite,
} = require('@gate/domains/gate/utils/testSchema')

const DAY = 24 * 60 * 60 * 1000
const PHOTO = { id: 'f1', filename: 'retention-test.jpg', originalFilename: 'v.jpg', mimetype: 'image/jpeg', encoding: '7bit' }

function knex () {
    return getDatabaseAdapter(getSchemaCtx('Visit').keystone).knex
}

describe('visitor data retention', () => {
    let admin, f, old, recent

    beforeAll(async () => {
        admin = await makeLoggedInAdminClient()
        jest.spyOn(integrations, 'sendPush').mockResolvedValue({ sent: 0, skipped: 0 })
        jest.spyOn(integrations, 'publishSiteEvent').mockResolvedValue(null)
        jest.spyOn(integrations, 'enqueueEscalation').mockResolvedValue(null)
        f = await makeSocietyFixture(admin, { visitorDataRetentionDays: 30 })

        async function makeRecords () {
            const [visit] = await createVisitRequestByTestClient(f.guard, f.gate, f.flatA, { visitorPhone: '+919877700007' })
            await decideVisitRequestByTestClient(f.hostA1, visit, 'approve')
            const [pending] = await createVisitRequestByTestClient(f.guard, f.gate, f.flatB, { visitorPhone: '+919877700008' })
            const [pass] = await createGuestPassByTestClient(f.hostA1, f.flatA, { visitorPhone: '+919877700009' })
            await verifyPassByTestClient(f.guard, f.gate, { code: pass.code })
            const [rv] = await createTestRegularVisitor(admin, f.site, [f.flatA], { name: 'Sunita (helper)' })
            await checkInRegularVisitorByTestClient(f.guard, f.gate, { code: rv.accessCode })
            const [delivery] = await logDeliveryByTestClient(f.guard, f.gate, f.flatA)
            const [{ collectionOtp }] = await Delivery.getAll(f.hostA1, { id: delivery.id })
            await collectDeliveryByTestClient(f.guard, delivery, collectionOtp)
            await knex()('Visit').whereIn('id', [visit.id, pending.id]).update({ photo: PHOTO })
            await knex()('Delivery').where('id', delivery.id).update({ photo: PHOTO })
            return { visit, pending, pass, rv, delivery }
        }

        old = await makeRecords()
        recent = await makeRecords()

        // age the first set beyond the 30-day window
        const longAgo = new Date(Date.now() - 45 * DAY).toISOString()
        await knex()('Visit').whereIn('id', [old.visit.id, old.pending.id]).update({ createdAt: longAgo })
        await knex()('Delivery').where('id', old.delivery.id).update({ receivedAt: longAgo })
        await knex()('Pass').where('id', old.pass.id).update({ validTo: longAgo })
        await knex()('EntryLog').where('site', f.site.id).whereIn('sourceId', [old.pass.id, old.delivery.id, old.visit.id])
            .update({ inAt: longAgo })
        const [rvEntry] = await knex()('EntryLog').where('site', f.site.id).where('kind', 'regular_visitor').orderBy('createdAt').limit(1)
        await knex()('EntryLog').where('id', rvEntry.id).update({ inAt: longAgo })
        old.rvEntryId = rvEntry.id
    })

    afterAll(() => jest.restoreAllMocks())

    test('purges photos, phones and visitor names past the window; keeps the rest', async () => {
        const result = await purgeVisitorData({ repo })
        expect(result.visits).toBeGreaterThanOrEqual(1)
        expect(result.deliveries).toBeGreaterThanOrEqual(1)
        expect(result.passes).toBeGreaterThanOrEqual(1)
        expect(result.entries).toBeGreaterThanOrEqual(1)

        const db = knex()
        const oldVisit = await db('Visit').where('id', old.visit.id).first()
        expect(oldVisit.visitorPhone).toBeNull()
        expect(oldVisit.photo).toBeNull()
        expect(oldVisit.visitorName).toBeTruthy() // names on visits are kept; counts still add up
        const history = await db('VisitHistoryRecord').where('history_id', old.visit.id)
        expect(history.length).toBeGreaterThan(0)
        expect(history.every(h => h.visitorPhone === null && h.photo === null)).toBe(true)

        // a visit still pending is not closed, so it keeps its data
        const pending = await db('Visit').where('id', old.pending.id).first()
        expect(pending.visitorPhone).toEqual('+919877700008')

        expect((await db('Delivery').where('id', old.delivery.id).first()).photo).toBeNull()
        expect((await db('Pass').where('id', old.pass.id).first()).visitorPhone).toBeNull()
        expect((await db('PassHistoryRecord').where('history_id', old.pass.id)).every(h => h.visitorPhone === null)).toBe(true)

        const oldEntries = await db('EntryLog').where('site', f.site.id).whereIn('sourceId', [old.pass.id, old.visit.id])
        expect(oldEntries.length).toBeGreaterThan(0)
        expect(oldEntries.every(e => e.personName === 'Visitor')).toBe(true)
        expect((await db('EntryLog').where('id', old.rvEntryId).first()).personName).toEqual('Sunita (helper)')

        // records inside the window are untouched
        const recentVisit = await db('Visit').where('id', recent.visit.id).first()
        expect(recentVisit.visitorPhone).toEqual('+919877700007')
        expect(recentVisit.photo).toEqual(PHOTO)
        expect((await db('Pass').where('id', recent.pass.id).first()).visitorPhone).toEqual('+919877700009')
        const recentEntries = await db('EntryLog').where('site', f.site.id).whereIn('sourceId', [recent.pass.id, recent.visit.id])
        expect(recentEntries.every(e => e.personName !== 'Visitor')).toBe(true)

        // running again changes nothing more
        const again = await purgeVisitorData({ repo })
        expect(again.visits + again.deliveries + again.passes + again.entries).toEqual(0)
    })

    test('pending household invites past their expiry are marked expired', async () => {
        const [invite] = await inviteHouseholdMemberByTestClient(f.hostA1, f.flatA)
        await HouseholdInvite.update(admin, invite.id, { dv: 1, sender: { dv: 1, fingerprint: 'retention-test' }, expiresAt: new Date(Date.now() - 1000).toISOString() })
        const { expired } = await expireHouseholdInvites({ repo })
        expect(expired).toBeGreaterThanOrEqual(1)
        const [after] = await HouseholdInvite.getAll(admin, { id: invite.id })
        expect(after.status).toEqual('expired')
    })
})
