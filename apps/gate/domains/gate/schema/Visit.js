const { historical, versioned, uuided, tracked, softDeleted, dvAndSender, analytical } = require('@open-condo/keystone/plugins')
const { GQLListSchema } = require('@open-condo/keystone/schema')

const access = require('@gate/domains/gate/access/Visit')
const { VISIT_PURPOSES, VISIT_STATUSES, VISIT_STATUS } = require('@gate/domains/gate/constants')
const { photoFileAdapter } = require('@gate/domains/gate/utils/files')

const Visit = new GQLListSchema('Visit', {
    schemaDoc: 'A visitor at the gate waiting for (or past) a host decision. ' +
        'Status runs pending -> approved | denied | leave_at_gate | no_response | cancelled. ' +
        'Changed only through createVisitRequest, decideVisitRequest, cancelVisitRequest and escalation',
    fields: {
        gate: {
            schemaDoc: 'Gate the visitor is at',
            type: 'Relationship', ref: 'Gate', isRequired: true,
            knexOptions: { isNotNullable: true },
            kmigratorOptions: { null: false, on_delete: 'models.CASCADE' },
        },
        hostLocation: {
            schemaDoc: 'Flat or department being visited',
            type: 'Relationship', ref: 'HostLocation', isRequired: true,
            knexOptions: { isNotNullable: true },
            kmigratorOptions: { null: false, on_delete: 'models.CASCADE' },
        },
        visitorName: { schemaDoc: 'Visitor name as told to the guard', type: 'Text', isRequired: true },
        visitorPhone: { schemaDoc: 'Visitor phone', type: 'Text' },
        photo: { schemaDoc: 'Visitor photo taken by the guard', type: 'File', adapter: photoFileAdapter },
        purpose: { schemaDoc: 'Why the visitor came', type: 'Select', options: VISIT_PURPOSES, dataType: 'string', isRequired: true },
        note: { schemaDoc: 'Free text: cab company, courier name, other purpose', type: 'Text' },
        status: { schemaDoc: 'Decision state', type: 'Select', options: VISIT_STATUSES, dataType: 'string', isRequired: true, defaultValue: VISIT_STATUS.PENDING },
        escalationLevel: { schemaDoc: 'Current escalation level, starting at 1', type: 'Integer', isRequired: true, defaultValue: 1 },
        nextEscalationAt: { schemaDoc: 'When the current level times out', type: 'DateTimeUtc' },
        decidedBy: {
            schemaDoc: 'Host who decided',
            type: 'Relationship', ref: 'Host',
            kmigratorOptions: { null: true, on_delete: 'models.SET_NULL' },
        },
        decidedAt: { schemaDoc: 'When the decision was made', type: 'DateTimeUtc' },
        createdByDevice: {
            schemaDoc: 'Guard device that registered the visitor',
            type: 'Relationship', ref: 'GuardDevice',
            kmigratorOptions: { null: true, on_delete: 'models.SET_NULL' },
        },
        pass: {
            schemaDoc: 'Pass the visitor showed, when the visit came from verifyPass',
            type: 'Relationship', ref: 'Pass',
            kmigratorOptions: { null: true, on_delete: 'models.SET_NULL' },
        },
        clientRequestId: { schemaDoc: 'Idempotency key from the guard app offline queue', type: 'Text', kmigratorOptions: { null: true, db_index: true } },
    },
    plugins: [uuided(), versioned(), tracked(), softDeleted(), dvAndSender(), historical(), analytical()],
    access: {
        read: access.canReadVisits,
        create: access.canManageVisits,
        update: access.canManageVisits,
        delete: false,
        auth: true,
    },
})

module.exports = { Visit }
