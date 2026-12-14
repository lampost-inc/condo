/**
 * Pilot metrics for the week-14 decision (contract 2.1 section 2). Site admins only.
 *
 * Visits here are visitor requests from the guard (Visit.pass is null); entries through a
 * guest pass are counted separately as passEntries, so they don't skew response times.
 * Aggregates run in Postgres.
 */
const dayjs = require('dayjs')
const timezone = require('dayjs/plugin/timezone')
const utc = require('dayjs/plugin/utc')

const { getDatabaseAdapter } = require('@open-condo/keystone/databaseAdapters/utils')
const { GQLCustomSchema, getSchemaCtx } = require('@open-condo/keystone/schema')

const { VISIT_STATUS, ENTRY_KIND, DELIVERY_STATUS, DEFAULT_TIMEZONE } = require('@gate/domains/gate/constants')
const { forbidden, notFound, unauthenticated, invalid, getLive } = require('@gate/domains/gate/utils/serverSchema/gate')
const { getUserScope } = require('@gate/domains/gate/utils/serverSchema/scope')

dayjs.extend(utc)
dayjs.extend(timezone)

const OP = { query: 'pilotMetrics' }
const MAX_RANGE_DAYS = 366
const DECIDED = [VISIT_STATUS.APPROVED, VISIT_STATUS.DENIED, VISIT_STATUS.LEAVE_AT_GATE]

function knex () {
    const { keystone } = getSchemaCtx('Visit')
    return getDatabaseAdapter(keystone).knex
}

function parseInstant (context, value, name) {
    const parsed = dayjs(value)
    if (!value || !parsed.isValid()) throw invalid(context, OP, `${name} must be an ISO date-time`, [name])
    return parsed.toDate()
}

function toNumber (value) {
    return value === null || value === undefined ? 0 : Number(value)
}

function shareOf (part, whole) {
    return whole > 0 ? Number((part / whole).toFixed(4)) : null
}

async function visitStats (db, siteId, from, to) {
    const params = { siteId, from, to }
    const where = 'v."deletedAt" IS NULL AND v.pass IS NULL AND g.site = :siteId AND v."createdAt" >= :from AND v."createdAt" < :to'
    const { rows: byPurpose } = await db.raw(
        `SELECT v.purpose AS key, count(*) AS n FROM "Visit" v JOIN "Gate" g ON g.id = v.gate WHERE ${where} GROUP BY v.purpose`, params)
    const { rows: byOutcome } = await db.raw(
        `SELECT v.status AS key, count(*) AS n FROM "Visit" v JOIN "Gate" g ON g.id = v.gate WHERE ${where} GROUP BY v.status`, params)
    const { rows: [timing] } = await db.raw(`
        SELECT
            percentile_cont(0.5) WITHIN GROUP (ORDER BY extract(epoch FROM v."decidedAt" - v."createdAt")) AS p50,
            percentile_cont(0.9) WITHIN GROUP (ORDER BY extract(epoch FROM v."decidedAt" - v."createdAt")) AS p90,
            count(*) AS decided,
            count(*) FILTER (WHERE v."escalationLevel" <= 1) AS "decidedAtFirstLevel"
        FROM "Visit" v JOIN "Gate" g ON g.id = v.gate
        WHERE ${where} AND v."decidedAt" IS NOT NULL AND v.status IN (${DECIDED.map(s => `'${s}'`).join(', ')})`, params)
    return {
        byPurpose: Object.fromEntries(byPurpose.map(r => [r.key, toNumber(r.n)])),
        byOutcome: Object.fromEntries(byOutcome.map(r => [r.key, toNumber(r.n)])),
        p50: timing.p50 === null ? null : Number(Number(timing.p50).toFixed(1)),
        p90: timing.p90 === null ? null : Number(Number(timing.p90).toFixed(1)),
        decided: toNumber(timing.decided),
        decidedAtFirstLevel: toNumber(timing.decidedAtFirstLevel),
    }
}

