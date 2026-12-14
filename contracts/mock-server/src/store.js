// In-memory, stateful implementation of the Gate service contract (v1).
// The rules here mirror what the real apps/gate service must do, so the mobile
// apps and tests behave the same against either.

import { createHash, randomBytes, randomInt } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { GraphQLError } from 'graphql'

import { seedFactory, seedSociety } from './seed.js'

const here = dirname(fileURLToPath(import.meta.url))
const TERMS = {
    society: JSON.parse(readFileSync(join(here, '../../terms/society.json'), 'utf8')),
    factory: JSON.parse(readFileSync(join(here, '../../terms/factory.json'), 'utf8')),
}

// Contract 2.0 errors: extensions.code is broad, extensions.type names the gate rule (CHANGES-2.0.md, "Errors").
const ERRORS = {
    UNAUTHENTICATED: ['UNAUTHENTICATED', null],
    FORBIDDEN: ['FORBIDDEN', 'GATE_NOT_ALLOWED'],
    NOT_FOUND: ['NOT_FOUND', 'GATE_NOT_FOUND'],
    BAD_USER_INPUT: ['BAD_USER_INPUT', 'GATE_INVALID_INPUT'],
    WRONG_CREDENTIALS: ['BAD_USER_INPUT', 'GATE_WRONG_CREDENTIALS'],
    NO_SITE: ['BAD_USER_INPUT', 'GATE_NO_SITE'],
    VISIT_NOT_PENDING: ['BAD_USER_INPUT', 'VISIT_ALREADY_DECIDED'],
    ALREADY_EXITED: ['BAD_USER_INPUT', 'GATE_ALREADY_CLOSED'],
    DELIVERY_NOT_AT_GATE: ['BAD_USER_INPUT', 'GATE_ALREADY_CLOSED'],
    WRONG_OTP: ['BAD_USER_INPUT', 'DELIVERY_WRONG_OTP'],
    LAST_MANAGER: ['BAD_USER_INPUT', 'HOUSEHOLD_LAST_MANAGER'],
    INVITE_NOT_PENDING: ['BAD_USER_INPUT', 'GATE_ALREADY_CLOSED'],
}
export const fail = (kind, message) => {
    const [code, type] = ERRORS[kind] || [kind, null]
    throw new GraphQLError(message, { extensions: type ? { code, type } : { code } })
}
/** Contract 2.1 abuse limits: extensions.code TOO_MANY_REQUESTS with retryAfterSec. */
export const tooMany = (retryAfterSec, message = 'Too many attempts') => {
    const extensions = { code: 'TOO_MANY_REQUESTS', type: 'GATE_TOO_MANY_REQUESTS' }
    if (retryAfterSec !== null && retryAfterSec !== undefined) extensions.retryAfterSec = Math.max(1, Math.ceil(retryAfterSec))
    throw new GraphQLError(message, { extensions })
}

/** Contract 2.1 limits (CHANGES-2.1.md, "Abuse limits"). Tests and demos may override them. */
export const DEFAULT_LIMITS = {
    guardLoginFailures: 5, guardLoginWindowSec: 15 * 60,
    collectionOtpWrong: 5,
    guardNotFound: 30, guardNotFoundWindowSec: 10 * 60,
    authPerWindow: 20, authWindowSec: 60,
    invitesPerDay: 20,
}

const INVITE_TTL_MS = 7 * 24 * 3600 * 1000

/** Any common Indian phone spelling to E.164 (+91 by default, as the site's region). */
export function normalisePhone (raw) {
    const digits = String(raw || '').replace(/[\s()-]/g, '')
    if (/^\+\d{8,15}$/.test(digits)) return digits
    if (/^\d{10}$/.test(digits)) return `+91${digits}`
    if (/^0\d{10}$/.test(digits)) return `+91${digits.slice(1)}`
    if (/^91\d{10}$/.test(digits)) return `+${digits}`
    if (/^00\d{8,15}$/.test(digits)) return `+${digits.slice(2)}`
    return null
}

/** What Keystone's generated lists answer when access rules hide or refuse a record. */
export const accessDenied = () => {
    throw new GraphQLError('You do not have access to this resource', { extensions: { code: 'INTERNAL_SERVER_ERROR', name: 'AccessDeniedError' } })
}

const sha256 = (s) => createHash('sha256').update(s).digest('hex')

/**
 * Is a site-local moment inside a recurrence? Overnight windows (fromTime > toTime) run past
 * midnight: the part after midnight belongs to the previous day's entry in daysOfWeek.
 */
export function withinRecurrence (r, p) {
    if (r.fromTime < r.toTime) return r.daysOfWeek.includes(p.weekday) && p.time >= r.fromTime && p.time <= r.toTime
    const yesterday = p.weekday === 1 ? 7 : p.weekday - 1
    return (r.daysOfWeek.includes(p.weekday) && p.time >= r.fromTime) || (r.daysOfWeek.includes(yesterday) && p.time <= r.toTime)
}
const nowIso = () => new Date().toISOString()
let seq = 0
const newId = (prefix) => `${prefix}-${Date.now().toString(36)}-${(++seq).toString(36)}`

/** Site-local calendar parts for a Date. */
export function localParts (date, timeZone) {
    const f = new Intl.DateTimeFormat('en-GB', {
        timeZone, year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit', weekday: 'short', hourCycle: 'h23',
    })
    const p = Object.fromEntries(f.formatToParts(date).map(x => [x.type, x.value]))
    const weekday = { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 7 }[p.weekday]
    return { date: `${p.year}-${p.month}-${p.day}`, time: `${p.hour}:${p.minute}`, weekday, month: `${p.year}-${p.month}` }
}

export class Store {
    constructor ({ preset = 'society', autoApproveMs = 0, escalationTimeoutSec, guardPin = '1234', bus, push, limits } = {}) {
        this.limits = { ...DEFAULT_LIMITS, ...(limits || {}) }
        this.preset = preset
        this.autoApproveMs = Number(autoApproveMs) || 0
        this.escalationTimeoutSec = escalationTimeoutSec ? Number(escalationTimeoutSec) : null
        this.guardPin = guardPin
        this.bus = bus || (() => {})
        this.pushImpl = push || (() => {})
        this.timers = new Map()
        this.reset()
    }

    reset () {
        for (const t of this.timers?.values?.() || []) clearTimeout(t)
        this.timers = new Map()
        const seed = this.preset === 'factory' ? seedFactory() : seedSociety()
        const map = (rows) => new Map(rows.map(r => [r.id, { ...r }]))
        this.sites = map(seed.sites)
        this.gates = map(seed.gates)
        this.hostLocations = map(seed.hostLocations)
        this.hosts = map(seed.hosts)
        this.regularVisitors = map(seed.regularVisitors)
        this.guardDevices = new Map()
        this.visits = new Map()
        this.passes = new Map()
        this.attendances = new Map()
        this.deliveries = new Map()
        this.entryLogs = new Map()
        this.pushDevices = new Map()
        this.files = new Map()
        this.sessions = new Map()
        this.pushLog = []
        this.idempotent = new Map() // clientRequestId -> result
        // contract 2.1
        this.condoUsers = new Map()
        for (const h of seed.hosts) if (h.condoUserId) this.condoUsers.set(h.condoUserId, { condoUserId: h.condoUserId, name: h.name, phone: h.phone })
        for (const u of seed.condoUsers || []) this.condoUsers.set(u.condoUserId, { ...u })
        this.invites = new Map()
        this.removedHosts = new Map()
        this.signIns = [] // { condoUserId, at }
        this.otpWrong = new Map() // deliveryId -> wrong attempts since the code was issued
        this.resetLimits()
    }

