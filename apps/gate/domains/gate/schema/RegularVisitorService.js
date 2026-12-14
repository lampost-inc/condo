/**
 * Daily help / contract worker attendance at the gate, and the monthly attendance view.
 * Registry rows are created and edited with the generated createRegularVisitor / updateRegularVisitor.
 */
const dayjs = require('dayjs')
const timezone = require('dayjs/plugin/timezone')
const utc = require('dayjs/plugin/utc')
const uniq = require('lodash/uniq')

const { GQLCustomSchema, find, getById } = require('@open-condo/keystone/schema')

const { CHECK_IN_REASON, ENTRY_KIND, EVENT_TYPE, PUSH_KIND, DV_SENDER } = require('@gate/domains/gate/constants')
const integrations = require('@gate/domains/gate/utils/integrations')
const { assertGuardCodeBudget, recordGuardCodeMiss } = require('@gate/domains/gate/utils/rateLimit')
const {
    notFound, forbidden, unauthenticated, invalid, getLive, requireGateOperator, createEntry, closeEntry, utils, localClock,
} = require('@gate/domains/gate/utils/serverSchema/gate')
const { getUserScope } = require('@gate/domains/gate/utils/serverSchema/scope')
const { pushText } = require('@gate/domains/gate/utils/terms')

dayjs.extend(utc)
dayjs.extend(timezone)

const IN_OP = { mutation: 'checkInRegularVisitor' }
const OUT_OP = { mutation: 'checkOutRegularVisitor' }
const MONTH_OP = { query: 'attendanceMonth' }

async function findRegularVisitor (context, site, { code, qrToken }, op) {
    if (Boolean(code) === Boolean(qrToken)) throw invalid(context, op, 'Send exactly one of code or qrToken', ['data'])
    const where = code ? { accessCode: String(code).trim() } : { qrToken: String(qrToken).trim() }
    const [rv] = await find('RegularVisitor', { ...where, site: { id: site.id }, deletedAt: null })
    return rv || null
}

async function linkedLocationIds (context, regularVisitorId) {
    const rv = await utils().RegularVisitor.getOne(context, { id: regularVisitorId }, 'id hostLocations { id }')
    return rv && Array.isArray(rv.hostLocations) ? rv.hostLocations.map(l => l.id) : []
}

async function publishAttendance (site, attendance, rv, locationIds) {
    await integrations.publishSiteEvent(site.id, {
        type: EVENT_TYPE.ATTENDANCE_UPDATED,
        data: { ...attendance, regularVisitor: { id: rv.id, name: rv.name } },
        hostLocationIds: locationIds,
    })
}

