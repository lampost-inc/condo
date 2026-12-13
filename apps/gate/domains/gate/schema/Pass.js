const { historical, versioned, uuided, tracked, softDeleted, dvAndSender, analytical } = require('@open-condo/keystone/plugins')
const { GQLListSchema, getById } = require('@open-condo/keystone/schema')

const access = require('@gate/domains/gate/access/Pass')
const { PASS_KINDS } = require('@gate/domains/gate/constants')
const { buildShareText } = require('@gate/domains/gate/utils/terms')

const Pass = new GQLListSchema('Pass', {
    schemaDoc: 'Pre-approved entry issued by a host: one-time or recurring. Created by createGuestPass, checked by verifyPass',
    fields: {
        hostLocation: {
            schemaDoc: 'Flat or department the visitor comes to',
            type: 'Relationship', ref: 'HostLocation', isRequired: true,
            knexOptions: { isNotNullable: true },
            kmigratorOptions: { null: false, on_delete: 'models.CASCADE' },
        },
        issuedBy: {
            schemaDoc: 'Host who issued the pass',
            type: 'Relationship', ref: 'Host', isRequired: true,
            knexOptions: { isNotNullable: true },
            kmigratorOptions: { null: false, on_delete: 'models.CASCADE' },
        },
        visitorName: { schemaDoc: 'Guest name', type: 'Text', isRequired: true },
        visitorPhone: { schemaDoc: 'Guest phone', type: 'Text' },
        kind: { schemaDoc: 'one_time or recurring', type: 'Select', options: PASS_KINDS, dataType: 'string', isRequired: true },
        code: {
            schemaDoc: '6-digit code, unique among the site\'s currently valid passes. Hidden from guards',
            type: 'Text', isRequired: true,
            access: { read: access.canReadPassSecrets, create: true, update: false },
        },
        qrToken: {
            schemaDoc: 'Opaque token encoded in the QR. Hidden from guards',
            type: 'Text', isRequired: true,
            access: { read: access.canReadPassSecrets, create: true, update: false },
            kmigratorOptions: { null: false, db_index: true },
        },
        validFrom: { schemaDoc: 'Start of validity', type: 'DateTimeUtc', isRequired: true },
        validTo: { schemaDoc: 'End of validity', type: 'DateTimeUtc', isRequired: true },
        recurrence: { schemaDoc: 'Recurring passes: { daysOfWeek: [1..7], fromTime: "HH:MM", toTime: "HH:MM" } in the site timezone', type: 'Json' },
        maxUses: { schemaDoc: 'Uses allowed within validity; null = unlimited', type: 'Integer' },
        uses: { schemaDoc: 'Times the pass was used', type: 'Integer', isRequired: true, defaultValue: 0 },
        isRevoked: { schemaDoc: 'Revoked by the host', type: 'Checkbox', isRequired: true, defaultValue: false },
        shareText: {
            schemaDoc: 'Ready-made text to share by WhatsApp or SMS, in the site type\'s words',
            type: 'Virtual',
            graphQLReturnType: 'String',
            resolver: async (item) => {
                const location = await getById('HostLocation', item.hostLocation)
                const site = location ? await getById('Site', location.site) : null
                return buildShareText({ site, hostLocation: location, pass: item })
            },
        },
    },
    plugins: [uuided(), versioned(), tracked(), softDeleted(), dvAndSender(), historical(), analytical()],
    access: {
        read: access.canReadPasses,
        create: access.canManagePasses,
        update: access.canManagePasses,
        delete: false,
        auth: true,
    },
})

module.exports = { Pass }
