const { historical, versioned, uuided, tracked, softDeleted, dvAndSender, analytical } = require('@open-condo/keystone/plugins')
const { GQLListSchema } = require('@open-condo/keystone/schema')

const access = require('@gate/domains/gate/access/Gate')

const Gate = new GQLListSchema('Gate', {
    schemaDoc: 'One physical gate of a site. A site can have several gates from day one',
    fields: {
        site: {
            schemaDoc: 'Site this gate belongs to',
            type: 'Relationship', ref: 'Site', isRequired: true,
            knexOptions: { isNotNullable: true },
            kmigratorOptions: { null: false, on_delete: 'models.CASCADE' },
        },
        name: { schemaDoc: 'Display name, e.g. "Main gate"', type: 'Text', isRequired: true },
        isActive: { schemaDoc: 'Inactive gates are hidden from guard login and reports', type: 'Checkbox', isRequired: true, defaultValue: true },
    },
    plugins: [uuided(), versioned(), tracked(), softDeleted(), dvAndSender(), historical(), analytical()],
    access: {
        read: access.canReadGates,
        create: access.canManageGates,
        update: access.canManageGates,
        delete: false,
        auth: true,
    },
})

module.exports = { Gate }
