/**
 * Business logic shared by the gate services and W2's escalation task.
 *
 * Reads use the raw Keystone adapter (find / getById: relation fields come back as ids).
 * Writes go through the generated server utils, which run hooks, history and validation
 * without user access checks (services check access themselves first).
 */
const dayjs = require('dayjs')
const timezone = require('dayjs/plugin/timezone')
const utc = require('dayjs/plugin/utc')
const uniq = require('lodash/uniq')

const { GQLError, GQLErrorCode: { BAD_USER_INPUT, FORBIDDEN, NOT_FOUND, UNAUTHENTICATED } } = require('@open-condo/keystone/errors')
const { getKVClient } = require('@open-condo/keystone/kv')
const { find, getById } = require('@open-condo/keystone/schema')

const {
    VISIT_STATUS, ENTRY_KIND, EVENT_TYPE, PUSH_KIND, FACTORY_SITE_TYPE, DV_SENDER,
} = require('@gate/domains/gate/constants')
const integrations = require('@gate/domains/gate/utils/integrations')
const { getUserScope } = require('@gate/domains/gate/utils/serverSchema/scope')
const { pushText } = require('@gate/domains/gate/utils/terms')

dayjs.extend(utc)
dayjs.extend(timezone)

// Server utils are required lazily: they need the schema to be registered first
function utils () {
    return require('@gate/domains/gate/utils/serverSchema')
}

/* ------------------------------------------------------------------ errors */

const ERROR_TYPES = {
    NOT_FOUND: 'GATE_NOT_FOUND',
    NOT_ALLOWED: 'GATE_NOT_ALLOWED',
    ALREADY_DECIDED: 'VISIT_ALREADY_DECIDED',
    INVALID_INPUT: 'GATE_INVALID_INPUT',
    WRONG_CREDENTIALS: 'GATE_WRONG_CREDENTIALS',
    WRONG_OTP: 'DELIVERY_WRONG_OTP',
    ALREADY_CLOSED: 'GATE_ALREADY_CLOSED',
    NO_SITE: 'GATE_NO_SITE',
}

function gateError (context, { mutation, query, type, code = BAD_USER_INPUT, message, variable, data }) {
    return new GQLError({
        ...(mutation ? { mutation } : { query }),
        code,
        type,
        message,
        ...(variable ? { variable } : {}),
        ...(data ? { data } : {}),
    }, context)
}

function notFound (context, op, what, variable) {
    return gateError(context, { ...op, type: ERROR_TYPES.NOT_FOUND, code: NOT_FOUND, message: `${what} not found`, variable })
}

function forbidden (context, op, message = 'Not allowed') {
    return gateError(context, { ...op, type: ERROR_TYPES.NOT_ALLOWED, code: FORBIDDEN, message })
}

/** No signed-in user: contract 2.0 answers UNAUTHENTICATED (no gate type), like Keystone's own lists. */
function unauthenticated (context, op) {
    return new GQLError({ ...(op.mutation ? { mutation: op.mutation } : { query: op.query }), code: UNAUTHENTICATED, message: 'Sign in first' }, context)
}

function invalid (context, op, message, variable) {
    return gateError(context, { ...op, type: ERROR_TYPES.INVALID_INPUT, message, variable })
}

/* ------------------------------------------------------------------ loading */

async function getLive (listKey, id) {
    if (!id) return null
    const item = await getById(listKey, id)
    return item && !item.deletedAt ? item : null
}

async function loadGateWithSite (gateId) {
    const gate = await getLive('Gate', gateId)
    if (!gate) return {}
    const site = await getLive('Site', gate.site)
    return { gate, site }
}

/**
 * The caller must be a guard of this gate, or an admin / site admin of its site.
 * Returns { gate, site, scope, device }.
 */
async function requireGateOperator (context, gateId, op) {
    const user = context.authedItem
    if (!user) throw unauthenticated(context, op)
    const { gate, site } = await loadGateWithSite(gateId)
    if (!gate || !site) throw notFound(context, op, 'Gate', ['data', 'gateId'])
    const scope = await getUserScope(user, context)
    const isGuardHere = scope.guardGateIds.includes(gate.id)
    const isAdminHere = scope.isAdmin || scope.adminSiteIds.includes(site.id)
    if (!isGuardHere && !isAdminHere) throw forbidden(context, op, 'You are not on duty at this gate')
    let device = null
    if (isGuardHere) {
        const devices = await find('GuardDevice', { user: { id: user.id }, gate: { id: gate.id }, deletedAt: null })
        device = devices[0] || null
        if (device) await utils().GuardDevice.update(context, device.id, { ...DV_SENDER, lastSeenAt: new Date().toISOString() })
    }
    return { gate, site, scope, device }
}