async function countOne (db, sql, params) {
    const { rows: [row] } = await db.raw(sql, params)
    return toNumber(row && row.n)
}

async function entriesByDay (db, site, from, to) {
    const tz = site.timezone || DEFAULT_TIMEZONE
    const params = { siteId: site.id, from, to, tz }
    const { rows } = await db.raw(`
        SELECT day, kind, sum(n) AS n FROM (
            SELECT to_char(v."createdAt" AT TIME ZONE :tz, 'YYYY-MM-DD') AS day, 'visits' AS kind, count(*) AS n
            FROM "Visit" v JOIN "Gate" g ON g.id = v.gate
            WHERE v."deletedAt" IS NULL AND v.pass IS NULL AND g.site = :siteId AND v."createdAt" >= :from AND v."createdAt" < :to
            GROUP BY 1
            UNION ALL
            SELECT to_char(e."inAt" AT TIME ZONE :tz, 'YYYY-MM-DD'), CASE e.kind WHEN 'pass' THEN 'passes' ELSE 'regular' END, count(*)
            FROM "EntryLog" e
            WHERE e."deletedAt" IS NULL AND e.site = :siteId AND e.kind IN ('pass', 'regular_visitor') AND e."inAt" >= :from AND e."inAt" < :to
            GROUP BY 1, 2
            UNION ALL
            SELECT to_char(d."receivedAt" AT TIME ZONE :tz, 'YYYY-MM-DD'), 'deliveries', count(*)
            FROM "Delivery" d JOIN "Gate" g ON g.id = d.gate
            WHERE d."deletedAt" IS NULL AND g.site = :siteId AND d."receivedAt" >= :from AND d."receivedAt" < :to
            GROUP BY 1
        ) t GROUP BY day, kind`, params)

    // every local day in the range, zeros included
    const days = []
    const last = dayjs(to).tz(tz).subtract(1, 'millisecond').format('YYYY-MM-DD')
    for (let d = dayjs(from).tz(tz).startOf('day'); d.format('YYYY-MM-DD') <= last && days.length <= MAX_RANGE_DAYS; d = d.add(1, 'day')) {
        days.push({ date: d.format('YYYY-MM-DD'), visits: 0, passes: 0, regular: 0, deliveries: 0 })
    }
    const byDate = new Map(days.map(d => [d.date, d]))
    for (const row of rows) {
        const day = byDate.get(row.day)
        if (day) day[row.kind] += toNumber(row.n)
    }
    return days
}

