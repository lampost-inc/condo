// Guard app copy. Nouns that differ between a society and a factory come from the
// terminology pack: pass the result of useTerms() to gs().

import { errorMessage, retryAfterSecOf } from '../core/gql/client'
import { fill } from '../core/terms'

import type { Terms } from '../core/terms'
import type { PassRejectReason, VisitPurpose, VisitStatus } from './types'

const en = {
    'setup.title': 'Set up this gate phone',
    'setup.hint': 'Enter the gate ID shown in the admin screen under Gates → Guard devices.',
    'setup.gateId': 'Gate ID',
    'setup.label': 'Device name (optional)',
    'setup.save': 'Save gate',

    'login.title': 'Start duty',
    'login.gate': 'Gate: {gate}',
    'login.name': 'Your name',
    'login.pin': 'Duty PIN',
    'login.start': 'Start duty',
    'login.changeGate': 'Change gate',

    'home.title': '{gate}',
    'home.onDuty': 'On duty: {name}',
    'home.newVisitor': 'New visitor',
    'home.verifyPass': 'Check {pass}',
    'home.regular': '{regularVisitors}',
    'home.parcel': '{deliveries}',
    'home.inside': 'Inside now',
    'home.endDuty': 'End duty',
    'home.waiting': 'Waiting for an answer',
    'home.recent': 'Recent',
    'home.none': 'No visitors waiting.',

    'offline.banner': 'Offline. Checks use the saved list. {count} waiting to send.',
    'offline.bannerNone': 'Offline. Checks use the saved list.',
    'offline.sending': 'Back online. Sending {count} saved actions…',
    'offline.failed': '{count} saved actions were refused. Tap to see.',
    'offline.noSnapshot': 'Offline and no saved list yet. Call the {host} to confirm.',
    'offline.queuedVisitor': 'Saved. It will be sent when the network is back. Call the {host} to confirm now.',
    'offline.queued': 'Saved offline. It will sync automatically.',
    'offline.memoryOnly': 'Saved actions are kept until the app is closed.',

    'keypad.title': 'Which {hostLocation}?',
    'keypad.search': 'Search {hostLocation}',
    'keypad.confirm': 'Confirm {hostLocation}',
    'keypad.hosts': '{hosts} here',
    'keypad.noHosts': 'No {hosts} registered for approvals here.',
    'keypad.noMatch': 'No {hostLocation} matches.',

    'visitor.title': 'New visitor for {location}',
    'visitor.name': 'Visitor name',
    'visitor.phone': 'Visitor phone (optional)',
    'visitor.purpose': 'Purpose',
    'visitor.note': 'Note (company, cab number…)',
    'visitor.photo': 'Take photo',
    'visitor.retake': 'Retake photo',
    'visitor.send': 'Ask {host}',

    'status.pending': 'Pending — waiting for the {host}',
    'status.escalated': 'Pending — asking {fallback} (level {level})',
    'status.approved': 'Approved — let them in',
    'status.denied': 'Denied — do not let in',
    'status.leave_at_gate': 'Leave at gate — log the {delivery}',
    'status.no_response': 'No response — call the {host}',
    'status.cancelled': 'Cancelled',
    'status.call': 'Call {host}',
    'status.cancel': 'Cancel request',
    'status.logParcel': 'Log {delivery}',
    'status.dismiss': 'Done',
    'status.decidedBy': 'by {name}',

    'pass.title': 'Check {pass}',
    'pass.enter': 'Enter the 6-digit code',
    'pass.check': 'Check code',
    'pass.scan': 'Scan QR',
    'pass.ok': 'Allowed — let {visitor} in',
    'pass.for': 'Visiting {hostLocation} {location}',

    'regular.title': '{regularVisitors}',
    'regular.in': 'Check in',
    'regular.out': 'Check out',
    'regular.enter': 'Enter their 6-digit code',
    'regular.okIn': 'Allowed — {name} checked in',
    'regular.okOut': '{name} checked out',
    'regular.for': 'Works at: {locations}',

    'parcel.title': '{deliveries} at the gate',
    'parcel.log': 'Log a {delivery}',
    'parcel.courier': 'Courier (optional)',
    'parcel.note': 'Note (optional)',
    'parcel.save': 'Save {delivery}',
    'parcel.none': 'No {deliveries} waiting.',
    'parcel.saved': '{delivery} logged. The {host} has been told.',
    'parcel.for': 'For {hostLocation} {location}',
    'parcel.handOver': 'Hand over',
    'parcel.otp': 'Code the {host} shows',
    'parcel.confirm': 'Confirm hand-over',
    'parcel.handedOver': '{delivery} handed over.',

    'inside.title': 'Inside now',
    'inside.none': 'Nobody is marked inside.',
    'inside.exit': 'Mark exit',
    'inside.since': 'In since {time}',

    'queue.title': 'Saved actions',
    'queue.pending': 'Waiting to send',
    'queue.failed': 'Refused by the server',
    'queue.dismiss': 'Dismiss',
    'queue.sendNow': 'Send now',

    'common.back': 'Back',
    'common.error': 'Something went wrong: {message}',
    'common.retry': 'Try again',
}

