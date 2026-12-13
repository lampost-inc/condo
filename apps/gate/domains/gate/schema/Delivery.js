const { historical, versioned, uuided, tracked, softDeleted, dvAndSender, analytical } = require('@open-condo/keystone/plugins')
const { GQLListSchema } = require('@open-condo/keystone/schema')

const access = require('@gate/domains/gate/access/Delivery')
const { DELIVERY_STATUSES, DELIVERY_STATUS } = require('@gate/domains/gate/constants')
const { photoFileAdapter } = require('@gate/domains/gate/utils/files')

const Delivery = new GQLListSchema('Delivery', {
    schemaDoc: 'A parcel (society) or inbound delivery (factory) left at the gate. Written by logDelivery, closed by collectDelivery',
    fields: {
        hostLocation: {
            schemaDoc: 'Flat or department it is for',
            type: 'Relationship', ref: 'HostLocation', isRequired: true,
            knexOptions: { isNotNullable: true },
            kmigratorOptions: { null: false, on_delete: 'models.CASCADE' },
        },
        gate: {
            schemaDoc: 'Gate holding it',
            type: 'Relationship', ref: 'Gate', isRequired: true,
            knexOptions: { isNotNullable: true },
            kmigratorOptions: { null: false, on_delete: 'models.CASCADE' },
        },
        courier: { schemaDoc: 'Courier company', type: 'Text' },
        note: { schemaDoc: 'Free text', type: 'Text' },
        photo: { schemaDoc: 'Photo of the parcel', type: 'File', adapter: photoFileAdapter },
        status: { schemaDoc: 'at_gate, collected or returned', type: 'Select', options: DELIVERY_STATUSES, dataType: 'string', isRequired: true, defaultValue: DELIVERY_STATUS.AT_GATE },
        visit: {
            schemaDoc: 'Visit (purpose delivery, status leave_at_gate) this came from',
            type: 'Relationship', ref: 'Visit',
            kmigratorOptions: { null: true, on_delete: 'models.SET_NULL' },
        },
        receivedAt: { schemaDoc: 'When the guard logged it', type: 'DateTimeUtc', isRequired: true },
        collectedAt: { schemaDoc: 'When it was collected', type: 'DateTimeUtc' },
        clientRequestId: { schemaDoc: 'Idempotency key from the guard app offline queue', type: 'Text', kmigratorOptions: { null: true, db_index: true } },
        collectionOtp: {
            schemaDoc: 'One-time code the host shows to collect it. Never returned to guards',
            type: 'Text',
            access: { read: access.canReadCollectionOtp, create: true, update: true },
        },
    },
    plugins: [uuided(), versioned(), tracked(), softDeleted(), dvAndSender(), historical(), analytical()],
    access: {
        read: access.canReadDeliveries,
        create: access.canManageDeliveries,
        update: access.canManageDeliveries,
        delete: false,
        auth: true,
    },
})

module.exports = { Delivery }
