// Wall-clock parts of an instant in the site's own time zone.
// Recurring passes say "Mon–Sat, 07:00–10:00" in site-local time, and the guard
// phone may be set to a different zone (or UTC), so we never use the phone's zone.

export interface SiteClock {
    /** ISO weekday, 1 = Monday ... 7 = Sunday */
    isoWeekday: number
    /** Minutes since site-local midnight */
    minuteOfDay: number
    /** YYYY-MM-DD in the site's zone */
    date: string
}

const WEEKDAYS: Record<string, number> = { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 7 }

const formatters = new Map<string, Intl.DateTimeFormat>()

function formatterFor (timeZone: string): Intl.DateTimeFormat {
    let f = formatters.get(timeZone)
    if (!f) {
        f = new Intl.DateTimeFormat('en-US', {
            timeZone,
            weekday: 'short',
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            hourCycle: 'h23',
        })
        formatters.set(timeZone, f)
    }
    return f
}

export function siteClock (at: Date, timeZone: string): SiteClock {
    const parts: Record<string, string> = {}
    for (const p of formatterFor(timeZone).formatToParts(at)) parts[p.type] = p.value
    const hour = Number(parts.hour) % 24
    return {
        isoWeekday: WEEKDAYS[parts.weekday] ?? 0,
        minuteOfDay: hour * 60 + Number(parts.minute),
        date: `${parts.year}-${parts.month}-${parts.day}`,
    }
}

/** 'HH:MM' -> minutes since midnight; NaN for anything else. */
export function parseHHMM (value: string): number {
    const m = /^(\d{1,2}):(\d{2})$/.exec(value.trim())
    if (!m) return NaN
    const h = Number(m[1])
    const min = Number(m[2])
    if (h > 24 || min > 59) return NaN
    return h * 60 + min
}

/**
 * True when the site-local time falls inside [from, to], end minute included (same as the Gate
 * service and the mock, contract 2.0).
 * A window whose end is before its start runs past midnight (e.g. 22:00–06:00):
 * the after-midnight part belongs to the previous day's weekday.
 */
export function inRecurringWindow (
    clock: SiteClock,
    window: { daysOfWeek: number[], fromTime: string, toTime: string },
): boolean {
    const from = parseHHMM(window.fromTime)
    const to = parseHHMM(window.toTime)
    if (Number.isNaN(from) || Number.isNaN(to)) return false
    const days = new Set(window.daysOfWeek)
    const t = clock.minuteOfDay
    if (from <= to) return days.has(clock.isoWeekday) && t >= from && t <= to
    // overnight window
    if (t >= from) return days.has(clock.isoWeekday)
    if (t <= to) {
        const yesterday = clock.isoWeekday === 1 ? 7 : clock.isoWeekday - 1
        return days.has(yesterday)
    }
    return false
}
