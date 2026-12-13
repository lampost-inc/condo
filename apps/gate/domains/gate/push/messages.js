/**
 * Push kinds and how each looks on Android (FCM) and iOS (APNs). contracts/events.md.
 */
const PUSH_KINDS = {
    visit_approval: { app: 'resident', urgent: true },
    visitor_arrived: { app: 'resident', urgent: false },
    regular_visitor_entry: { app: 'resident', urgent: false },
    delivery_received: { app: 'resident', urgent: false },
    delivery_collected: { app: 'resident', urgent: false },
    attendance_summary: { app: 'resident', urgent: false },
}

const APPROVAL_CHANNEL = 'gate_approvals'
const GENERAL_CHANNEL = 'gate_general'
const APPROVAL_CATEGORY = 'VISIT_APPROVAL'

function kindInfo (kind) {
    const info = PUSH_KINDS[kind]
    if (!info) throw new Error(`Unknown push kind ${kind}`)
    return info
}

/** FCM data values must be strings. */
function stringifyData (data) {
    const out = {}
    for (const [key, value] of Object.entries(data || {})) {
        if (value === undefined || value === null) continue
        out[key] = typeof value === 'string' ? value : JSON.stringify(value)
    }
    return out
}

/**
 * Approval requests go as high-priority data-only messages: the app draws the notification
 * itself on the loud `gate_approvals` channel with Approve / Deny / Leave at gate buttons.
 * Everything else is a normal notification on `gate_general`.
 */
function buildFcmMessage (token, { kind, title, body, data }) {
    const { urgent } = kindInfo(kind)
    const payload = stringifyData({
        ...data,
        kind,
        title,
        body,
        channelId: urgent ? APPROVAL_CHANNEL : GENERAL_CHANNEL,
    })
    if (urgent) {
        return {
            token,
            data: payload,
            android: { priority: 'HIGH', ttl: '120s' },
        }
    }
    return {
        token,
        data: payload,
        notification: { title, body },
        android: { priority: 'NORMAL', notification: { channel_id: GENERAL_CHANNEL } },
    }
}

/**
 * Approval requests are time-sensitive (break through Focus) with the VISIT_APPROVAL
 * category, whose action buttons the app registers. Critical alerts are not used.
 */
function buildApnsPayload ({ kind, title, body, data }) {
    const { urgent } = kindInfo(kind)
    const aps = {
        'alert': { title, body },
        'sound': 'default',
        'interruption-level': urgent ? 'time-sensitive' : 'active',
        'thread-id': kind,
    }
    if (urgent) aps.category = APPROVAL_CATEGORY
    return { aps, kind, ...(data || {}) }
}

module.exports = {
    PUSH_KINDS,
    APPROVAL_CHANNEL,
    GENERAL_CHANNEL,
    APPROVAL_CATEGORY,
    kindInfo,
    buildFcmMessage,
    buildApnsPayload,
}
