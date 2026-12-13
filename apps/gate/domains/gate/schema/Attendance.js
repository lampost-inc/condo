const { historical, versioned, uuided, tracked, softDeleted, dvAndSender, analytical } = require('@open-condo/keystone/plugins')
const { GQLListSchema } = require('@open-condo/keystone/schema')

const access = require('@gate/domains/gate/access/Attendance')

const Attendance = new GQLListSchema('Attendance', {
    schemaDoc: 'One check-in (and later check-out) of a regular visitor. Written by checkInRegularVisitor / checkOutRegularVisitor',
    fields: {
        regularVisitor: {
            schemaDoc: 'Who came in',
            type: 'Relationship', ref: 'RegularVisitor', isRequired: true,
            knexOptions: { isNotNullable: true },
            kmigratorOptions: { null: false, on_delete: 'models.CASCADE' },
        },
        gate: {
            schemaDoc: 'Gate of the check-in',
            type: 'Relationship', ref: 'Gate', isRequired: true,
            knexOptions: { isNotNullable: true },
            kmigratorOptions: { null: false, on_delete: 'models.CASCADE' },
        },
        inAt: { schemaDoc: 'Check-in time', type: 'DateTimeUtc', isRequired: true },
        outAt: { schemaDoc: 'Check-out time', type: 'DateTimeUtc' },
    },
    plugins: [uuided(), versioned(), tracked(), softDeleted(), dvAndSender(), historical(), analytical()],
    access: {
        read: access.canReadAttendances,
        create: access.canManageAttendances,
        update: access.canManageAttendances,
        delete: false,
        auth: true,
    },
})

module.exports = { Attendance }