    resetLimits () { this.hits = new Map() }

    /** Timestamps of `key` inside the window (oldest first), pruned. */
    windowHits (key, windowSec, now = Date.now()) {
        const list = (this.hits.get(key) || []).filter(t => t > now - windowSec * 1000)
        this.hits.set(key, list)
        return list
    }

    hit (key) { this.windowHits(key, 24 * 3600).push(Date.now()) }

    /** Refuse when `limit` hits already sit in the window; retryAfterSec is when the oldest that matters drops out. */
    checkLimit (key, limit, windowSec, message) {
        const list = this.windowHits(key, windowSec)
        if (list.length >= limit) tooMany((list[list.length - limit] + windowSec * 1000 - Date.now()) / 1000, message)
    }

    // ------------------------------------------------------------ helpers

    get (map, id, what) {
        const row = map.get(id)
        if (!row) fail('NOT_FOUND', `${what} ${id} not found`)
        return row
    }

    terms (siteId) { return TERMS[this.sites.get(siteId)?.siteType || 'society'] }

    hostsOfLocation (hostLocationId) {
        return [...this.hosts.values()].filter(h => h.hostLocationId === hostLocationId)
    }

    hostIdsForUser (condoUserId) {
        return [...this.hosts.values()].filter(h => h.condoUserId === condoUserId).map(h => h.id)
    }

    timeoutSec (siteId) { return this.escalationTimeoutSec ?? this.sites.get(siteId).approvalTimeoutSec }

    // ------------------------------------------------------------ auth

    session (token) {
        if (!token) return null
        return this.sessions.get(token) || null
    }

    requireSession (ctx) {
        if (!ctx.session) fail('UNAUTHENTICATED', 'Sign in first')
        return ctx.session
    }

    requireGuard (ctx) {
        const s = this.requireSession(ctx)
        if (s.role !== 'guard' && s.role !== 'site_admin') fail('FORBIDDEN', 'Guards only')
        return s
    }

    requireHost (ctx) {
        const s = this.requireSession(ctx)
        if (s.role !== 'host' && s.role !== 'site_admin') fail('FORBIDDEN', 'Hosts only')
        return s
    }

    /** Host locations the session may see. Guards and admins: the whole site. */
    visibleLocationIds (s) {
        if (s.role === 'host') return new Set(s.hostIds.map(id => this.hosts.get(id)?.hostLocationId).filter(Boolean))
        return new Set([...this.hostLocations.values()].filter(l => l.siteId === s.siteId).map(l => l.id))
    }

    canSeeLocation (s, hostLocationId) { return this.visibleLocationIds(s).has(hostLocationId) }

    hostForLocation (s, hostLocationId) {
        if (s.role === 'site_admin') return null
        const hostId = s.hostIds.find(id => this.hosts.get(id)?.hostLocationId === hostLocationId)
        if (!hostId) fail('FORBIDDEN', 'Not a host of this location')
        return this.hosts.get(hostId)
    }

    authenticateWithCondoToken ({ condoToken }, ip = 'local') {
        const L = this.limits
        this.checkLimit(`auth:${ip}`, L.authPerWindow, L.authWindowSec, 'Too many sign-in attempts')
        this.hit(`auth:${ip}`)
        let condoUserId = null
        let role = 'host'
        const m = /^demo-resident-(\d+)/.exec(condoToken || '')
        if (m) condoUserId = `condo-user-${m[1]}`
        else if ((condoToken || '').startsWith('demo-admin')) role = 'site_admin'
        else fail('WRONG_CREDENTIALS', 'Condo token is not valid (the mock accepts demo-resident-<n> or demo-admin)')
        if (condoUserId) this.acceptInvites(condoUserId)
        const hostIds = condoUserId ? this.hostIdsForUser(condoUserId) : []
        if (role === 'host' && hostIds.length === 0) fail('WRONG_CREDENTIALS', 'Condo token is not valid')
        if (condoUserId) this.signIns.push({ condoUserId, at: nowIso() })
        const siteId = hostIds.length ? this.hosts.get(hostIds[0]).siteId : [...this.sites.keys()][0]
        const token = `tok-${role}-${randomBytes(12).toString('hex')}`
        const session = { token, role, condoUserId, hostIds, siteId, guardDeviceId: null, name: hostIds.length ? this.hosts.get(hostIds[0]).name : 'Site admin' }
        this.sessions.set(token, session)
        return { token, session }
    }

    guardDutyLogin ({ gateId, deviceId, pin, guardName }) {
        const gate = this.get(this.gates, gateId, 'Gate')
        const key = `pin:${gateId}:${deviceId}`
        const L = this.limits
        this.checkLimit(key, L.guardLoginFailures, L.guardLoginWindowSec, 'Too many wrong PINs on this phone')
        if (pin !== this.guardPin) {
            this.hit(key)
            // as the real service: the failure that reaches the limit is itself answered TOO_MANY_REQUESTS
            this.checkLimit(key, L.guardLoginFailures, L.guardLoginWindowSec, 'Too many wrong PINs on this phone')
            fail('WRONG_CREDENTIALS', 'Wrong PIN')
        }
        this.hits.delete(key)
        let device = [...this.guardDevices.values()].find(d => d.deviceId === deviceId)
        if (!device) {
            device = { id: newId('gd'), gateId, deviceId, label: null, onDutyGuardName: guardName, lastSeenAt: nowIso() }
            this.guardDevices.set(device.id, device)
        }
        Object.assign(device, { gateId, onDutyGuardName: guardName, lastSeenAt: nowIso() })
        const token = `tok-guard-${randomBytes(12).toString('hex')}`
        const session = { token, role: 'guard', condoUserId: null, hostIds: [], siteId: gate.siteId, gateId, guardDeviceId: device.id, name: guardName }
        this.sessions.set(token, session)
        return { token, session }
    }

    registerPushDevice (ctx, { token, platform, app }) {
        const s = this.requireSession(ctx)
        const row = { id: newId('pd'), token, platform, app, sessionKey: s.condoUserId || s.guardDeviceId }
        for (const [id, d] of this.pushDevices) if (d.token === token) this.pushDevices.delete(id)
        this.pushDevices.set(row.id, row)
        return row
    }

    // ------------------------------------------------------------ events and push

