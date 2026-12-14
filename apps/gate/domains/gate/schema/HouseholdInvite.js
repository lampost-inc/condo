const { historical, versioned, uuided, tracked, softDeleted, dvAndSender, analytical } = require('@open-condo/keystone/plugins')
const { GQLListSchema } = require('@open-condo/keystone/schema')

const access = require('@gate/domains/gate/access/HouseholdInvite')
const { HOUSEHOLD_INVITE_STATUSES, HOUSEHOLD_INVITE_STATUS, HOUSEHOLD_RELATIONS } = require('@gate/domains/gate/constants')

const HouseholdInvite = new GQLListSchema('HouseholdInvite', {
    schemaDoc: 'An invitation to join a flat or department as a host. Accepted when the invited phone signs in (contract 2.1)',
    fields: {
        site: {
            schemaDoc: 'Site of the location',
            type: 'Relationship', ref: 'Site', isRequired: true,
            knexOptions: { isNotNullable: true },
            kmigratorOptions: { null: false, on_delete: 'models.CASCADE' },
        },
        hostLocation: {
            schemaDoc: 'Flat or department the person is invited to',
            type: 'Relationship', ref: 'HostLocation', isRequired: true,
            knexOptions: { isNotNullable: true },
            kmigratorOptions: { null: false, on_delete: 'models.CASCADE' },
        },
        invitedName: { schemaDoc: 'Name given by the inviter', type: 'Text', isRequired: true },
        invitedPhone: {
            schemaDoc: 'Phone in E.164; matched against the Condo user\'s phone at sign-in',
            type: 'Text', isRequired: true,
            kmigratorOptions: { null: false, db_index: true },
        },
        relation: { schemaDoc: 'family, tenant, staff or other', type: 'Select', options: HOUSEHOLD_RELATIONS, dataType: 'string', isRequired: true },
        receivesApprovals: { schemaDoc: 'Whether the new member will be asked to approve visitors', type: 'Checkbox', isRequired: true, defaultValue: true },
        status: {
            schemaDoc: 'pending, accepted, revoked or expired',
            type: 'Select', options: HOUSEHOLD_INVITE_STATUSES, dataType: 'string', isRequired: true, defaultValue: HOUSEHOLD_INVITE_STATUS.PENDING,
        },
        invitedBy: {
            schemaDoc: 'Host who sent it (null when a site admin did)',
            type: 'Relationship', ref: 'Host',
            kmigratorOptions: { null: true, on_delete: 'models.SET_NULL' },
        },
        expiresAt: { schemaDoc: 'After this the invite can no longer be accepted', type: 'DateTimeUtc', isRequired: true },
        acceptedAt: { schemaDoc: 'When the invited person signed in and joined', type: 'DateTimeUtc' },
        acceptedHost: {
            schemaDoc: 'Host row created on acceptance',
            type: 'Relationship', ref: 'Host',
            kmigratorOptions: { null: true, on_delete: 'models.SET_NULL' },
        },
    },
    plugins: [uuided(), versioned(), tracked(), softDeleted(), dvAndSender(), historical(), analytical()],
    access: {
        read: access.canReadHouseholdInvites,
        create: access.canManageHouseholdInvites,
        update: access.canManageHouseholdInvites,
        delete: false,
        auth: true,
    },
})

module.exports = { HouseholdInvite }
