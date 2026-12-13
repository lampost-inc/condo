const { historical, versioned, uuided, tracked, softDeleted, dvAndSender, analytical } = require('@open-condo/keystone/plugins')
const { GQLListSchema } = require('@open-condo/keystone/schema')

const access = require('@gate/domains/gate/access/PushDevice')
const { PUSH_PLATFORMS, CLIENT_APPS } = require('@gate/domains/gate/constants')

const PushDevice = new GQLListSchema('PushDevice', {
    schemaDoc: 'A phone that receives gate pushes (FCM token on Android, APNs token on iOS). Written by registerPushDevice',
    fields: {
        user: {
            schemaDoc: 'Owner of the device',
            type: 'Relationship', ref: 'User', isRequired: true,
            knexOptions: { isNotNullable: true },
            kmigratorOptions: { null: false, on_delete: 'models.CASCADE' },
        },
        token: { schemaDoc: 'Push token', type: 'Text', isRequired: true, kmigratorOptions: { null: false, db_index: true } },
        platform: { schemaDoc: 'ios or android', type: 'Select', options: PUSH_PLATFORMS, dataType: 'string', isRequired: true },
        app: { schemaDoc: 'resident or guard', type: 'Select', options: CLIENT_APPS, dataType: 'string', isRequired: true },
    },
    plugins: [uuided(), versioned(), tracked(), softDeleted(), dvAndSender(), historical(), analytical()],
    access: {
        read: access.canReadPushDevices,
        create: access.canManagePushDevices,
        update: access.canManagePushDevices,
        delete: false,
        auth: true,
    },
})

module.exports = { PushDevice }
