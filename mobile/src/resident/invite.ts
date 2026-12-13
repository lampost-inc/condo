// Guest-pass form rules, kept out of the screen so they can be tested.

import type { CreateGuestPassInput, ID, PassKind } from '../core/types'

export interface InviteForm {
    visitorName: string
    visitorPhone: string
    kind: PassKind
    /** One-time: the visit day (YYYY-MM-DD). Recurring: the first day. */
    date: string
    /** Recurring only: last day (YYYY-MM-DD). */
    untilDate: string
    fromTime: string // HH:MM
    toTime: string // HH:MM
    daysOfWeek: number[] // ISO 1..7
}

export type InviteErrors = Partial<Record<keyof InviteForm, string>>

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/
const DATE = /^\d{4}-\d{2}-\d{2}$/
const PHONE = /^\+?[0-9 ()-]{7,20}$/

function toMinutes (t: string): number {
    const [h, m] = t.split(':').map(Number)
    return h * 60 + m
}

/** Today's date in the device's zone as YYYY-MM-DD. */
export function today (now: Date = new Date()): string {
    const y = now.getFullYear()
    const m = String(now.getMonth() + 1).padStart(2, '0')
    const d = String(now.getDate()).padStart(2, '0')
    return `${y}-${m}-${d}`
}

export function defaultInviteForm (now: Date = new Date()): InviteForm {
    return {
        visitorName: '',
        visitorPhone: '',
        kind: 'one_time',
        date: today(now),
        untilDate: today(new Date(now.getTime() + 30 * 86400000)),
        fromTime: '09:00',
        toTime: '21:00',
        daysOfWeek: [1, 2, 3, 4, 5],
    }
}

export function validateInvite (f: InviteForm, now: Date = new Date()): InviteErrors {
    const e: InviteErrors = {}
    if (f.visitorName.trim().length < 2) e.visitorName = 'Enter the guest\'s name.'
    if (f.visitorPhone.trim() && !PHONE.test(f.visitorPhone.trim())) e.visitorPhone = 'Enter a valid phone number, or leave it empty.'
    if (!DATE.test(f.date)) e.date = 'Use the format YYYY-MM-DD.'
    else if (f.date < today(now)) e.date = 'The date can\'t be in the past.'
    if (!TIME.test(f.fromTime)) e.fromTime = 'Use 24-hour time, e.g. 09:00.'
    if (!TIME.test(f.toTime)) e.toTime = 'Use 24-hour time, e.g. 21:00.'
    if (!e.fromTime && !e.toTime && toMinutes(f.toTime) <= toMinutes(f.fromTime)) e.toTime = 'End time must be after the start time.'
    if (f.kind === 'recurring') {
        if (f.daysOfWeek.length === 0) e.daysOfWeek = 'Pick at least one day.'
        if (!DATE.test(f.untilDate)) e.untilDate = 'Use the format YYYY-MM-DD.'
        else if (!e.date && f.untilDate < f.date) e.untilDate = 'The last day must be after the first day.'
    }
    return e
}

/** Local date + HH:MM to an ISO string with the device's offset. */
export function localIso (date: string, time: string): string {
    const [y, mo, d] = date.split('-').map(Number)
    const [h, mi] = time.split(':').map(Number)
    const dt = new Date(y, mo - 1, d, h, mi, 0, 0)
    const off = -dt.getTimezoneOffset()
    const sign = off >= 0 ? '+' : '-'
    const abs = Math.abs(off)
    const pad = (n: number) => String(n).padStart(2, '0')
    return `${y}-${pad(mo)}-${pad(d)}T${pad(h)}:${pad(mi)}:00${sign}${pad(Math.floor(abs / 60))}:${pad(abs % 60)}`
}

export function toCreatePassInput (f: InviteForm, hostLocationId: ID): CreateGuestPassInput {
    const base = {
        hostLocationId,
        visitorName: f.visitorName.trim(),
        visitorPhone: f.visitorPhone.trim() || undefined,
        kind: f.kind,
    }
    if (f.kind === 'one_time') {
        return { ...base, validFrom: localIso(f.date, f.fromTime), validTo: localIso(f.date, f.toTime), maxUses: 1 }
    }
    return {
        ...base,
        validFrom: localIso(f.date, '00:00'),
        validTo: localIso(f.untilDate, '23:59'),
        recurrence: { daysOfWeek: [...f.daysOfWeek].sort(), fromTime: f.fromTime, toTime: f.toTime },
        maxUses: null,
    }
}
