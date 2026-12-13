// Offline verification of guest passes and regular-visitor codes against the
// hashed OfflineSnapshot. Mirrors the server's verifyPass / checkInRegularVisitor
// rules closely enough for a gate with no network; the server re-checks every
// queued action when it syncs.

import { codeHash } from './sha256'
import { inRecurringWindow, siteClock } from './siteTime'

import type { OfflinePass, OfflineRegularVisitor, OfflineSnapshot, PassRejectReason } from '../types'

export type CodeInput = { code: string } | { qrToken: string }

export interface OfflinePassResult {
    ok: boolean
    reason: PassRejectReason | null
    pass: OfflinePass | null
}

export type OfflineRegularReason = 'not_found' | 'permit_expired' | 'already_inside' | 'not_inside'

export interface OfflineRegularResult {
    ok: boolean
    reason: OfflineRegularReason | null
    regularVisitor: OfflineRegularVisitor | null
}

/** Local counters the guard app keeps for actions not yet synced. */
export interface LocalUsage {
    /** passId -> uses recorded on this device since the snapshot was taken */
    passUses: Record<string, number>
    /** regularVisitorId -> currently checked in on this device */
    insideRegulars: Record<string, boolean>
}

export const emptyUsage = (): LocalUsage => ({ passUses: {}, insideRegulars: {} })

function hashFor (siteId: string, input: CodeInput): { field: 'codeHash' | 'qrHash', hash: string } {
    if ('code' in input) return { field: 'codeHash', hash: codeHash(siteId, input.code.replace(/\s+/g, '')) }
    return { field: 'qrHash', hash: codeHash(siteId, input.qrToken) }
}

/** A QR from another site carries that site's id as a prefix: "<siteId>.<token>". */
function qrSiteMismatch (siteId: string, input: CodeInput): boolean {
    if (!('qrToken' in input)) return false
    const dot = input.qrToken.indexOf('.')
    if (dot <= 0) return false
    const prefix = input.qrToken.slice(0, dot)
    return /^[0-9a-f-]{36}$/i.test(prefix) && prefix !== siteId
}

export function verifyPassOffline (
    snapshot: OfflineSnapshot,
    input: CodeInput,
    now: Date,
    usage: LocalUsage = emptyUsage(),
): OfflinePassResult {
    const site = snapshot.gate.site
    if (qrSiteMismatch(site.id, input)) return { ok: false, reason: 'wrong_site', pass: null }

    const { field, hash } = hashFor(site.id, input)
    const pass = snapshot.passes.find(p => p[field] === hash) ?? null
    if (!pass) return { ok: false, reason: 'not_found', pass: null }

    const t = now.getTime()
    if (t < Date.parse(pass.validFrom)) return { ok: false, reason: 'not_yet_valid', pass }
    if (t > Date.parse(pass.validTo)) return { ok: false, reason: 'expired', pass }

    if (pass.recurrence && !inRecurringWindow(siteClock(now, site.timezone), pass.recurrence)) {
        return { ok: false, reason: 'outside_time_window', pass }
    }

    if (pass.usesLeft !== null && pass.usesLeft !== undefined) {
        const usedHere = usage.passUses[pass.passId] ?? 0
        if (pass.usesLeft - usedHere <= 0) return { ok: false, reason: 'used_up', pass }
    }

    return { ok: true, reason: null, pass }
}

export function checkRegularVisitorOffline (
    snapshot: OfflineSnapshot,
    input: CodeInput,
    direction: 'in' | 'out',
    now: Date,
    usage: LocalUsage = emptyUsage(),
): OfflineRegularResult {
    const site = snapshot.gate.site
    const { field, hash } = hashFor(site.id, input)
    const rv = snapshot.regularVisitors.find(r => r[field] === hash) ?? null
    if (!rv) return { ok: false, reason: 'not_found', regularVisitor: null }

    if (direction === 'in') {
        if (rv.permitExpiresOn) {
            const today = siteClock(now, site.timezone).date
            if (today > rv.permitExpiresOn) return { ok: false, reason: 'permit_expired', regularVisitor: rv }
        }
        if (usage.insideRegulars[rv.regularVisitorId]) return { ok: false, reason: 'already_inside', regularVisitor: rv }
        return { ok: true, reason: null, regularVisitor: rv }
    }

    // Check-out: offline we only know about check-ins made on this device; when we don't
    // know, allow it and let the server reconcile on sync.
    if (usage.insideRegulars[rv.regularVisitorId] === false) {
        return { ok: false, reason: 'not_inside', regularVisitor: rv }
    }
    return { ok: true, reason: null, regularVisitor: rv }
}

/** Snapshot older than its validUntil should be refreshed before trusting it. */
export function isSnapshotStale (snapshot: OfflineSnapshot, now: Date): boolean {
    return now.getTime() > Date.parse(snapshot.validUntil)
}