/** Staff (guards, site admins) of the location's site see its records; hosts only their own locations. */
async function canSeeLocation (context, user, hostLocationId) {
    const location = await getById('HostLocation', hostLocationId)
    if (!location) return false
    const scope = await getUserScope(user, context)
    return scope.isAdmin || scope.adminSiteIds.includes(location.site) || scope.guardSiteIds.includes(location.site) ||
        scope.hostLocationIds.includes(hostLocationId)
}

/** The caller's Host row for a location (hosts act only for their own flats/departments). */
async function requireHostAt (context, hostLocationId, op, { hidden } = {}) {
    const user = context.authedItem
    if (!user) throw unauthenticated(context, op)
    const hosts = await find('Host', { user: { id: user.id }, hostLocation: { id: hostLocationId }, deletedAt: null })
    if (!hosts.length) {
        // `hidden`: the caller asked about a record of that location (a visit), which they can't see:
        // answer as if it didn't exist. Otherwise they named the location themselves: refuse.
        if (hidden && !(await canSeeLocation(context, user, hostLocationId))) throw notFound(context, op, hidden.what, hidden.variable)
        throw forbidden(context, op, 'This is not your flat or department')
    }
    return hosts[0]
}

/* ------------------------------------------------------------------ shapes */

async function nameOf (listKey, id) {
    if (!id) return null
    const item = await getById(listKey, id)
    return item ? { id: item.id, name: item.name } : { id }
}

/** Contract shape for live events: relations as { id, name } */
async function visitEventData (visit) {
    return {
        id: visit.id,
        gate: await nameOf('Gate', visit.gate),
        hostLocation: await nameOf('HostLocation', visit.hostLocation),
        visitorName: visit.visitorName,
        visitorPhone: visit.visitorPhone || null,
        photo: visit.photo ? { publicUrl: visit.photo.publicUrl || null } : null,
        purpose: visit.purpose,
        note: visit.note || null,
        status: visit.status,
        escalationLevel: visit.escalationLevel,
        nextEscalationAt: visit.nextEscalationAt || null,
        decidedBy: await nameOf('Host', visit.decidedBy),
        decidedAt: visit.decidedAt || null,
        pass: visit.pass ? { id: visit.pass } : null,
        clientRequestId: visit.clientRequestId || null,
        createdAt: visit.createdAt,
        updatedAt: visit.updatedAt,
    }
}

async function entryEventData (entry) {
    return {
        id: entry.id,
        gate: await nameOf('Gate', entry.gate),
        kind: entry.kind,
        sourceId: entry.sourceId,
        personName: entry.personName,
        hostLocation: await nameOf('HostLocation', entry.hostLocation),
        inAt: entry.inAt,
        outAt: entry.outAt || null,
        exitGate: await nameOf('Gate', entry.exitGate),
    }
}

async function deliveryEventData (delivery, { forGuards }) {
    return {
        id: delivery.id,
        hostLocation: await nameOf('HostLocation', delivery.hostLocation),
        gate: await nameOf('Gate', delivery.gate),
        courier: delivery.courier || null,
        note: delivery.note || null,
        status: delivery.status,
        visit: delivery.visit ? { id: delivery.visit } : null,
        receivedAt: delivery.receivedAt,
        collectedAt: delivery.collectedAt || null,
        ...(forGuards ? {} : { collectionOtp: delivery.collectionOtp || null }),
    }
}

/* ------------------------------------------------------------------ entries */

async function createEntry (context, { site, gate, kind, sourceId, personName, hostLocationId }) {
    const created = await utils().EntryLog.create(context, {
        ...DV_SENDER,
        site: { connect: { id: site.id } },
        gate: { connect: { id: gate.id } },
        kind,
        sourceId,
        personName,
        ...(hostLocationId ? { hostLocation: { connect: { id: hostLocationId } } } : {}),
        inAt: new Date().toISOString(),
    })
    const entry = await getById('EntryLog', created.id)
    await integrations.publishSiteEvent(site.id, {
        type: EVENT_TYPE.ENTRY_CREATED,
        data: await entryEventData(entry),
        hostLocationIds: hostLocationId ? [hostLocationId] : [],
    })
    return entry
}

