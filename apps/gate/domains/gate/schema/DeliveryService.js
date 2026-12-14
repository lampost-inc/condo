/**
 * Parcels / inbound deliveries: the guard logs one with a photo, the host collects it with a one-time code.
 */
const uniq = require('lodash/uniq')

const { GQLCustomSchema, find, getById } = require('@open-condo/keystone/schema')

const { DELIVERY_STATUS, ENTRY_KIND, EVENT_TYPE, PUSH_KIND, DV_SENDER, VISIT_STATUS, RATE_LIMITS } = require('@gate/domains/gate/constants')
const { generateOtp } = require('@gate/domains/gate/utils/codes')
const integrations = require('@gate/domains/gate/utils/integrations')
const { hit, resetLimit, tooManyRequests } = require('@gate/domains/gate/utils/rateLimit')
const {
    gateError, notFound, unauthenticated, invalid, getLive, requireGateOperator, deliveryEventData, utils, ERROR_TYPES,
} = require('@gate/domains/gate/utils/serverSchema/gate')
const { getUserScope } = require('@gate/domains/gate/utils/serverSchema/scope')
const { pushText } = require('@gate/domains/gate/utils/terms')

const LOG_OP = { mutation: 'logDelivery' }
const COLLECT_OP = { mutation: 'collectDelivery' }
const REGENERATE_OP = { mutation: 'regenerateCollectionOtp' }
const OTP_FAILURES = 'collection-otp'

async function publishDelivery (site, delivery) {
    // contracts/events.md: staff get the event without the collection code, the location's hosts with it
    await integrations.publishSiteEvent(site.id, {
        type: EVENT_TYPE.DELIVERY_UPDATED,
        data: await deliveryEventData(delivery, { forGuards: true }),
        hostLocationIds: [delivery.hostLocation],
        audience: ['staff'],
    })
    await integrations.publishSiteEvent(site.id, {
        type: EVENT_TYPE.DELIVERY_UPDATED,
        data: await deliveryEventData(delivery, { forGuards: false }),
        hostLocationIds: [delivery.hostLocation],
        audience: ['host'],
    })
}

async function pushHosts (site, delivery, kind, values) {
    const hosts = await find('Host', { hostLocation: { id: delivery.hostLocation }, deletedAt: null })
    const userIds = uniq(hosts.map(h => h.user).filter(Boolean))
    if (!userIds.length) return
    const { title, body } = pushText(site.siteType, kind, values)
    await integrations.sendPush({ userIds, kind, title, body, data: { kind, deliveryId: delivery.id } })
}

