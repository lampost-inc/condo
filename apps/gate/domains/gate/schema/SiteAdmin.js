const { historical, versioned, uuided, tracked, softDeleted, dvAndSender, analytical } = require('@open-condo/keystone/plugins')
const { GQLListSchema } = require('@open-condo/keystone/schema')

const access = require('@gate/domains/gate/access/SiteAdmin')

const SiteAdmin = new GQLListSchema('SiteAdmin', {
    schemaDoc: 'A user who manages one site: gates, PINs, guard devices, registry and logs',
    fields: {
        site: {
            schemaDoc: 'Managed site',
            type: 'Relationship', ref: 'Site', isRequired: true,
            knexOptions: { isNotNullable: true },
            kmigratorOptions: { null: false, on_delete: 'models.CASCADE' },
        },
        user: {
            schemaDoc: 'Admin user',
            type: 'Relationship', ref: 'User', isRequired: true,
            knexOptions: { isNotNullable: true },
            kmigratorOptions: { null: false, on_delete: 'models.CASCADE' },
        },
    },
    plugins: [uuided(), versioned(), tracked(), softDeleted(), dvAndSender(), historical(), analytical()],
    access: {
        read: access.canReadSiteAdmins,
        create: access.canManageSiteAdmins,
        update: access.canManageSiteAdmins,
        delete: false,
        auth: true,
    },
})

module.exports = { SiteAdmin }