export type GuardStringKey = keyof typeof en

/** Guard string with {placeholders}; nouns from the terminology pack are always available. */
/**
 * Text for a failed gate action: the rate-limit sentence as it is ("Too many attempts.
 * Try again in N minutes."), anything else wrapped in common.error.
 */
export function guardErrorText (err: unknown, terms: Terms): string {
    if (retryAfterSecOf(err) !== null) return errorMessage(err)
    return gs('common.error', terms, { message: errorMessage(err) })
}

export function gs (key: GuardStringKey, terms: Terms, params: Record<string, string | number | null | undefined> = {}): string {
    const nouns: Record<string, string> = {}
    for (const [k, v] of Object.entries(terms)) {
        if (typeof v === 'string') nouns[k] = v.toLowerCase()
    }
    // Sentence-initial nouns keep their capital (e.g. "{deliveries} at the gate").
    const text = fill(en[key], { ...nouns, ...params })
    return text.charAt(0).toUpperCase() + text.slice(1)
}

export function rejectText (reason: PassRejectReason | string | null | undefined, terms: Terms): string {
    const pass = terms.pass.toLowerCase()
    switch (reason) {
        case 'not_found': return `No ${pass} with this code. Check the digits or ask the ${terms.host.toLowerCase()}.`
        case 'expired': return `This ${pass} has expired.`
        case 'not_yet_valid': return `This ${pass} is not valid yet.`
        case 'outside_time_window': return `This ${pass} is not valid at this time of day.`
        case 'used_up': return `This ${pass} has already been used.`
        case 'revoked': return `This ${pass} was cancelled by the ${terms.host.toLowerCase()}.`
        case 'wrong_site': return `This ${pass} is for a different ${terms.site.toLowerCase()}.`
        case 'inactive': return `This ${terms.regularVisitor.toLowerCase()} is no longer active.`
        case 'permit_expired': return 'Their work permit has expired. Entry is not allowed.'
        case 'already_inside': return 'Already checked in. Check them out first.'
        case 'not_inside': return 'They are not checked in.'
        default: return 'Not accepted.'
    }
}

export const PURPOSES: VisitPurpose[] = ['guest', 'delivery', 'cab', 'service', 'meeting', 'other']

export function purposeLabel (p: VisitPurpose, terms: Terms): string {
    switch (p) {
        case 'guest': return 'Guest'
        case 'delivery': return terms.delivery
        case 'cab': return 'Cab'
        case 'service': return 'Service / repair'
        case 'meeting': return 'Meeting'
        default: return 'Other'
    }
}

export function statusKey (status: VisitStatus): GuardStringKey {
    return `status.${status}` as GuardStringKey
}