const DeliveryService = new GQLCustomSchema('DeliveryService', {
    types: [
        { access: true, type: 'input LogDeliveryInput { gateId: ID!, hostLocationId: ID!, courier: String, note: String, photo: Upload, visitId: ID, clientRequestId: String }' },
        { access: true, type: 'input CollectDeliveryInput { deliveryId: ID!, otp: String! }' },
        { access: true, type: 'input RegenerateCollectionOtpInput { deliveryId: ID! }' },
    ],
    mutations: [
        {
            access: true,
            schema: 'logDelivery(data: LogDeliveryInput!): Delivery!',
            doc: { summary: 'The guard logs a parcel left at the gate. The hosts get a push with the collection code' },
            resolver: async (parent, { data }, context) => {
                const { gateId, hostLocationId, courier, note, photo, visitId, clientRequestId } = data
                const { gate, site } = await requireGateOperator(context, gateId, LOG_OP)
                const location = await getLive('HostLocation', hostLocationId)
                if (!location || location.site !== site.id) throw notFound(context, LOG_OP, 'HostLocation', ['data', 'hostLocationId'])

                if (clientRequestId) {
                    const [existing] = await find('Delivery', { gate: { id: gate.id }, clientRequestId, deletedAt: null })
                    if (existing) return existing
                }
                let visit = null
                if (visitId) {
                    visit = await getLive('Visit', visitId)
                    if (!visit || visit.hostLocation !== location.id) throw notFound(context, LOG_OP, 'Visit', ['data', 'visitId'])
                    if (visit.status !== VISIT_STATUS.LEAVE_AT_GATE) throw invalid(context, LOG_OP, 'The visit was not marked leave at gate', ['data', 'visitId'])
                }
                const otp = generateOtp()
                const created = await utils().Delivery.create(context, {
                    ...DV_SENDER,
                    hostLocation: { connect: { id: location.id } },
                    gate: { connect: { id: gate.id } },
                    courier: courier || null,
                    note: note || null,
                    clientRequestId: clientRequestId || null,
                    ...(photo ? { photo } : {}),
                    status: DELIVERY_STATUS.AT_GATE,
                    ...(visit ? { visit: { connect: { id: visit.id } } } : {}),
                    receivedAt: new Date().toISOString(),
                    collectionOtp: otp,
                })
                const delivery = await getById('Delivery', created.id)
                await pushHosts(site, delivery, PUSH_KIND.DELIVERY_RECEIVED, { courier, hostLocation: location.name, otp })
                await publishDelivery(site, delivery)
                return delivery
            },
        },
        {
            access: true,
            schema: 'collectDelivery(data: CollectDeliveryInput!): Delivery!',
            doc: { summary: 'Hand over a parcel. The guard types the code the host shows; a host can also confirm with it' },
            resolver: async (parent, { data }, context) => {
                const user = context.authedItem
                if (!user) throw unauthenticated(context, COLLECT_OP)
                const delivery = await getLive('Delivery', data.deliveryId)
                if (!delivery) throw notFound(context, COLLECT_OP, 'Delivery', ['data', 'deliveryId'])
                const gateRow = await getById('Gate', delivery.gate)
                const site = await getById('Site', gateRow.site)
                const scope = await getUserScope(user, context)
                const allowed = scope.isAdmin || scope.adminSiteIds.includes(site.id) || scope.guardSiteIds.includes(site.id) ||
                    scope.hostLocationIds.includes(delivery.hostLocation)
                // a parcel the caller can't see is answered like a missing one, so its existence isn't confirmed
                if (!allowed) throw notFound(context, COLLECT_OP, 'Delivery', ['data', 'deliveryId'])
                if (delivery.status !== DELIVERY_STATUS.AT_GATE) {
                    throw gateError(context, { ...COLLECT_OP, type: ERROR_TYPES.ALREADY_CLOSED, message: `This delivery is already ${delivery.status}` })
                }
                // after 5 wrong codes the code is void: the host asks for a new one (regenerateCollectionOtp)
                if (!delivery.collectionOtp) throw tooManyRequests(context, COLLECT_OP, null)
                if (String(data.otp || '').trim() !== delivery.collectionOtp) {
                    const { count } = await hit(OTP_FAILURES, delivery.id, RATE_LIMITS.COLLECTION_OTP_FAILURES)
                    if (count >= RATE_LIMITS.COLLECTION_OTP_FAILURES.max) {
                        await utils().Delivery.update(context, delivery.id, { ...DV_SENDER, collectionOtp: null })
                        throw tooManyRequests(context, COLLECT_OP, null)
                    }
                    throw gateError(context, { ...COLLECT_OP, type: ERROR_TYPES.WRONG_OTP, message: 'Wrong collection code', variable: ['data', 'otp'] })
                }
                await resetLimit(OTP_FAILURES, delivery.id)
                await utils().Delivery.update(context, delivery.id, {
                    ...DV_SENDER, status: DELIVERY_STATUS.COLLECTED, collectedAt: new Date().toISOString(),
                })
                const collected = await getById('Delivery', delivery.id)
                const location = await getById('HostLocation', collected.hostLocation)
                await pushHosts(site, collected, PUSH_KIND.DELIVERY_COLLECTED, { hostLocation: location && location.name })
                await publishDelivery(site, collected)
                return collected
            },
        },
        {
            access: true,
            schema: 'regenerateCollectionOtp(data: RegenerateCollectionOtpInput!): Delivery!',
            doc: { summary: 'A host of the parcel\'s flat/department gets a new collection code (e.g. after 5 wrong codes voided the old one)' },
            resolver: async (parent, { data }, context) => {
                const user = context.authedItem
                if (!user) throw unauthenticated(context, REGENERATE_OP)
                const delivery = await getLive('Delivery', data.deliveryId)
                if (!delivery) throw notFound(context, REGENERATE_OP, 'Delivery', ['data', 'deliveryId'])
                const hosts = await find('Host', { user: { id: user.id }, hostLocation: { id: delivery.hostLocation }, deletedAt: null })
                // only the parcel's hosts; to anyone else it doesn't exist
                if (!hosts.length) throw notFound(context, REGENERATE_OP, 'Delivery', ['data', 'deliveryId'])
                if (delivery.status !== DELIVERY_STATUS.AT_GATE) {
                    throw gateError(context, { ...REGENERATE_OP, type: ERROR_TYPES.ALREADY_CLOSED, message: `This delivery is already ${delivery.status}` })
                }
                await utils().Delivery.update(context, delivery.id, { ...DV_SENDER, collectionOtp: generateOtp() })
                await resetLimit(OTP_FAILURES, delivery.id)
                const updated = await getById('Delivery', delivery.id)
                const gateRow = await getById('Gate', updated.gate)
                const site = await getById('Site', gateRow.site)
                await publishDelivery(site, updated)
                return updated
            },
        },
    ],
})

module.exports = { DeliveryService, ENTRY_KIND }