const RegularVisitorService = new GQLCustomSchema('RegularVisitorService', {
    types: [
        { access: true, type: 'input RegularVisitorCodeInput { gateId: ID!, code: String, qrToken: String, clientRequestId: String }' },
        { access: true, type: 'type CheckInResult { ok: Boolean!, reason: String, attendance: Attendance, regularVisitor: RegularVisitor }' },
        { access: true, type: 'type AttendanceDay { date: String!, inAt: String, outAt: String, minutes: Int }' },
        { access: true, type: 'type AttendanceMonth { regularVisitor: RegularVisitor!, month: String!, days: [AttendanceDay!]!, daysPresent: Int! }' },
    ],
    queries: [
        {
            access: true,
            schema: 'attendanceMonth(regularVisitorId: ID!, month: String!): AttendanceMonth!',
            doc: { summary: 'Days present in a month (YYYY-MM) for a regular visitor, in the site timezone' },
            resolver: async (parent, { regularVisitorId, month }, context) => {
                const user = context.authedItem
                if (!user) throw unauthenticated(context, MONTH_OP)
                if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month || '')) throw invalid(context, MONTH_OP, 'month must be YYYY-MM', ['month'])
                const rv = await getLive('RegularVisitor', regularVisitorId)
                if (!rv) throw notFound(context, MONTH_OP, 'RegularVisitor', ['regularVisitorId'])
                const scope = await getUserScope(user, context)
                const locationIds = await linkedLocationIds(context, rv.id)
                const allowed = scope.isAdmin || scope.adminSiteIds.includes(rv.site) || scope.guardSiteIds.includes(rv.site) ||
                    locationIds.some(id => scope.hostLocationIds.includes(id))
                if (!allowed) throw forbidden(context, MONTH_OP)

                const site = await getById('Site', rv.site)
                const tz = site.timezone || 'UTC'
                const start = dayjs.tz(`${month}-01 00:00`, tz)
                const end = start.add(1, 'month')
                const rows = await find('Attendance', {
                    regularVisitor: { id: rv.id }, inAt_gte: start.toISOString(), inAt_lt: end.toISOString(), deletedAt: null,
                })
                const byDay = {}
                for (const row of rows) {
                    const date = localClock(row.inAt, tz).date
                    const day = byDay[date] || (byDay[date] = { date, inAt: row.inAt, outAt: row.outAt || null, minutes: 0 })
                    if (new Date(row.inAt) < new Date(day.inAt)) day.inAt = row.inAt
                    if (row.outAt && (!day.outAt || new Date(row.outAt) > new Date(day.outAt))) day.outAt = row.outAt
                    if (row.outAt) day.minutes += Math.round((new Date(row.outAt) - new Date(row.inAt)) / 60000)
                }
                const days = Object.values(byDay).sort((a, b) => a.date.localeCompare(b.date))
                return { regularVisitor: rv, month, days, daysPresent: days.length }
            },
        },
    ],
    mutations: [
        {
            access: true,
            schema: 'checkInRegularVisitor(data: RegularVisitorCodeInput!): CheckInResult!',
            doc: { summary: 'Guard checks in a regular visitor by code or QR; linked hosts with alerts on get a push' },
            resolver: async (parent, { data }, context) => {
                const { gate, site, device } = await requireGateOperator(context, data.gateId, IN_OP)
                await assertGuardCodeBudget(context, IN_OP, device)
                const rv = await findRegularVisitor(context, site, data, IN_OP)
                if (!rv) {
                    await recordGuardCodeMiss(context, IN_OP, device)
                    return { ok: false, reason: CHECK_IN_REASON.NOT_FOUND, attendance: null, regularVisitor: null }
                }
                if (!rv.isActive) return { ok: false, reason: CHECK_IN_REASON.INACTIVE, attendance: null, regularVisitor: rv }
                if (rv.permitExpiresOn) {
                    const today = localClock(new Date(), site.timezone).date
                    const expires = typeof rv.permitExpiresOn === 'string' ? rv.permitExpiresOn.slice(0, 10) : dayjs(rv.permitExpiresOn).format('YYYY-MM-DD')
                    if (expires < today) return { ok: false, reason: CHECK_IN_REASON.PERMIT_EXPIRED, attendance: null, regularVisitor: rv }
                }
                const [open] = await find('Attendance', { regularVisitor: { id: rv.id }, outAt: null, deletedAt: null })
                if (open) {
                    // the same scan sent twice by an offline queue is not an error
                    return { ok: Boolean(data.clientRequestId), reason: data.clientRequestId ? null : CHECK_IN_REASON.ALREADY_INSIDE, attendance: open, regularVisitor: rv }
                }

                const created = await utils().Attendance.create(context, {
                    ...DV_SENDER,
                    regularVisitor: { connect: { id: rv.id } },
                    gate: { connect: { id: gate.id } },
                    inAt: new Date().toISOString(),
                })
                const attendance = await getById('Attendance', created.id)
                const locationIds = await linkedLocationIds(context, rv.id)
                await createEntry(context, {
                    site, gate, kind: ENTRY_KIND.REGULAR_VISITOR, sourceId: attendance.id, personName: rv.name, hostLocationId: locationIds[0] || null,
                })
                await publishAttendance(site, attendance, rv, locationIds)

                if (rv.entryAlertsEnabled && locationIds.length) {
                    const hosts = await find('Host', { hostLocation: { id_in: locationIds }, deletedAt: null })
                    const userIds = uniq(hosts.map(h => h.user).filter(Boolean))
                    if (userIds.length) {
                        const { title, body } = pushText(site.siteType, PUSH_KIND.REGULAR_VISITOR_ENTRY, { name: rv.name, gate: gate.name })
                        await integrations.sendPush({
                            userIds, kind: PUSH_KIND.REGULAR_VISITOR_ENTRY, title, body,
                            data: { kind: PUSH_KIND.REGULAR_VISITOR_ENTRY, attendanceId: attendance.id },
                        })
                    }
                }
                return { ok: true, reason: null, attendance, regularVisitor: rv }
            },
        },
        {
            access: true,
            schema: 'checkOutRegularVisitor(data: RegularVisitorCodeInput!): CheckInResult!',
            doc: { summary: 'Guard checks out a regular visitor; closes the day\'s attendance and the inside-list row' },
            resolver: async (parent, { data }, context) => {
                const { gate, site, device } = await requireGateOperator(context, data.gateId, OUT_OP)
                await assertGuardCodeBudget(context, OUT_OP, device)
                const rv = await findRegularVisitor(context, site, data, OUT_OP)
                if (!rv) {
                    await recordGuardCodeMiss(context, OUT_OP, device)
                    return { ok: false, reason: CHECK_IN_REASON.NOT_FOUND, attendance: null, regularVisitor: null }
                }
                const [open] = await find('Attendance', { regularVisitor: { id: rv.id }, outAt: null, deletedAt: null })
                if (!open) return { ok: Boolean(data.clientRequestId), reason: data.clientRequestId ? null : CHECK_IN_REASON.NOT_INSIDE, attendance: null, regularVisitor: rv }

                await utils().Attendance.update(context, open.id, { ...DV_SENDER, outAt: new Date().toISOString() })
                const attendance = await getById('Attendance', open.id)
                const [entry] = await find('EntryLog', { kind: ENTRY_KIND.REGULAR_VISITOR, sourceId: open.id, outAt: null, deletedAt: null })
                if (entry) await closeEntry(context, entry, gate.id)
                await publishAttendance(site, attendance, rv, await linkedLocationIds(context, rv.id))
                return { ok: true, reason: null, attendance, regularVisitor: rv }
            },
        },
    ],
})

module.exports = { RegularVisitorService }
