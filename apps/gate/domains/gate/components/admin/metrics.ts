/**
 * Pure helpers for the pilot metrics page (/admin/metrics): the default date range,
 * the query window, number formatting, the headline figures and the daily table.
 * Shapes follow pilotMetrics in contracts/CHANGES-2.1.md section 2.
 */
import dayjs from 'dayjs'
import timezone from 'dayjs/plugin/timezone'
import utc from 'dayjs/plugin/utc'

import type { CsvColumn } from './csv'

dayjs.extend(utc)
dayjs.extend(timezone)

/** Terms the metrics page uses, from the site's terminology pack. */
export type MetricsTerms = {
    visits: string
    passes: string
    regularVisitors: string
    deliveries: string
    hosts: string
    guard: string
}

export type PilotMetrics = {
    siteId: string
    from: string
    to: string
    visitsTotal: number
    visitsByPurpose?: Record<string, number> | null
    visitsByOutcome?: Record<string, number> | null
    approvalResponseP50Sec?: number | null
    approvalResponseP90Sec?: number | null
    decidedWithinTimeoutShare?: number | null
    noResponseShare?: number | null
    passEntries: number
    regularVisitorEntries: number
    deliveriesLogged: number
    deliveriesCollected: number
    hostsTotal: number
    hostsSignedIn: number
    activeGuardDevices: number
    entriesByDay?: unknown
}

export type DailyRow = { date: string, visits: number, passes: number, regular: number, deliveries: number, total: number }

export type Headline = { key: string, label: string, value: string, hint?: string }

export const DEFAULT_RANGE_DAYS = 14

const DAY = 'YYYY-MM-DD'

/** The last 14 days, today included, as site-local dates. */
export function defaultRange (tz: string, now: Date = new Date()): { from: string, to: string } {
    const today = dayjs(now).tz(tz || 'UTC')
    return { from: today.subtract(DEFAULT_RANGE_DAYS - 1, 'day').format(DAY), to: today.format(DAY) }
}

/**
 * The query window for site-local dates: from the start of `from` (inclusive) to the start
 * of the day after `to` (exclusive), as ISO instants. Null when the dates are missing,
 * invalid or reversed.
 */
export function queryWindow (from: string, to: string, tz: string): { from: string, to: string } | null {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(from || '') || !/^\d{4}-\d{2}-\d{2}$/.test(to || '')) return null
    const start = dayjs.tz(from, tz || 'UTC').startOf('day')
    const end = dayjs.tz(to, tz || 'UTC').startOf('day').add(1, 'day')
    if (!start.isValid() || !end.isValid() || !end.isAfter(start)) return null
    return { from: start.toISOString(), to: end.toISOString() }
}

/** "42 s", "1 min 20 s", "12 min"; a dash when there is no figure. */
export function formatSeconds (seconds?: number | null): string {
    if (seconds === null || seconds === undefined || !Number.isFinite(seconds)) return '—'
    const whole = Math.round(seconds)
    if (whole < 60) return `${whole} s`
    const minutes = Math.floor(whole / 60)
    const rest = whole % 60
    if (minutes >= 10 || rest === 0) return `${Math.round(whole / 60)} min`
    return `${minutes} min ${rest} s`
}

/** 0.873 → "87%"; a dash when there is no figure. */
export function formatShare (share?: number | null): string {
    if (share === null || share === undefined || !Number.isFinite(share)) return '—'
    return `${Math.round(share * 100)}%`
}

function count (value: unknown): number {
    const number = Number(value)
    return Number.isFinite(number) && number > 0 ? Math.round(number) : 0
}

/** entriesByDay arrives as JSON; tolerate a string, missing days and bad values. Sorted by date. */
export function dailyRows (entriesByDay: unknown): Array<DailyRow> {
    let raw = entriesByDay
    if (typeof raw === 'string') {
        try {
            raw = JSON.parse(raw)
        } catch (err) {
            return []
        }
    }
    if (!Array.isArray(raw)) return []
    return raw
        .filter(item => item && typeof item === 'object' && /^\d{4}-\d{2}-\d{2}$/.test(String((item as Record<string, unknown>).date)))
        .map(item => {
            const row = item as Record<string, unknown>
            const visits = count(row.visits)
            const passes = count(row.passes)
            const regular = count(row.regular)
            const deliveries = count(row.deliveries)
            return { date: String(row.date), visits, passes, regular, deliveries, total: visits + passes + regular + deliveries }
        })
        .sort((a, b) => a.date.localeCompare(b.date))
}

function plural (word: string): string {
    return word.toLowerCase()
}

/** The headline figures, in the order the week-14 decision reads them. */
export function headlineItems (metrics: PilotMetrics, terms: MetricsTerms): Array<Headline> {
    const outcome = metrics.visitsByOutcome || {}
    const decided = count(outcome.approved) + count(outcome.denied) + count(outcome.leave_at_gate)
    return [
        {
            key: 'p50',
            label: 'Approval response, median',
            value: formatSeconds(metrics.approvalResponseP50Sec),
            hint: decided ? `over ${decided} decided ${plural(terms.visits)}` : 'no decided visits yet',
        },
        { key: 'p90', label: 'Approval response, 90th percentile', value: formatSeconds(metrics.approvalResponseP90Sec), hint: '9 in 10 answers came faster than this' },
        { key: 'withinTimeout', label: 'Answered before escalation', value: formatShare(metrics.decidedWithinTimeoutShare), hint: 'decided by the first person asked' },
        { key: 'noResponse', label: 'No response', value: formatShare(metrics.noResponseShare), hint: `of closed ${plural(terms.visits)}` },
        { key: 'visits', label: `${terms.visits} logged`, value: String(count(metrics.visitsTotal)) },
        { key: 'passes', label: `${terms.passes} used`, value: String(count(metrics.passEntries)) },
        { key: 'regular', label: `${terms.regularVisitors} entries`, value: String(count(metrics.regularVisitorEntries)) },
        {
            key: 'deliveries',
            label: `${terms.deliveries} logged / collected`,
            value: `${count(metrics.deliveriesLogged)} / ${count(metrics.deliveriesCollected)}`,
        },
        {
            key: 'hosts',
            label: `${terms.hosts} signed in`,
            value: `${count(metrics.hostsSignedIn)} / ${count(metrics.hostsTotal)}`,
            hint: metrics.hostsTotal ? formatShare(count(metrics.hostsSignedIn) / count(metrics.hostsTotal)) : undefined,
        },
        { key: 'devices', label: `Active ${plural(terms.guard)} devices`, value: String(count(metrics.activeGuardDevices)) },
    ]
}

/** Columns for the daily table's CSV export. */
export function dailyCsvColumns (terms: MetricsTerms): Array<CsvColumn<DailyRow>> {
    return [
        { title: 'Date', value: row => row.date },
        { title: terms.visits, value: row => row.visits },
        { title: terms.passes, value: row => row.passes },
        { title: terms.regularVisitors, value: row => row.regular },
        { title: terms.deliveries, value: row => row.deliveries },
        { title: 'Total', value: row => row.total },
    ]
}

/** Visits by outcome, largest first, for the breakdown list. */
export function outcomeRows (metrics: PilotMetrics): Array<{ outcome: string, count: number }> {
    return Object.entries(metrics.visitsByOutcome || {})
        .map(([outcome, value]) => ({ outcome, count: count(value) }))
        .filter(row => row.count > 0)
        .sort((a, b) => b.count - a.count)
}
