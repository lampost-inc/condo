const { historical, versioned, uuided, tracked, softDeleted, dvAndSender, analytical } = require('@open-condo/keystone/plugins')
const { GQLListSchema } = require('@open-condo/keystone/schema')

const access = require('@gate/domains/gate/access/HostLocation')

const HostLocation = new GQLListSchema('HostLocation', {
    schemaDoc: 'Where a host is: a flat in a society, a department in a factory',
    fields: {
        site: {
            schemaDoc: 'Site this location is in',
            type: 'Relationship', ref: 'Site', isRequired: true,
            knexOptions: { isNotNullable: true },
            kmigratorOptions: { null: false, on_delete: 'models.CASCADE' },
        },
        name: { schemaDoc: 'Display name, e.g. "A-101" or "Quality department"', type: 'Text', isRequired: true },
        condoPropertyId: { schemaDoc: 'Society: Condo property of the unit', type: 'Uuid' },
        condoUnitName: { schemaDoc: 'Society: Condo unit name', type: 'Text' },
        condoUnitType: { schemaDoc: 'Society: Condo unit type (flat, parking, ...)', type: 'Text' },
    },
    plugins: [uuided(), versioned(), tracked(), softDeleted(), dvAndSender(), historical(), analytical()],
    access: {
        read: access.canReadHostLocations,
        create: access.canManageHostLocations,
        update: access.canManageHostLocations,
        delete: false,
        auth: true,
    },
})

module.exports = { HostLocation }