async function closeEntry (context, entry, exitGateId, clientRequestId = null) {
    await utils().EntryLog.update(context, entry.id, {
        ...DV_SENDER,
        outAt: new Date().toISOString(),
        ...(clientRequestId ? { exitClientRequestId: clientRequestId } : {}),
        ...(exitGateId ? { exitGate: { connect: { id: exitGateId } } } : {}),
    })
    const closed = await getById('EntryLog', entry.id)
    await integrations.publishSiteEvent(closed.site, {
        type: EVENT_TYPE.ENTRY_EXITED,
        data: await entryEventData(closed),
        hostLocationIds: closed.hostLocation ? [closed.hostLocation] : [],
    })
    return closed
}

/* ------------------------------------------------------------------ escalation */

/** Level-1 recipients, using W2's escalation rules (tasks/escalation.js) */
async function firstLevelHosts (site, hostLocationId) {
    const { hostsForLevel } = require('@gate/domains/gate/tasks/escalation')
    const hosts = await find('Host', { hostLocation: { id: hostLocationId }, deletedAt: null })
    return hostsForLevel(site, hosts, 1)
}

async function askHosts (site, visit, hosts) {
    const userIds = uniq(hosts.map(h => h.user).filter(Boolean))
    if (!userIds.length) return
    const location = await getById('HostLocation', visit.hostLocation)
    const { title, body } = pushText(site.siteType, PUSH_KIND.VISIT_APPROVAL, {
        visitorName: visit.visitorName,
        hostLocation: location ? location.name : '',
    })
    await integrations.sendPush({
        userIds,
        kind: PUSH_KIND.VISIT_APPROVAL,
        title,
        body,
        data: { kind: PUSH_KIND.VISIT_APPROVAL, visitId: visit.id },
    })
}

async function publishVisit (site, visit, type = EVENT_TYPE.VISIT_UPDATED) {
    await integrations.publishSiteEvent(site.id, {
        type,
        data: await visitEventData(visit),
        hostLocationIds: [visit.hostLocation],
    })
}

/* ------------------------------------------------------------------ decisions */

/** Serialises decisions on one visit across processes: the first decision wins. */
async function withVisitLock (visitId, fn) {
    const kv = getKVClient()
    const key = `gate:visit-decision:${visitId}`
    const acquired = await kv.set(key, '1', 'EX', 30, 'NX')
    if (!acquired) return { locked: true }
    try {
        return { locked: false, result: await fn() }
    } finally {
        await kv.del(key)
    }
}

/* ------------------------------------------------------------------ time */

function minutesOf (hhmm) {
    const [h, m] = String(hhmm || '00:00').split(':').map(Number)
    return (h || 0) * 60 + (m || 0)
}

/** ISO weekday (1 = Monday) and minutes since midnight of `now` in the site timezone. */
function localClock (now, tz) {
    const local = dayjs(now).tz(tz || 'UTC')
    const day = local.day() === 0 ? 7 : local.day()
    return { isoWeekday: day, minutes: local.hour() * 60 + local.minute(), date: local.format('YYYY-MM-DD') }
}

function isWithinRecurrence (recurrence, now, tz) {
    if (!recurrence) return true
    const { isoWeekday, minutes } = localClock(now, tz)
    const days = Array.isArray(recurrence.daysOfWeek) ? recurrence.daysOfWeek : []
    const onDay = (d) => !days.length || days.includes(d)
    const from = minutesOf(recurrence.fromTime)
    const to = minutesOf(recurrence.toTime)
    if (from <= to) return onDay(isoWeekday) && minutes >= from && minutes <= to
    // A window over midnight (18:00-09:00): the part after midnight belongs to the previous
    // day's entry, so a Monday-night pass still works at 02:00 on Tuesday. The guard app's
    // offline check (mobile/src/guard/offline/siteTime.ts) uses the same rule.
    if (minutes >= from) return onDay(isoWeekday)
    const yesterday = isoWeekday === 1 ? 7 : isoWeekday - 1
    return minutes <= to && onDay(yesterday)
}

module.exports = {
    ERROR_TYPES,
    gateError,
    notFound,
    forbidden,
    unauthenticated,
    invalid,
    getLive,
    loadGateWithSite,
    requireGateOperator,
    requireHostAt,
    visitEventData,
    entryEventData,
    deliveryEventData,
    createEntry,
    closeEntry,
    firstLevelHosts,
    askHosts,
    publishVisit,
    withVisitLock,
    localClock,
    isWithinRecurrence,
    minutesOf,
    utils,
}