    emit (siteId, type, data, { hostLocationIds = [], toGuards = true, toHosts = true, hostIds = null } = {}) {
        this.bus({ siteId, type, at: nowIso(), data, hostLocationIds, toGuards, toHosts, hostIds })
    }

    push (hostIds, kind, title, body, data = {}) {
        const users = [...new Set(hostIds.map(id => this.hosts.get(id)?.condoUserId).filter(Boolean))]
        const entry = { at: nowIso(), kind, title, body, data, condoUserIds: users }
        this.pushLog.push(entry)
        this.pushImpl(entry)
    }

    // ------------------------------------------------------------ visits

    guardGate (s, gateId) {
        const gate = this.get(this.gates, gateId, 'Gate')
        if (gate.siteId !== s.siteId) fail('FORBIDDEN', 'Gate belongs to another site')
        // a guard device works at the gate it signed in to (the real service answers the same)
        if (s.role === 'guard' && s.gateId && s.gateId !== gate.id) fail('FORBIDDEN', 'You are not on duty at this gate')
        return gate
    }

    remember (key, fn) {
        if (!key) return fn()
        if (this.idempotent.has(key)) return this.idempotent.get(key)
        const result = fn()
        this.idempotent.set(key, result)
        return result
    }

    createVisitRequest (ctx, input) {
        const s = this.requireGuard(ctx)
        return this.remember(input.clientRequestId && `visit:${input.clientRequestId}`, () => {
            const gate = this.guardGate(s, input.gateId)
            const loc = this.get(this.hostLocations, input.hostLocationId, 'HostLocation')
            if (loc.siteId !== gate.siteId) fail('NOT_FOUND', 'HostLocation not found') // another site's location is invisible, as on the real service
            if (!input.visitorName?.trim()) fail('BAD_USER_INPUT', 'visitorName is required')
            const now = Date.now()
            const visit = {
                id: newId('visit'), gateId: gate.id, hostLocationId: loc.id,
                visitorName: input.visitorName.trim(), visitorPhone: input.visitorPhone || null,
                photoId: input.photoId || null, purpose: input.purpose, note: input.note || null,
                status: 'pending', escalationLevel: 1,
                nextEscalationAt: new Date(now + this.timeoutSec(gate.siteId) * 1000).toISOString(),
                decidedById: null, decidedAt: null, createdByDeviceId: s.guardDeviceId, passId: null,
                clientRequestId: input.clientRequestId || null, createdAt: nowIso(), updatedAt: nowIso(),
            }
            this.visits.set(visit.id, visit)
            this.askLevel(visit, 1)
            this.emit(gate.siteId, 'visit.created', visit, { hostLocationIds: [loc.id], toGuards: false })
            this.schedule(visit)
            if (this.autoApproveMs > 0) {
                setTimeout(() => {
                    const v = this.visits.get(visit.id)
                    const first = this.hostsOfLocation(v.hostLocationId).sort((a, b) => a.escalationOrder - b.escalationOrder)[0]
                    if (v?.status === 'pending' && first) this.applyDecision(v, first, 'approve')
                }, this.autoApproveMs).unref?.()
            }
            return visit
        })
    }

    askLevel (visit, level) {
        const hosts = this.hostsOfLocation(visit.hostLocationId).filter(h => h.receivesApprovals && h.escalationOrder === level)
        const loc = this.hostLocations.get(visit.hostLocationId)
        this.push(hosts.map(h => h.id), 'visit_approval', `${visit.visitorName} is at the gate`,
            `${visit.purpose} for ${loc.name}. Approve, deny or leave at gate.`, { visitId: visit.id })
        return hosts
    }

    schedule (visit) {
        clearTimeout(this.timers.get(visit.id))
        const ms = new Date(visit.nextEscalationAt).getTime() - Date.now()
        const t = setTimeout(() => this.escalate(visit.id), Math.max(0, ms))
        t.unref?.()
        this.timers.set(visit.id, t)
    }

    /** One escalation step: ask the next order of hosts, or give up with no_response. */
    escalate (visitId) {
        const visit = this.get(this.visits, visitId, 'Visit')
        if (visit.status !== 'pending') return visit
        const site = this.sites.get(this.gates.get(visit.gateId).siteId)
        const orders = [...new Set(this.hostsOfLocation(visit.hostLocationId).filter(h => h.receivesApprovals).map(h => h.escalationOrder))]
        const next = orders.filter(o => o > visit.escalationLevel && o <= site.maxEscalationLevel).sort((a, b) => a - b)[0]
        if (next) {
            visit.escalationLevel = next
            visit.nextEscalationAt = new Date(Date.now() + this.timeoutSec(site.id) * 1000).toISOString()
            visit.updatedAt = nowIso()
            const asked = this.askLevel(visit, next)
            this.emit(site.id, 'visit.escalated', { visit, level: next, hostIds: asked.map(h => h.id) },
                { hostLocationIds: [visit.hostLocationId] })
            this.schedule(visit)
        } else {
            visit.status = 'no_response'
            visit.nextEscalationAt = null
            visit.updatedAt = nowIso()
            clearTimeout(this.timers.get(visit.id))
            this.emit(site.id, 'visit.updated', visit, { hostLocationIds: [visit.hostLocationId] })
        }
        return visit
    }

    decideVisitRequest (ctx, { visitId, decision }) {
        const s = this.requireHost(ctx)
        const visit = this.get(this.visits, visitId, 'Visit')
        if (!this.canSeeLocation(s, visit.hostLocationId)) fail('NOT_FOUND', `Visit ${visitId} not found`)
        const host = this.hostForLocation(s, visit.hostLocationId)
        if (visit.status !== 'pending') fail('VISIT_NOT_PENDING', `Visit is already ${visit.status}`)
        return this.applyDecision(visit, host, decision)
    }

    applyDecision (visit, host, decision) {
        const status = { approve: 'approved', deny: 'denied', leave_at_gate: 'leave_at_gate' }[decision]
        if (!status) fail('BAD_USER_INPUT', 'Unknown decision')
        Object.assign(visit, { status, decidedById: host?.id || null, decidedAt: nowIso(), nextEscalationAt: null, updatedAt: nowIso() })
        clearTimeout(this.timers.get(visit.id))
        const siteId = this.gates.get(visit.gateId).siteId
        this.emit(siteId, 'visit.updated', visit, { hostLocationIds: [visit.hostLocationId] })
        if (status === 'approved') this.openEntry(visit.gateId, 'visit', visit.id, visit.visitorName, visit.hostLocationId)
        return visit
    }

    cancelVisitRequest (ctx, { visitId }) {
        const s = this.requireGuard(ctx)
        const visit = this.get(this.visits, visitId, 'Visit')
        this.guardGate(s, visit.gateId)
        if (visit.status !== 'pending') fail('VISIT_NOT_PENDING', `Visit is already ${visit.status}`)
        Object.assign(visit, { status: 'cancelled', nextEscalationAt: null, updatedAt: nowIso() })
        clearTimeout(this.timers.get(visit.id))
        this.emit(this.gates.get(visit.gateId).siteId, 'visit.updated', visit, { hostLocationIds: [visit.hostLocationId] })
        return visit
    }

