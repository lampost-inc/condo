/**
 * Gate domain constants. Names follow contracts/schema.graphql (v1).
 */

const SITE_TYPES = ['society', 'factory']
const SOCIETY_SITE_TYPE = 'society'
const FACTORY_SITE_TYPE = 'factory'

const VISIT_PURPOSES = ['guest', 'delivery', 'cab', 'service', 'meeting', 'other']

const VISIT_STATUS = {
    PENDING: 'pending',
    APPROVED: 'approved',
    DENIED: 'denied',
    LEAVE_AT_GATE: 'leave_at_gate',
    NO_RESPONSE: 'no_response',
    CANCELLED: 'cancelled',
}
const VISIT_STATUSES = Object.values(VISIT_STATUS)

const VISIT_DECISION = {
    APPROVE: 'approve',
    DENY: 'deny',
    LEAVE_AT_GATE: 'leave_at_gate',
}
const VISIT_DECISIONS = Object.values(VISIT_DECISION)
const DECISION_TO_STATUS = {
    [VISIT_DECISION.APPROVE]: VISIT_STATUS.APPROVED,
    [VISIT_DECISION.DENY]: VISIT_STATUS.DENIED,
    [VISIT_DECISION.LEAVE_AT_GATE]: VISIT_STATUS.LEAVE_AT_GATE,
}

const PASS_KINDS = ['one_time', 'recurring']
const ONE_TIME_PASS = 'one_time'
const RECURRING_PASS = 'recurring'

const PASS_REJECT_REASON = {
    NOT_FOUND: 'not_found',
    EXPIRED: 'expired',
    NOT_YET_VALID: 'not_yet_valid',
    OUTSIDE_TIME_WINDOW: 'outside_time_window',
    USED_UP: 'used_up',
    REVOKED: 'revoked',
    WRONG_SITE: 'wrong_site',
}
const PASS_REJECT_REASONS = Object.values(PASS_REJECT_REASON)

const CHECK_IN_REASON = {
    NOT_FOUND: 'not_found',
    INACTIVE: 'inactive',
    PERMIT_EXPIRED: 'permit_expired',
    ALREADY_INSIDE: 'already_inside',
    NOT_INSIDE: 'not_inside',
}

const REGULAR_VISITOR_ROLES = ['maid', 'driver', 'cook', 'cleaner', 'nanny', 'contractor', 'supplier', 'other']

const DELIVERY_STATUS = {
    AT_GATE: 'at_gate',
    COLLECTED: 'collected',
    RETURNED: 'returned',
}
const DELIVERY_STATUSES = Object.values(DELIVERY_STATUS)

const ENTRY_KIND = {
    VISIT: 'visit',
    PASS: 'pass',
    REGULAR_VISITOR: 'regular_visitor',
    DELIVERY: 'delivery',
}
const ENTRY_KINDS = Object.values(ENTRY_KIND)

const PUSH_PLATFORMS = ['ios', 'android']
const CLIENT_APPS = ['resident', 'guard']

const ROLE = {
    HOST: 'host',
    GUARD: 'guard',
    SITE_ADMIN: 'site_admin',
}

const DEFAULT_APPROVAL_TIMEOUT_SEC = 45
const DEFAULT_MAX_ESCALATION_LEVEL = 3
const DEFAULT_RETENTION_DAYS = 90
const DEFAULT_TIMEZONE = 'Asia/Kolkata'
const OFFLINE_SNAPSHOT_TTL_HOURS = 24

const EVENT_TYPE = {
    VISIT_CREATED: 'visit.created',
    VISIT_UPDATED: 'visit.updated',
    VISIT_ESCALATED: 'visit.escalated',
    DELIVERY_UPDATED: 'delivery.updated',
    ENTRY_CREATED: 'entry.created',
    ENTRY_EXITED: 'entry.exited',
    ATTENDANCE_UPDATED: 'attendance.updated',
}

const PUSH_KIND = {
    VISIT_APPROVAL: 'visit_approval',
    VISITOR_ARRIVED: 'visitor_arrived',
    REGULAR_VISITOR_ENTRY: 'regular_visitor_entry',
    DELIVERY_RECEIVED: 'delivery_received',
    DELIVERY_COLLECTED: 'delivery_collected',
}

const DV_SENDER = { dv: 1, sender: { dv: 1, fingerprint: 'gate-service' } }

// contract 2.1: household members
const HOUSEHOLD_INVITE_STATUS = {
    PENDING: 'pending',
    ACCEPTED: 'accepted',
    REVOKED: 'revoked',
    EXPIRED: 'expired',
}
const HOUSEHOLD_INVITE_STATUSES = Object.values(HOUSEHOLD_INVITE_STATUS)
const HOUSEHOLD_RELATIONS = ['family', 'tenant', 'staff', 'other']
const HOUSEHOLD_INVITE_TTL_DAYS = 7
const DEFAULT_PHONE_COUNTRY = 'IND'

// contract 2.1: abuse limits (see utils/rateLimit.js)
const RATE_LIMITS = {
    GUARD_PIN_FAILURES: { max: 5, windowSec: 15 * 60 },
    COLLECTION_OTP_FAILURES: { max: 5 },
    GUARD_CODE_NOT_FOUND: { max: 30, windowSec: 10 * 60 },
    CONDO_TOKEN_AUTH: { max: 20, windowSec: 60 },
    HOUSEHOLD_INVITES: { max: 20, windowSec: 24 * 60 * 60 },
}

module.exports = {
    SITE_TYPES,
    SOCIETY_SITE_TYPE,
    FACTORY_SITE_TYPE,
    VISIT_PURPOSES,
    VISIT_STATUS,
    VISIT_STATUSES,
    VISIT_DECISION,
    VISIT_DECISIONS,
    DECISION_TO_STATUS,
    PASS_KINDS,
    ONE_TIME_PASS,
    RECURRING_PASS,
    PASS_REJECT_REASON,
    PASS_REJECT_REASONS,
    CHECK_IN_REASON,
    REGULAR_VISITOR_ROLES,
    DELIVERY_STATUS,
    DELIVERY_STATUSES,
    ENTRY_KIND,
    ENTRY_KINDS,
    PUSH_PLATFORMS,
    CLIENT_APPS,
    ROLE,
    DEFAULT_APPROVAL_TIMEOUT_SEC,
    DEFAULT_MAX_ESCALATION_LEVEL,
    DEFAULT_RETENTION_DAYS,
    DEFAULT_TIMEZONE,
    OFFLINE_SNAPSHOT_TTL_HOURS,
    EVENT_TYPE,
    PUSH_KIND,
    DV_SENDER,
    HOUSEHOLD_INVITE_STATUS,
    HOUSEHOLD_INVITE_STATUSES,
    HOUSEHOLD_RELATIONS,
    HOUSEHOLD_INVITE_TTL_DAYS,
    DEFAULT_PHONE_COUNTRY,
    RATE_LIMITS,
}
