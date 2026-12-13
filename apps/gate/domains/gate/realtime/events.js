/**
 * Live event names, who gets them, and the Redis channel they travel on
 * (contracts/events.md).
 */
const EVENT_TYPES = [
    'visit.created',
    'visit.updated',
    'visit.escalated',
    'delivery.updated',
    'entry.created',
    'entry.exited',
    'attendance.updated',
]

// Who receives each event by default. 'staff' = guard and site_admin sessions.
const DEFAULT_AUDIENCE = {
    'visit.created': ['host'],
}
const BOTH = ['host', 'staff']

function siteChannel (siteId) {
    return `gate:site:${siteId}`
}

function audienceFor (type, audience) {
    if (Array.isArray(audience) && audience.length) return audience
    return DEFAULT_AUDIENCE[type] || BOTH
}

/**
 * Should this socket get this event?
 * Staff (guard, site_admin) get every event of their site meant for staff.
 * Hosts get an event only when it names one of their host locations.
 */
function shouldDeliver (session, envelope) {
    if (!session || !envelope) return false
    if (String(envelope.siteId) !== String(session.siteId)) return false
    const audience = audienceFor(envelope.type, envelope.audience)
    if (session.role === 'guard' || session.role === 'site_admin') return audience.includes('staff')
    if (session.role !== 'host' || !audience.includes('host')) return false
    const targets = Array.isArray(envelope.hostLocationIds) ? envelope.hostLocationIds.map(String) : []
    if (!targets.length) return false
    return targets.some(id => session.hostLocationIds.includes(id))
}

/** What the client sees: contract shape only, routing fields stripped. */
function toClientMessage (envelope) {
    return JSON.stringify({ type: envelope.type, at: envelope.at, data: envelope.data })
}

module.exports = {
    EVENT_TYPES,
    siteChannel,
    audienceFor,
    shouldDeliver,
    toClientMessage,
}
