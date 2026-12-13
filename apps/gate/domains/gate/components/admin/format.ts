import dayjs from 'dayjs'
import timezone from 'dayjs/plugin/timezone'
import utc from 'dayjs/plugin/utc'

dayjs.extend(utc)
dayjs.extend(timezone)

/** "14 Dec 2026, 09:30" in the site's own timezone; '' for empty values. */
export function formatDateTime (value?: string | null, tz?: string | null): string {
    if (!value) return ''
    const date = dayjs(value)
    if (!date.isValid()) return ''
    return (tz ? date.tz(tz) : date).format('D MMM YYYY, HH:mm')
}

/** ISO-like timestamp for CSV files, in the site's timezone. */
export function formatCsvDateTime (value?: string | null, tz?: string | null): string {
    if (!value) return ''
    const date = dayjs(value)
    if (!date.isValid()) return ''
    return (tz ? date.tz(tz) : date).format('YYYY-MM-DD HH:mm')
}

/** Start or end of a YYYY-MM-DD day in the site timezone, as an ISO string for filters. */
export function dayBoundary (day: string, tz: string | null, edge: 'start' | 'end'): string | null {
    if (!day) return null
    const date = tz ? dayjs.tz(day, tz) : dayjs(day)
    if (!date.isValid()) return null
    return (edge === 'start' ? date.startOf('day') : date.endOf('day')).toISOString()
}

export function humanize (value?: string | null): string {
    if (!value) return ''
    const text = value.replace(/_/g, ' ')
    return text.charAt(0).toUpperCase() + text.slice(1)
}

export function minutesBetween (from?: string | null, to?: string | null): number | null {
    if (!from || !to) return null
    return Math.max(0, dayjs(to).diff(dayjs(from), 'minute'))
}