const MetricsService = new GQLCustomSchema('MetricsService', {
    types: [
        {
            access: true,
            type: `type PilotMetrics {
                siteId: ID!, from: String!, to: String!,
                visitsTotal: Int!, visitsByPurpose: JSON!, visitsByOutcome: JSON!,
                approvalResponseP50Sec: Float, approvalResponseP90Sec: Float,
                decidedWithinTimeoutShare: Float, noResponseShare: Float,
                passEntries: Int!, regularVisitorEntries: Int!,
                deliveriesLogged: Int!, deliveriesCollected: Int!,
                hostsTotal: Int!, hostsSignedIn: Int!, activeGuardDevices: Int!,
                entriesByDay: JSON!
            }`,
        },
    ],
    queries: [
        {
            access: true,
            schema: 'pilotMetrics(siteId: ID!, from: String!, to: String!): PilotMetrics!',
            doc: { summary: 'Pilot numbers for one site over [from, to): approval response times, outcomes, entries, adoption. Site admins only' },
            resolver: async (parent, { siteId, from: fromIn, to: toIn }, context) => {
                const user = context.authedItem
                if (!user) throw unauthenticated(context, OP)
                const scope = await getUserScope(user, context)
                const site = await getLive('Site', siteId)
                const isAdminHere = scope.isAdmin || scope.adminSiteIds.includes(siteId)
                if (!site) throw notFound(context, OP, 'Site', ['siteId'])
                if (!isAdminHere) {
                    // staff and hosts of the site are refused; others are told it doesn't exist
                    if (scope.guardSiteIds.includes(siteId) || scope.hostSiteIds.includes(siteId)) throw forbidden(context, OP, 'Site admins only')
                    throw notFound(context, OP, 'Site', ['siteId'])
                }
                const from = parseInstant(context, fromIn, 'from')
                const to = parseInstant(context, toIn, 'to')
                if (to <= from) throw invalid(context, OP, 'to must be after from', ['to'])
                if (dayjs(to).diff(from, 'day') > MAX_RANGE_DAYS) throw invalid(context, OP, `The range can be at most ${MAX_RANGE_DAYS} days`, ['to'])

                const db = knex()
                const params = { siteId, from, to }
                const visits = await visitStats(db, siteId, from, to)
                const visitsTotal = Object.values(visits.byOutcome).reduce((a, b) => a + b, 0)
                const closed = visitsTotal - (visits.byOutcome[VISIT_STATUS.PENDING] || 0)

                const entryCount = (kind) => countOne(db, `SELECT count(*) AS n FROM "EntryLog" e
                    WHERE e."deletedAt" IS NULL AND e.site = :siteId AND e.kind = :kind AND e."inAt" >= :from AND e."inAt" < :to`, { ...params, kind })

                const [passEntries, regularVisitorEntries, deliveriesLogged, deliveriesCollected, hostsTotal, hostsSignedIn, activeGuardDevices, byDay] = await Promise.all([
                    entryCount(ENTRY_KIND.PASS),
                    entryCount(ENTRY_KIND.REGULAR_VISITOR),
                    countOne(db, `SELECT count(*) AS n FROM "Delivery" d JOIN "Gate" g ON g.id = d.gate
                        WHERE d."deletedAt" IS NULL AND g.site = :siteId AND d."receivedAt" >= :from AND d."receivedAt" < :to`, params),
                    countOne(db, `SELECT count(*) AS n FROM "Delivery" d JOIN "Gate" g ON g.id = d.gate
                        WHERE d."deletedAt" IS NULL AND g.site = :siteId AND d.status = :collected AND d."collectedAt" >= :from AND d."collectedAt" < :to`,
                    { ...params, collected: DELIVERY_STATUS.COLLECTED }),
                    countOne(db, 'SELECT count(*) AS n FROM "Host" h WHERE h."deletedAt" IS NULL AND h.site = :siteId', params),
                    // by each user's latest sign-in: someone who signed in during the period and again after it counts for the later one
                    countOne(db, `SELECT count(*) AS n FROM "Host" h JOIN "User" u ON u.id = h.user
                        WHERE h."deletedAt" IS NULL AND h.site = :siteId AND u."lastSignInAt" >= :from AND u."lastSignInAt" < :to`, params),
                    countOne(db, `SELECT count(*) AS n FROM "GuardDevice" d JOIN "Gate" g ON g.id = d.gate
                        WHERE d."deletedAt" IS NULL AND g.site = :siteId AND d."lastSeenAt" >= :from AND d."lastSeenAt" < :to`, params),
                    entriesByDay(db, site, from, to),
                ])

                return {
                    siteId,
                    from: from.toISOString(),
                    to: to.toISOString(),
                    visitsTotal,
                    visitsByPurpose: visits.byPurpose,
                    visitsByOutcome: visits.byOutcome,
                    approvalResponseP50Sec: visits.p50,
                    approvalResponseP90Sec: visits.p90,
                    decidedWithinTimeoutShare: shareOf(visits.decidedAtFirstLevel, visits.decided),
                    noResponseShare: shareOf(visits.byOutcome[VISIT_STATUS.NO_RESPONSE] || 0, closed),
                    passEntries,
                    regularVisitorEntries,
                    deliveriesLogged,
                    deliveriesCollected,
                    hostsTotal,
                    hostsSignedIn,
                    activeGuardDevices,
                    entriesByDay: byDay,
                }
            },
        },
    ],
})

module.exports = { MetricsService }
