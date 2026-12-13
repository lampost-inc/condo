const { historical, versioned, uuided, tracked, softDeleted, dvAndSender, analytical } = require('@open-condo/keystone/plugins')
const { GQLListSchema } = require('@open-condo/keystone/schema')

const access = require('@gate/domains/gate/access/GuardPin')
const { hashPin, isPinHash } = require('@gate/domains/gate/utils/codes')

const GuardPin = new GQLListSchema('GuardPin', {
    schemaDoc: 'Duty PIN for a gate. Guards sign in on a shared phone with it. Stored hashed',
    fields: {
        gate: {
            schemaDoc: 'Gate this PIN opens duty on',
            type: 'Relationship', ref: 'Gate', isRequired: true,
            knexOptions: { isNotNullable: true },
            kmigratorOptions: { null: false, on_delete: 'models.CASCADE' },
        },
        pinHash: {
            schemaDoc: 'scrypt hash of the PIN. Write the plain PIN into this field and it is hashed on save',
            type: 'Text',
            isRequired: true,
            access: { read: false, create: true, update: true },
        },
        label: { schemaDoc: 'Who the PIN was issued to, e.g. "Night shift"', type: 'Text' },
    },
    hooks: {
        resolveInput: async ({ resolvedData }) => {
            if (resolvedData.pinHash && !isPinHash(resolvedData.pinHash)) {
                resolvedData.pinHash = await hashPin(resolvedData.pinHash)
            }
            return resolvedData
        },
    },
    plugins: [uuided(), versioned(), tracked(), softDeleted(), dvAndSender(), historical(), analytical()],
    access: {
        read: access.canReadGuardPins,
        create: access.canManageGuardPins,
        update: access.canManageGuardPins,
        delete: false,
        auth: true,
    },
})

module.exports = { GuardPin }
