const { historical, versioned, uuided, tracked, softDeleted, dvAndSender, analytical } = require('@open-condo/keystone/plugins')
const { GQLListSchema } = require('@open-condo/keystone/schema')

const access = require('@gate/domains/gate/access/GuardDevice')

const GuardDevice = new GQLListSchema('GuardDevice', {
    schemaDoc: 'A shared guard phone tied to a gate. Created or refreshed by guardDutyLogin',
    fields: {
        gate: {
            schemaDoc: 'Gate this device works at',
            type: 'Relationship', ref: 'Gate', isRequired: true,
            knexOptions: { isNotNullable: true },
            kmigratorOptions: { null: false, on_delete: 'models.CASCADE' },
        },
        deviceId: { schemaDoc: 'Stable id the guard app generates on install', type: 'Text', isRequired: true },
        label: { schemaDoc: 'Optional label, e.g. "Main gate phone 1"', type: 'Text' },
        onDutyGuardName: { schemaDoc: 'Name typed by the guard at duty login', type: 'Text' },
        lastSeenAt: { schemaDoc: 'Last authenticated request or snapshot download', type: 'DateTimeUtc' },
        user: {
            schemaDoc: 'Guard user account the device signs in as',
            type: 'Relationship', ref: 'User',
            kmigratorOptions: { null: true, on_delete: 'models.SET_NULL' },
        },
    },
    plugins: [uuided(), versioned(), tracked(), softDeleted(), dvAndSender(), historical(), analytical()],
    access: {
        read: access.canReadGuardDevices,
        create: access.canManageGuardDevices,
        update: access.canManageGuardDevices,
        delete: false,
        auth: true,
    },
})

module.exports = { GuardDevice }
