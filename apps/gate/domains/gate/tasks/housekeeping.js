/**
 * Cron jobs: pass retention and the daily attendance summary. Pure logic with an
 * injected repo; tasks/index.js wires them to Condo.
 */
const dayjs = require('dayjs')
const timezone = require('dayjs/plugin/timezone')
const utc = require('dayjs/plugin/utc')

dayjs.extend(utc)
dayjs.extend(timezone)

const SUMMARY_LOCAL_HOUR = 20
const MAX_BODY = 240

/**
 * Soft-deletes passes that ended more than the site's retention period ago, so visitor
 * names and phone numbers are not kept longer than the society allows. Passes past
 * validTo are already refused by verifyPass; nothing else needs to change for them.
 * @param {{ listSites(): Promise<object[]>, softDeletePassesEndedBefore(siteId, before: Date): Promise<number> }} repo
 */
async function expirePasses ({ repo, now = () => new Date() }) {
    const sites = await repo.listSites()
    let deleted = 0
    for (const site of sites) {
        const days = Math.max(1, Number(site.visitorDataRetentionDays) || 90)
        const before = new Date(now().getTime() - days * 24 * 60 * 60 * 1000)
        deleted += await repo.softDeletePassesEndedBefore(site.id, before)
    }
    return { sites: sites.length, deleted }
}

/**
 * Retention of visitor personal data (contract 2.1 section 4). For each site, records closed
 * longer ago than visitorDataRetentionDays lose: visitor photos and phones (Visit), parcel photos
 * (Delivery), the person's name on visitor/pass/parcel entries (EntryLog -> "Visitor"), and the
 * visitor phone on passes. Counts stay, so pilot metrics still add up. Regular visitors and hosts
 * are registrations and are removed by admins, not here. History rows are purged too.
 * @param {{ listSites(), purgeVisitorDataBefore(siteId, before: Date): Promise<object> }} repo
 */
async function purgeVisitorData ({ repo, now = () => new Date() }) {
    const sites = await repo.listSites()
    const totals = { sites: sites.length, visits: 0, deliveries: 0, entries: 0, passes: 0, files: 0 }
    for (const site of sites) {
        const days = Math.max(1, Number(site.visitorDataRetentionDays) || 90)
        const before = new Date(now().getTime() - days * 24 * 60 * 60 * 1000)
        const purged = await repo.purgeVisitorDataBefore(site.id, before)
        for (const key of ['visits', 'deliveries', 'entries', 'passes', 'files']) totals[key] += purged[key] || 0
    }
    return totals
}

/** Pending household invites past expiresAt become "expired". */
async function expireHouseholdInvites ({ repo, now = () => new Date() }) {
    return { expired: await repo.expireHouseholdInvitesBefore(now()) }
}

function localDayWindow (tz, at) {
    const local = dayjs(at).tz(tz || 'UTC')
    const start = local.startOf('day')
    return { start: start.toDate(), end: start.add(1, 'day').toDate(), localHour: local.hour(), date: start.format('YYYY-MM-DD') }
}

function hhmm (value, tz) {
    return value ? dayjs(value).tz(tz || 'UTC').format('HH:mm') : null
}

function describe (rv, attendances, tz) {
    const label = `${rv.name} (${rv.role})`
    if (!attendances.length) return `${label}: did not come`
    const parts = attendances
        .sort((a, b) => new Date(a.inAt) - new Date(b.inAt))
        .map(a => `${hhmm(a.inAt, tz)}–${a.outAt ? hhmm(a.outAt, tz) : 'inside'}`)
    return `${label}: ${parts.join(', ')}`
}

/**
 * Once a day, at SUMMARY_LOCAL_HOUR site time, tells each host how their regular
 * visitors' day went. Run it hourly: each site is handled in its own 20:00 hour.
 * @param {object} deps
 * @param {{ listSites(), listRegularVisitors(siteId), listAttendances(siteId, start, end), listHostUsers(hostLocationIds) }} deps.repo
 *        listRegularVisitors -> [{ id, name, role, hostLocationIds, entryAlertsEnabled, isActive }]
 *        listAttendances     -> [{ regularVisitor, inAt, outAt }]
 *        listHostUsers       -> [{ user, hostLocation }]   hosts with a gate User
 * @param {(push) => Promise} deps.sendPush
 * @param {(siteType) => { regularVisitors: string }} [deps.termsFor]
 */
async function dailyAttendanceSummary ({ repo, sendPush, termsFor = () => ({ regularVisitors: 'Daily help' }), now = () => new Date(), hour = SUMMARY_LOCAL_HOUR }) {
    const sites = await repo.listSites()
    const result = { sites: 0, users: 0 }
    for (const site of sites) {
        const day = localDayWindow(site.timezone, now())
        if (day.localHour !== hour) continue
        result.sites++

        const regulars = (await repo.listRegularVisitors(site.id)).filter(rv => rv.isActive !== false && rv.entryAlertsEnabled !== false)
        if (!regulars.length) continue
        const attendances = await repo.listAttendances(site.id, day.start, day.end)
        const byVisitor = new Map()
        for (const a of attendances) {
            if (!byVisitor.has(a.regularVisitor)) byVisitor.set(a.regularVisitor, [])
            byVisitor.get(a.regularVisitor).push(a)
        }

        const locationIds = [...new Set(regulars.flatMap(rv => rv.hostLocationIds))]
        const hostUsers = await repo.listHostUsers(locationIds)
        const locationsByUser = new Map()
        for (const { user, hostLocation } of hostUsers) {
            if (!user) continue
            if (!locationsByUser.has(user)) locationsByUser.set(user, new Set())
            locationsByUser.get(user).add(hostLocation)
        }

        const title = `${termsFor(site.siteType).regularVisitors} today`
        for (const [user, locations] of locationsByUser) {
            const mine = regulars.filter(rv => rv.hostLocationIds.some(id => locations.has(id)))
            if (!mine.length) continue
            let body = mine.map(rv => describe(rv, byVisitor.get(rv.id) || [], site.timezone)).join('; ')
            if (body.length > MAX_BODY) body = body.slice(0, MAX_BODY - 1) + '…'
            await sendPush({ userIds: [user], kind: 'attendance_summary', title, body, data: { date: day.date, siteId: site.id } })
            result.users++
        }
    }
    return result
}

module.exports = {
    expirePasses,
    purgeVisitorData,
    expireHouseholdInvites,
    dailyAttendanceSummary,
    localDayWindow,
    SUMMARY_LOCAL_HOUR,
}