    // ------------------------------------------------------------ entry log

    openEntry (gateId, kind, sourceId, personName, hostLocationId) {
        const row = { id: newId('entry'), gateId, kind, sourceId, personName, hostLocationId: hostLocationId || null, inAt: nowIso(), outAt: null, exitGateId: null }
        this.entryLogs.set(row.id, row)
        this.emit(this.gates.get(gateId).siteId, 'entry.created', row, { hostLocationIds: hostLocationId ? [hostLocationId] : [] })
        return row
    }

    markExit (ctx, { entryLogId, gateId, clientRequestId }) {
        const s = this.requireGuard(ctx)
        const gate = this.guardGate(s, gateId)
        // Contract 1.1: a replayed clientRequestId returns the same EntryLog unchanged.
        return this.remember(clientRequestId && `exit:${clientRequestId}`, () => this.doMarkExit(gate, entryLogId))
    }

    doMarkExit (gate, entryLogId) {
        const row = this.get(this.entryLogs, entryLogId, 'EntryLog')
        if (this.gates.get(row.gateId).siteId !== gate.siteId) fail('NOT_FOUND', 'EntryLog not found')
        if (row.outAt) fail('ALREADY_EXITED', 'Already marked as exited')
        row.outAt = nowIso()
        row.exitGateId = gate.id
        if (row.kind === 'regular_visitor') {
            const att = this.attendances.get(row.sourceId)
            if (att && !att.outAt) att.outAt = row.outAt
        }
        this.emit(gate.siteId, 'entry.exited', row, { hostLocationIds: row.hostLocationId ? [row.hostLocationId] : [] })
        return row
    }

    // ------------------------------------------------------------ passes

    uniqueCode (taken) {
        for (;;) {
            const code = String(randomInt(0, 1000000)).padStart(6, '0')
            if (!taken.has(code)) return code
        }
    }

    createGuestPass (ctx, input) {
        const s = this.requireHost(ctx)
        const loc = this.get(this.hostLocations, input.hostLocationId, 'HostLocation')
        if (!this.canSeeLocation(s, loc.id)) fail('FORBIDDEN', 'Not a host of this location')
        const host = this.hostForLocation(s, loc.id) || this.hostsOfLocation(loc.id)[0]
        if (!input.visitorName?.trim()) fail('BAD_USER_INPUT', 'visitorName is required')
        const validFrom = new Date(input.validFrom)
        const validTo = new Date(input.validTo)
        if (!(validTo > validFrom)) fail('BAD_USER_INPUT', 'validTo must be after validFrom')
        if (validTo <= new Date()) fail('BAD_USER_INPUT', 'validTo is in the past')
        if (input.kind === 'recurring' && !input.recurrence) fail('BAD_USER_INPUT', 'recurrence is required for recurring passes')
        if (input.recurrence) {
            const r = input.recurrence
            if (!r.daysOfWeek.length || r.daysOfWeek.some(d => d < 1 || d > 7)) fail('BAD_USER_INPUT', 'daysOfWeek must be 1..7')
            if (!/^\d\d:\d\d$/.test(r.fromTime) || !/^\d\d:\d\d$/.test(r.toTime)) fail('BAD_USER_INPUT', 'fromTime and toTime must be HH:MM')
            // fromTime after toTime is an overnight window (e.g. 18:00-09:00), as on the real service
            if (r.fromTime === r.toTime) fail('BAD_USER_INPUT', 'fromTime and toTime must differ')
        }
        const now = new Date()
        const taken = new Set([...this.passes.values()]
            .filter(p => this.hostLocations.get(p.hostLocationId).siteId === loc.siteId && !p.isRevoked && new Date(p.validTo) >= now)
            .map(p => p.code))
        const pass = {
            id: newId('pass'), hostLocationId: loc.id, issuedById: host.id,
            visitorName: input.visitorName.trim(), visitorPhone: input.visitorPhone || null, kind: input.kind,
            code: this.uniqueCode(taken), qrToken: `pq-${randomBytes(12).toString('hex')}`,
            validFrom: validFrom.toISOString(), validTo: validTo.toISOString(),
            recurrence: input.kind === 'recurring' ? { ...input.recurrence } : null,
            maxUses: input.maxUses !== undefined && input.maxUses !== null ? input.maxUses : (input.kind === 'one_time' ? 1 : null),
            uses: 0, isRevoked: false, createdAt: nowIso(),
        }
        this.passes.set(pass.id, pass)
        return pass
    }

    shareText (pass) {
        const loc = this.hostLocations.get(pass.hostLocationId)
        const site = this.sites.get(loc.siteId)
        const fmt = (iso) => new Intl.DateTimeFormat('en-IN', { timeZone: site.timezone, dateStyle: 'medium', timeStyle: 'short' }).format(new Date(iso))
        const validity = pass.recurrence
            ? `${pass.recurrence.fromTime}–${pass.recurrence.toTime} on days ${pass.recurrence.daysOfWeek.join(',')} until ${fmt(pass.validTo)}`
            : `${fmt(pass.validFrom)} to ${fmt(pass.validTo)}`
        return this.terms(site.id).shareText
            .replace('{site}', site.name).replace('{hostLocation}', loc.name)
            .replace('{code}', pass.code).replace('{validity}', validity)
    }

    revokeGuestPass (ctx, { passId }) {
        const s = this.requireHost(ctx)
        const pass = this.get(this.passes, passId, 'Pass')
        if (!this.canSeeLocation(s, pass.hostLocationId)) fail('NOT_FOUND', `Pass ${passId} not found`)
        pass.isRevoked = true
        return pass
    }

    /** Why a pass can't be used right now at this site, or null if it can. */
    passProblem (pass, siteId, at = new Date()) {
        const loc = this.hostLocations.get(pass.hostLocationId)
        if (loc.siteId !== siteId) return 'wrong_site'
        if (pass.isRevoked) return 'revoked'
        if (at < new Date(pass.validFrom)) return 'not_yet_valid'
        if (at > new Date(pass.validTo)) return 'expired'
        if (pass.recurrence) {
            const p = localParts(at, this.sites.get(siteId).timezone)
            const r = pass.recurrence
            if (!withinRecurrence(r, p)) return 'outside_time_window'
        }
        if (pass.maxUses !== null && pass.uses >= pass.maxUses) return 'used_up'
        return null
    }

