const { historical, versioned, uuided, tracked, softDeleted, dvAndSender, analytical } = require('@open-condo/keystone/plugins')
const { GQLListSchema } = require('@open-condo/keystone/schema')

const access = require('@gate/domains/gate/access/Host')

const Host = new GQLListSchema('Host', {
    schemaDoc: 'A person visitors come to see: a resident of a flat, or an employee of a department',
    fields: {
        site: {
            schemaDoc: 'Site of the host',
            type: 'Relationship', ref: 'Site', isRequired: true,
            knexOptions: { isNotNullable: true },
            kmigratorOptions: { null: false, on_delete: 'models.CASCADE' },
        },
        hostLocation: {
            schemaDoc: 'Flat or department',
            type: 'Relationship', ref: 'HostLocation', isRequired: true,
            knexOptions: { isNotNullable: true },
            kmigratorOptions: { null: false, on_delete: 'models.CASCADE' },
        },
        user: {
            schemaDoc: 'Gate user account of the host (null for hosts imported from an HR list who never signed in)',
            type: 'Relationship', ref: 'User',
            kmigratorOptions: { null: true, on_delete: 'models.SET_NULL' },
        },
        name: { schemaDoc: 'Full name', type: 'Text', isRequired: true },
        phone: {
            schemaDoc: 'Phone in E.164. Guards never read it; they get it from hostsForLocation once a visit escalates',
            type: 'Text',
            access: { read: access.canReadHostPhone, create: true, update: true },
        },
        condoUserId: { schemaDoc: 'Condo user behind this host (society)', type: 'Uuid' },
        escalationOrder: { schemaDoc: 'Order in the escalation chain: 1 is asked first', type: 'Integer', isRequired: true, defaultValue: 1 },
        receivesApprovals: { schemaDoc: 'Whether this host is asked to approve visitors', type: 'Checkbox', isRequired: true, defaultValue: true },
        isLocationHead: { schemaDoc: 'Factory: department head, asked when the employee does not answer', type: 'Checkbox', isRequired: true, defaultValue: false },
    },
    plugins: [uuided(), versioned(), tracked(), softDeleted(), dvAndSender(), historical(), analytical()],
    access: {
        read: access.canReadHosts,
        create: access.canManageHosts,
        update: access.canManageHosts,
        delete: false,
        auth: true,
    },
})

module.exports = { Host }
