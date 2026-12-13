// Date and time helpers. Gate data carries ISO strings with offsets; show them in
// the device's locale. Keep formatting here so screens stay consistent.

export function formatTime (iso?: string | null): string {
    if (!iso) return ''
    const d = new Date(iso)
    return d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
}

export function formatDate (iso?: string | null): string {
    if (!iso) return ''
    const d = new Date(iso)
    return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short' })
}

export function formatDateTime (iso?: string | null): string {
    if (!iso) return ''
    const d = new Date(iso)
    const today = new Date()
    const sameDay = d.toDateString() === today.toDateString()
    return sameDay ? `Today, ${formatTime(iso)}` : `${formatDate(iso)}, ${formatTime(iso)}`
}

/** "3 min ago", "just now", "2 h ago". */
export function timeAgo (iso?: string | null, now: Date = new Date()): string {
    if (!iso) return ''
    const sec = Math.round((now.getTime() - new Date(iso).getTime()) / 1000)
    if (sec < 45) return 'just now'
    const min = Math.round(sec / 60)
    if (min < 60) return `${min} min ago`
    const h = Math.round(min / 60)
    if (h < 24) return `${h} h ago`
    return formatDate(iso)
}

/** Seconds until an ISO time (never negative). */
export function secondsUntil (iso?: string | null, now: Date = new Date()): number {
    if (!iso) return 0
    return Math.max(0, Math.round((new Date(iso).getTime() - now.getTime()) / 1000))
}

export function monthKey (d: Date = new Date()): string {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

export function initials (name?: string | null): string {
    if (!name) return '?'
    const parts = name.trim().split(/\s+/).slice(0, 2)
    return parts.map(p => p[0]?.toUpperCase() ?? '').join('') || '?'
}

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
/** ISO weekday 1..7 to short name. */
export function weekdayName (isoDay: number): string {
    return WEEKDAYS[(isoDay - 1 + 7) % 7]
}
