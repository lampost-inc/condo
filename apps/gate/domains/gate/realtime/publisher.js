const { EVENT_TYPES, siteChannel } = require('./events')

/**
 * @param {import('ioredis')} publisherClient  any Redis client (not one in subscriber mode)
 * @returns {(siteId: string, event: { type: string, data: object, hostLocationIds?: string[], audience?: string[] }) => Promise<void>}
 */
function createSiteEventPublisher (publisherClient, { now = () => new Date() } = {}) {
    if (!publisherClient) throw new Error('createSiteEventPublisher: Redis client is required')

    return async function publishSiteEvent (siteId, { type, data, hostLocationIds = [], audience } = {}) {
        if (!siteId) throw new Error('publishSiteEvent: siteId is required')
        if (!EVENT_TYPES.includes(type)) throw new Error(`publishSiteEvent: unknown event type ${type}`)
        const envelope = {
            siteId: String(siteId),
            type,
            at: now().toISOString(),
            data: data || {},
            hostLocationIds: (hostLocationIds || []).filter(Boolean).map(String),
        }
        if (Array.isArray(audience) && audience.length) envelope.audience = audience
        await publisherClient.publish(siteChannel(siteId), JSON.stringify(envelope))
    }
}

module.exports = { createSiteEventPublisher }