    verifyPass (ctx, input) {
        const s = this.requireGuard(ctx)
        if (!!input.code === !!input.qrToken) fail('BAD_USER_INPUT', 'Give exactly one of code or qrToken')
        return this.remember(input.clientRequestId && `pass:${input.clientRequestId}`, () => this.countNotFound(s, () => {
            const gate = this.guardGate(s, input.gateId)
            const all = [...this.passes.values()]
            let pass
            if (input.qrToken) {
                pass = all.find(p => p.qrToken === input.qrToken)
            } else {
                const here = all.filter(p => p.code === input.code && this.hostLocations.get(p.hostLocationId).siteId === gate.siteId)
                // prefer a currently usable pass if an old one shares the code
                pass = here.find(p => !this.passProblem(p, gate.siteId)) || here.sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0]
                if (!pass && all.some(p => p.code === input.code)) return { ok: false, reason: 'wrong_site', pass: null, entryLog: null }
            }
            if (!pass) return { ok: false, reason: 'not_found', pass: null, entryLog: null }
            const reason = this.passProblem(pass, gate.siteId)
            if (reason) return { ok: false, reason, pass: reason === 'wrong_site' ? null : pass, entryLog: null }
            pass.uses += 1
            const entryLog = this.openEntry(gate.id, 'pass', pass.id, pass.visitorName, pass.hostLocationId)
            this.push([pass.issuedById], 'visitor_arrived', `${pass.visitorName} has arrived`,
                `Entered at ${gate.name} with your pass.`, { entryLogId: entryLog.id })
            return { ok: true, reason: null, pass, entryLog }
        }))
    }

    /** Contract 2.1: a guard device gets guardNotFound not-found answers per window, then is refused. */
    countNotFound (s, fn) {
        const key = `nf:${s.guardDeviceId || s.token}`
        const L = this.limits
        this.checkLimit(key, L.guardNotFound, L.guardNotFoundWindowSec, 'Too many unknown codes from this phone')
        const result = fn()
        if (result?.reason === 'not_found') this.hit(key)
        return result
    }

    // ------------------------------------------------------------ regular visitors

    findRegular (siteId, { code, qrToken }) {
        if (!!code === !!qrToken) fail('BAD_USER_INPUT', 'Give exactly one of code or qrToken')
        return [...this.regularVisitors.values()].find(r => r.siteId === siteId && (code ? r.accessCode === code : r.qrToken === qrToken))
    }

    openAttendance (rvId) { return [...this.attendances.values()].find(a => a.regularVisitorId === rvId && !a.outAt) }

    checkInRegularVisitor (ctx, input) {
        const s = this.requireGuard(ctx)
        return this.remember(input.clientRequestId && `rvin:${input.clientRequestId}`, () => this.countNotFound(s, () => {
            const gate = this.guardGate(s, input.gateId)
            const rv = this.findRegular(gate.siteId, input)
            if (!rv) return { ok: false, reason: 'not_found', attendance: null, regularVisitor: null }
            if (!rv.isActive) return { ok: false, reason: 'inactive', attendance: null, regularVisitor: rv }
            const today = localParts(new Date(), this.sites.get(gate.siteId).timezone).date
            if (rv.permitExpiresOn && rv.permitExpiresOn < today) return { ok: false, reason: 'permit_expired', attendance: null, regularVisitor: rv }
            if (this.openAttendance(rv.id)) return { ok: false, reason: 'already_inside', attendance: this.openAttendance(rv.id), regularVisitor: rv }
            const att = { id: newId('att'), regularVisitorId: rv.id, gateId: gate.id, inAt: nowIso(), outAt: null }
            this.attendances.set(att.id, att)
            const entry = this.openEntry(gate.id, 'regular_visitor', att.id, rv.name, rv.hostLocationIds[0])
            att.entryLogId = entry.id
            this.emit(gate.siteId, 'attendance.updated', { ...att, regularVisitor: { id: rv.id, name: rv.name } }, { hostLocationIds: rv.hostLocationIds })
            if (rv.entryAlertsEnabled) {
                const hostIds = rv.hostLocationIds.flatMap(l => this.hostsOfLocation(l).map(h => h.id))
                this.push(hostIds, 'regular_visitor_entry', `${rv.name} has arrived`, `Checked in at ${gate.name}.`, { entryLogId: entry.id })
            }
            return { ok: true, reason: null, attendance: att, regularVisitor: rv }
        }))
    }

    checkOutRegularVisitor (ctx, input) {
        const s = this.requireGuard(ctx)
        return this.remember(input.clientRequestId && `rvout:${input.clientRequestId}`, () => this.countNotFound(s, () => {
            const gate = this.guardGate(s, input.gateId)
            const rv = this.findRegular(gate.siteId, input)
            if (!rv) return { ok: false, reason: 'not_found', attendance: null, regularVisitor: null }
            const att = this.openAttendance(rv.id)
            if (!att) return { ok: false, reason: 'not_inside', attendance: null, regularVisitor: rv }
            att.outAt = nowIso()
            const entry = att.entryLogId && this.entryLogs.get(att.entryLogId)
            if (entry && !entry.outAt) {
                entry.outAt = att.outAt
                entry.exitGateId = gate.id
                this.emit(gate.siteId, 'entry.exited', entry, { hostLocationIds: rv.hostLocationIds })
            }
            this.emit(gate.siteId, 'attendance.updated', { ...att, regularVisitor: { id: rv.id, name: rv.name } }, { hostLocationIds: rv.hostLocationIds })
            return { ok: true, reason: null, attendance: att, regularVisitor: rv }
        }))
    }

    createRegularVisitor (ctx, input) {
        const s = this.requireHost(ctx)
        if (input.siteId !== s.siteId) fail('FORBIDDEN', 'Another site')
        if (!input.hostLocationIds?.length) fail('BAD_USER_INPUT', 'Link at least one location')
        for (const id of input.hostLocationIds) if (!this.canSeeLocation(s, id)) fail('FORBIDDEN', 'You can only link your own locations')
        const taken = new Set([...this.regularVisitors.values()].filter(r => r.siteId === s.siteId).map(r => r.accessCode))
        const rv = {
            id: newId('rv'), siteId: s.siteId, name: input.name.trim(), phone: input.phone || null, photo: null, photoId: input.photoId || null,
            role: input.role, hostLocationIds: [...input.hostLocationIds], accessCode: this.uniqueCode(taken),
            qrToken: `rvqr-${randomBytes(10).toString('hex')}`, permitExpiresOn: input.permitExpiresOn || null,
            entryAlertsEnabled: true, isActive: true,
        }
        this.regularVisitors.set(rv.id, rv)
        return rv
    }

    updateRegularVisitor (ctx, id, input) {
        const s = this.requireHost(ctx)
        const rv = this.get(this.regularVisitors, id, 'RegularVisitor')
        if (!rv.hostLocationIds.some(l => this.canSeeLocation(s, l))) fail('NOT_FOUND', `RegularVisitor ${id} not found`)
        if (input.hostLocationIds) for (const l of input.hostLocationIds) if (!this.canSeeLocation(s, l) && !rv.hostLocationIds.includes(l)) fail('FORBIDDEN', 'You can only link your own locations')
        for (const k of ['name', 'phone', 'role', 'hostLocationIds', 'permitExpiresOn', 'entryAlertsEnabled', 'isActive']) {
            if (input[k] !== undefined) rv[k] = input[k]
        }
        if (input.photoId) rv.photoId = input.photoId
        return rv
    }

    attendanceMonth (ctx, { regularVisitorId, month }) {
        const s = this.requireSession(ctx)
        const rv = this.get(this.regularVisitors, regularVisitorId, 'RegularVisitor')
        if (!rv.hostLocationIds.some(l => this.canSeeLocation(s, l))) fail('NOT_FOUND', 'RegularVisitor not found')
        if (!/^\d{4}-\d{2}$/.test(month)) fail('BAD_USER_INPUT', 'month must be YYYY-MM')
        const tz = this.sites.get(rv.siteId).timezone
        const byDay = new Map()
        for (const a of this.attendances.values()) {
            if (a.regularVisitorId !== rv.id) continue
            const p = localParts(new Date(a.inAt), tz)
            if (p.month !== month) continue
            const d = byDay.get(p.date) || { date: p.date, inAt: a.inAt, outAt: a.outAt, minutes: 0 }
            if (a.inAt < d.inAt) d.inAt = a.inAt
            if (a.outAt && (!d.outAt || a.outAt > d.outAt)) d.outAt = a.outAt
            if (a.outAt) d.minutes += Math.round((new Date(a.outAt) - new Date(a.inAt)) / 60000)
            byDay.set(p.date, d)
        }
        const days = [...byDay.values()].sort((a, b) => a.date.localeCompare(b.date)).map(d => ({ ...d, minutes: d.outAt ? d.minutes : null }))
        return { regularVisitor: rv, month, days, daysPresent: days.length }
    }

    // ------------------------------------------------------------ deliveries

    logDelivery (ctx, input) {
        const s = this.requireGuard(ctx)
        return this.remember(input.clientRequestId && `delivery:${input.clientRequestId}`, () => {
            const gate = this.guardGate(s, input.gateId)
            const loc = this.get(this.hostLocations, input.hostLocationId, 'HostLocation')
            if (loc.siteId !== gate.siteId) fail('NOT_FOUND', 'HostLocation not found') // another site's location is invisible, as on the real service
            if (input.visitId) {
                const v = this.get(this.visits, input.visitId, 'Visit')
                if (v.hostLocationId !== loc.id || v.status !== 'leave_at_gate') fail('BAD_USER_INPUT', 'Visit is not a leave-at-gate delivery for this location')
            }
            const d = {
                id: newId('delivery'), hostLocationId: loc.id, gateId: gate.id, courier: input.courier || null,
                note: input.note || null, photoId: input.photoId || null, status: 'at_gate', visitId: input.visitId || null,
                receivedAt: nowIso(), collectedAt: null, collectionOtp: String(randomInt(0, 1000000)).padStart(6, '0'),
            }
            this.deliveries.set(d.id, d)
            this.emit(gate.siteId, 'delivery.updated', d, { hostLocationIds: [loc.id] })
            this.push(this.hostsOfLocation(loc.id).map(h => h.id), 'delivery_received', 'A parcel is waiting at the gate',
                `${d.courier || 'Courier'} left it at ${gate.name}. Your collection code: ${d.collectionOtp}`, { deliveryId: d.id })
            return d
        })
    }

    collectDelivery (ctx, { deliveryId, otp }) {
        const s = this.requireSession(ctx)
        const d = this.get(this.deliveries, deliveryId, 'Delivery')
        if (!this.canSeeLocation(s, d.hostLocationId)) fail('NOT_FOUND', `Delivery ${deliveryId} not found`)
        if (d.status !== 'at_gate') fail('DELIVERY_NOT_AT_GATE', `Delivery is ${d.status}`)
        // contract 2.1: after collectionOtpWrong wrong codes the code is dead until the host regenerates it
        if (d.collectionOtp === null) tooMany(null, 'The collection code was blocked after too many wrong tries. Ask the resident for a new one.')
        if (String(otp) !== d.collectionOtp) {
            const wrong = (this.otpWrong.get(d.id) || 0) + 1
            this.otpWrong.set(d.id, wrong)
            if (wrong >= this.limits.collectionOtpWrong) {
                // as the real service: the wrong code that reaches the limit kills the code and says so
                d.collectionOtp = null
                tooMany(null, 'The collection code was blocked after too many wrong tries. Ask the resident for a new one.')
            }
            fail('WRONG_OTP', 'Collection code does not match')
        }
        d.status = 'collected'
        d.collectedAt = nowIso()
        const siteId = this.gates.get(d.gateId).siteId
        this.emit(siteId, 'delivery.updated', d, { hostLocationIds: [d.hostLocationId] })
        this.push(this.hostsOfLocation(d.hostLocationId).map(h => h.id), 'delivery_collected', 'Parcel collected', 'Your parcel was collected from the gate.', { deliveryId: d.id })
        return d
    }

    // ------------------------------------------------------------ reads

    insideNow (ctx, { gateId }) {
        const s = this.requireSession(ctx)
        const gate = this.get(this.gates, gateId, 'Gate')
        if (gate.siteId !== s.siteId) fail('FORBIDDEN', 'Another site')
        const locs = this.visibleLocationIds(s)
        return [...this.entryLogs.values()]
            .filter(e => !e.outAt && this.gates.get(e.gateId).siteId === gate.siteId && e.kind !== 'delivery')
            .filter(e => s.role !== 'host' || (e.hostLocationId && locs.has(e.hostLocationId)))
            .sort((a, b) => b.inAt.localeCompare(a.inAt))
    }

    offlineSnapshot (ctx, { gateId }) {
        const s = this.requireGuard(ctx)
        const gate = this.guardGate(s, gateId)
        const now = new Date()
        const site = gate.siteId
        const passes = [...this.passes.values()]
            .filter(p => this.hostLocations.get(p.hostLocationId).siteId === site && !p.isRevoked && new Date(p.validTo) >= now
                && (p.maxUses === null || p.uses < p.maxUses))
            .map(p => ({
                passId: p.id, codeHash: sha256(`${site}:${p.code}`), qrHash: sha256(`${site}:${p.qrToken}`),
                visitorName: p.visitorName, hostLocationId: p.hostLocationId, validFrom: p.validFrom, validTo: p.validTo,
                recurrence: p.recurrence, usesLeft: p.maxUses === null ? null : p.maxUses - p.uses,
            }))
        const today = localParts(now, this.sites.get(site).timezone).date
        const regularVisitors = [...this.regularVisitors.values()]
            .filter(r => r.siteId === site && r.isActive && (!r.permitExpiresOn || r.permitExpiresOn >= today))
            .map(r => ({
                regularVisitorId: r.id, codeHash: sha256(`${site}:${r.accessCode}`), qrHash: sha256(`${site}:${r.qrToken}`),
                name: r.name, role: r.role, hostLocationIds: r.hostLocationIds, permitExpiresOn: r.permitExpiresOn,
            }))
        return {
            gate, generatedAt: now.toISOString(), validUntil: new Date(now.getTime() + 12 * 3600 * 1000).toISOString(),
            passes, regularVisitors, hostLocations: [...this.hostLocations.values()].filter(l => l.siteId === site),
        }
    }

    hostsForLocation (ctx, { hostLocationId }) {
        const s = this.requireSession(ctx)
        if (!this.canSeeLocation(s, hostLocationId)) fail('NOT_FOUND', 'HostLocation not found')
        const hosts = this.hostsOfLocation(hostLocationId).sort((a, b) => a.escalationOrder - b.escalationOrder)
        if (s.role !== 'guard') return hosts
        // guards get phone numbers only once a visit for this location has escalated or gone unanswered
        // ... and a no_response keeps them visible for 30 minutes, as on the real service
        const recent = Date.now() - 30 * 60 * 1000
        const escalated = [...this.visits.values()].some(v => v.hostLocationId === hostLocationId
            && ((v.status === 'pending' && v.escalationLevel > 1) || (v.status === 'no_response' && new Date(v.updatedAt).getTime() >= recent)))
        return hosts.map(h => ({ ...h, phone: escalated ? h.phone : null }))
    }
    // ------------------------------------------------------------ household (contract 2.1)

    isManager (host) { return host?.escalationOrder === 1 }

    managersOf (hostLocationId) { return this.hostsOfLocation(hostLocationId).filter(h => this.isManager(h)) }

    /** Manager of the location, or a site admin of its site; anyone else gets Keystone's access error. */
    requireManager (ctx, hostLocationId) {
        const s = this.requireSession(ctx)
        const loc = this.hostLocations.get(hostLocationId)
        if (!loc || loc.siteId !== s.siteId) accessDenied()
        if (s.role === 'site_admin') return { s, host: null, loc }
        if (s.role !== 'host') accessDenied()
        const host = s.hostIds.map(id => this.hosts.get(id)).find(h => h?.hostLocationId === hostLocationId)
        if (!host || !this.isManager(host)) accessDenied()
        return { s, host, loc }
    }

    refreshInvite (inv) {
        if (inv.status === 'pending' && new Date(inv.expiresAt) <= new Date()) inv.status = 'expired'
        return inv
    }

    householdMembers (ctx, { hostLocationId }) {
        const s = this.requireSession(ctx)
        if (s.role === 'guard') accessDenied()
        if (!this.canSeeLocation(s, hostLocationId)) accessDenied()
        const mine = new Set(s.hostIds)
        return this.hostsOfLocation(hostLocationId)
            .sort((a, b) => a.escalationOrder - b.escalationOrder || a.name.localeCompare(b.name))
            .map(h => ({ host: h, isManager: this.isManager(h), isMe: mine.has(h.id) }))
    }

    householdInvitesFor (ctx) {
        const s = this.requireSession(ctx)
        if (s.role === 'guard') accessDenied()
        const locs = this.visibleLocationIds(s)
        return [...this.invites.values()].map(i => this.refreshInvite(i)).filter(i => locs.has(i.hostLocationId))
    }

    inviteHouseholdMember (ctx, input) {
        const { s, host, loc } = this.requireManager(ctx, input.hostLocationId)
        const L = this.limits
        const who = `invite:${s.condoUserId || s.token}`
        this.checkLimit(who, L.invitesPerDay, 24 * 3600, 'Too many invitations today')
        const phone = normalisePhone(input.phone)
        if (!phone) fail('BAD_USER_INPUT', 'Phone number is not valid')
        if (!input.name?.trim()) fail('BAD_USER_INPUT', 'name is required')
        if (this.hostsOfLocation(loc.id).some(h => h.phone === phone)) fail('BAD_USER_INPUT', 'This phone is already a member here')
        this.hit(who)
        const existing = [...this.invites.values()].map(i => this.refreshInvite(i))
            .find(i => i.hostLocationId === loc.id && i.invitedPhone === phone && i.status === 'pending')
        if (existing) {
            existing.expiresAt = new Date(Date.now() + INVITE_TTL_MS).toISOString()
            existing.updatedAt = nowIso()
            return existing
        }
        const inv = {
            id: newId('invite'), hostLocationId: loc.id, invitedName: input.name.trim(), invitedPhone: phone,
            relation: input.relation, receivesApprovals: input.receivesApprovals ?? true, status: 'pending',
            invitedById: host?.id || null, expiresAt: new Date(Date.now() + INVITE_TTL_MS).toISOString(),
            acceptedAt: null, acceptedHostId: null, createdAt: nowIso(), updatedAt: nowIso(),
        }
        this.invites.set(inv.id, inv)
        return inv
    }

    revokeHouseholdInvite (ctx, { inviteId }) {
        const inv = this.invites.get(inviteId)
        if (!inv) accessDenied()
        this.requireManager(ctx, inv.hostLocationId)
        this.refreshInvite(inv)
        if (inv.status !== 'pending') fail('INVITE_NOT_PENDING', `Invite is already ${inv.status}`)
        inv.status = 'revoked'
        inv.updatedAt = nowIso()
        return inv
    }

    /** At sign-in: every pending, unexpired invite for this Condo user's phone becomes a Host. */
    acceptInvites (condoUserId) {
        const user = this.condoUsers.get(condoUserId)
        if (!user?.phone) return
        for (const inv of this.invites.values()) {
            this.refreshInvite(inv)
            if (inv.status !== 'pending' || inv.invitedPhone !== user.phone) continue
            const loc = this.hostLocations.get(inv.hostLocationId)
            const already = this.hostsOfLocation(loc.id).find(h => h.condoUserId === condoUserId)
            let hostId = already?.id
            if (!already) {
                const order = Math.max(0, ...this.hostsOfLocation(loc.id).map(h => h.escalationOrder)) + 1
                const host = {
                    id: newId('host'), siteId: loc.siteId, hostLocationId: loc.id, name: user.name || inv.invitedName,
                    phone: user.phone, condoUserId, escalationOrder: order, receivesApprovals: inv.receivesApprovals,
                    isLocationHead: false,
                }
                this.hosts.set(host.id, host)
                hostId = host.id
            }
            inv.status = 'accepted'
            inv.acceptedAt = nowIso()
            inv.acceptedHostId = hostId
            inv.updatedAt = inv.acceptedAt
        }
    }

    removeHouseholdMember (ctx, { hostId }) {
        const target = this.hosts.get(hostId)
        if (!target) accessDenied()
        this.requireManager(ctx, target.hostLocationId)
        if (this.isManager(target) && this.managersOf(target.hostLocationId).length === 1) fail('LAST_MANAGER', 'A flat needs at least one manager')
        this.hosts.delete(hostId)
        const removed = { ...target, deletedAt: nowIso() }
        this.removedHosts.set(hostId, removed)
        return removed
    }

    updateHouseholdMember (ctx, { hostId, receivesApprovals, escalationOrder }) {
        const target = this.hosts.get(hostId)
        if (!target) accessDenied()
        this.requireManager(ctx, target.hostLocationId)
        if (escalationOrder !== undefined && escalationOrder !== null) {
            if (!Number.isInteger(escalationOrder) || escalationOrder < 1) fail('BAD_USER_INPUT', 'escalationOrder must be 1 or more')
            if (escalationOrder !== 1 && this.isManager(target) && this.managersOf(target.hostLocationId).length === 1) {
                fail('LAST_MANAGER', 'A flat needs at least one manager')
            }
            target.escalationOrder = escalationOrder
        }
        if (receivesApprovals !== undefined && receivesApprovals !== null) target.receivesApprovals = receivesApprovals
        return target
    }

    // ------------------------------------------------------------ deliveries (contract 2.1)

    regenerateCollectionOtp (ctx, { deliveryId }) {
        const s = this.requireSession(ctx)
        if (s.role === 'guard') accessDenied()
        const d = this.deliveries.get(deliveryId)
        if (!d || !this.canSeeLocation(s, d.hostLocationId)) accessDenied()
        if (d.status !== 'at_gate') fail('DELIVERY_NOT_AT_GATE', `Delivery is ${d.status}`)
        let otp
        do otp = String(randomInt(0, 1000000)).padStart(6, '0'); while (otp === d.collectionOtp)
        d.collectionOtp = otp
        this.otpWrong.delete(d.id)
        this.emit(this.gates.get(d.gateId).siteId, 'delivery.updated', d, { hostLocationIds: [d.hostLocationId] })
        return d
    }

    // ------------------------------------------------------------ pilot metrics (contract 2.1)

    pilotMetrics (ctx, { siteId, from, to }) {
        const s = this.requireSession(ctx)
        if (s.role !== 'site_admin' || s.siteId !== siteId) accessDenied()
        const site = this.get(this.sites, siteId, 'Site')
        const a = new Date(from)
        const b = new Date(to)
        if (Number.isNaN(a.getTime()) || Number.isNaN(b.getTime()) || !(b > a)) fail('BAD_USER_INPUT', 'from and to must be ISO times with to after from')
        if (b - a > 366 * 24 * 3600 * 1000) fail('BAD_USER_INPUT', 'The period can be at most 366 days')
        const inRange = (iso) => iso && new Date(iso) >= a && new Date(iso) < b
        const atSite = (gateId) => this.gates.get(gateId)?.siteId === siteId
        const visits = [...this.visits.values()].filter(v => atSite(v.gateId) && inRange(v.createdAt))
        const count = (rows, key, keys) => Object.fromEntries(keys.map(k => [k, rows.filter(r => r[key] === k).length]))
        const decided = visits.filter(v => ['approved', 'denied', 'leave_at_gate'].includes(v.status) && v.decidedAt)
        const closed = visits.filter(v => v.status !== 'pending')
        const secs = decided.map(v => (new Date(v.decidedAt) - new Date(v.createdAt)) / 1000).sort((x, y) => x - y)
        const pct = (q) => {
            if (!secs.length) return null
            const i = (secs.length - 1) * q
            const lo = Math.floor(i)
            return secs[lo] + (secs[Math.ceil(i)] - secs[lo]) * (i - lo)
        }
        const entries = [...this.entryLogs.values()].filter(e => atSite(e.gateId) && inRange(e.inAt))
        const deliveries = [...this.deliveries.values()].filter(d => atSite(d.gateId))
        const hosts = [...this.hosts.values()].filter(h => h.siteId === siteId)
        const signedIn = new Set(this.signIns.filter(x => inRange(x.at)).map(x => x.condoUserId))
        const devices = [...this.guardDevices.values()].filter(d => atSite(d.gateId) && inRange(d.lastSeenAt))
        const day = (iso) => localParts(new Date(iso), site.timezone).date
        const days = new Map()
        const bump = (iso, k) => {
            const d = day(iso)
            const row = days.get(d) || { date: d, visits: 0, passes: 0, regular: 0, deliveries: 0 }
            row[k] += 1
            days.set(d, row)
        }
        for (const v of visits) bump(v.createdAt, 'visits')
        for (const e of entries) if (e.kind === 'pass') bump(e.inAt, 'passes'); else if (e.kind === 'regular_visitor') bump(e.inAt, 'regular')
        for (const d of deliveries) if (inRange(d.receivedAt)) bump(d.receivedAt, 'deliveries')
        return {
            siteId, from: a.toISOString(), to: b.toISOString(),
            visitsTotal: visits.length,
            visitsByPurpose: count(visits, 'purpose', ['guest', 'delivery', 'cab', 'service', 'meeting', 'other']),
            visitsByOutcome: count(visits, 'status', ['approved', 'denied', 'leave_at_gate', 'no_response', 'cancelled', 'pending']),
            approvalResponseP50Sec: pct(0.5),
            approvalResponseP90Sec: pct(0.9),
            decidedWithinTimeoutShare: decided.length ? decided.filter(v => v.escalationLevel === 1).length / decided.length : null,
            noResponseShare: closed.length ? closed.filter(v => v.status === 'no_response').length / closed.length : null,
            passEntries: entries.filter(e => e.kind === 'pass').length,
            regularVisitorEntries: entries.filter(e => e.kind === 'regular_visitor').length,
            deliveriesLogged: deliveries.filter(d => inRange(d.receivedAt)).length,
            deliveriesCollected: deliveries.filter(d => inRange(d.collectedAt)).length,
            hostsTotal: hosts.length,
            hostsSignedIn: hosts.filter(h => signedIn.has(h.condoUserId)).length,
            activeGuardDevices: devices.length,
            entriesByDay: [...days.values()].sort((x, y) => x.date.localeCompare(y.date)),
        }
    }

    // ------------------------------------------------------------ retention (contract 2.1)

    /** Purge visitor details on closed records older than each site's visitorDataRetentionDays. `now` lets tests look ahead. */
    housekeeping (now = Date.now()) {
        const cutoff = (siteId) => now - this.sites.get(siteId).visitorDataRetentionDays * 24 * 3600 * 1000
        const siteOfGate = (gateId) => this.gates.get(gateId).siteId
        const old = (iso, siteId) => iso && new Date(iso).getTime() < cutoff(siteId)
        const done = { visits: 0, deliveries: 0, entryLogs: 0, passes: 0 }
        for (const v of this.visits.values()) {
            if (v.status === 'pending' || !old(v.createdAt, siteOfGate(v.gateId))) continue
            if (v.photoId || v.visitorPhone) { if (v.photoId) this.files.delete(v.photoId); v.photoId = null; v.visitorPhone = null; done.visits++ }
        }
        for (const d of this.deliveries.values()) {
            if (d.status === 'at_gate' || !old(d.receivedAt, siteOfGate(d.gateId))) continue
            if (d.photoId) { this.files.delete(d.photoId); d.photoId = null; done.deliveries++ }
        }
        for (const e of this.entryLogs.values()) {
            if (!e.outAt || !old(e.inAt, siteOfGate(e.gateId))) continue
            if (e.kind !== 'regular_visitor' && e.personName !== 'Visitor') { e.personName = 'Visitor'; done.entryLogs++ }
        }
        for (const p of this.passes.values()) {
            const siteId = this.hostLocations.get(p.hostLocationId).siteId
            if (!old(p.validTo, siteId)) continue
            if (p.visitorPhone) { p.visitorPhone = null; done.passes++ }
        }
        return done
    }
}
