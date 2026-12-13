const { historical, versioned, uuided, tracked, softDeleted, dvAndSender, analytical } = require('@open-condo/keystone/plugins')
const { GQLListSchema } = require('@open-condo/keystone/schema')

const access = require('@gate/domains/gate/access/EntryLog')
const { ENTRY_KINDS } = require('@gate/domains/gate/constants')

const EntryLog = new GQLListSchema('EntryLog', {
    schemaDoc: 'One audit row per entry through a gate. Open rows (no outAt) are the "inside now" list',
    fields: {
        site: {
            schemaDoc: 'Site of the entry',
            type: 'Relationship', ref: 'Site', isRequired: true,
            knexOptions: { isNotNullable: true },
            kmigratorOptions: { null: false, on_delete: 'models.CASCADE' },
        },
        gate: {
            schemaDoc: 'Gate of entry',
            type: 'Relationship', ref: 'Gate', isRequired: true,
            knexOptions: { isNotNullable: true },
            kmigratorOptions: { null: false, on_delete: 'models.CASCADE' },
        },
        kind: { schemaDoc: 'visit, pass, regular_visitor or delivery', type: 'Select', options: ENTRY_KINDS, dataType: 'string', isRequired: true },
        sourceId: { schemaDoc: 'Id of the Visit, Pass, Attendance or Delivery behind this row', type: 'Uuid', isRequired: true },
        personName: { schemaDoc: 'Who came in', type: 'Text', isRequired: true },
        hostLocation: {
            schemaDoc: 'Flat or department visited',
            type: 'Relationship', ref: 'HostLocation',
            kmigratorOptions: { null: true, on_delete: 'models.SET_NULL' },
        },
        inAt: { schemaDoc: 'Entry time', type: 'DateTimeUtc', isRequired: true },
        outAt: { schemaDoc: 'Exit time', type: 'DateTimeUtc' },
        exitClientRequestId: { schemaDoc: 'Idempotency key of the markExit call that closed this row', type: 'Text' },
        exitGate: {
            schemaDoc: 'Gate of exit',
            type: 'Relationship', ref: 'Gate',
            kmigratorOptions: { null: true, on_delete: 'models.SET_NULL' },
        },
    },
    plugins: [uuided(), versioned(), tracked(), softDeleted(), dvAndSender(), historical(), analytical()],
    access: {
        read: access.canReadEntryLogs,
        create: access.canManageEntryLogs,
        update: access.canManageEntryLogs,
        delete: false,
        auth: true,
    },
})

module.exports = { EntryLog }
