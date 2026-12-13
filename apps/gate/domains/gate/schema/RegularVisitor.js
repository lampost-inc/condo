const { historical, versioned, uuided, tracked, softDeleted, dvAndSender, analytical } = require('@open-condo/keystone/plugins')
const { GQLListSchema, find } = require('@open-condo/keystone/schema')

const access = require('@gate/domains/gate/access/RegularVisitor')
const { REGULAR_VISITOR_ROLES } = require('@gate/domains/gate/constants')
const { generateUniqueRegularVisitorCode, generateQrToken } = require('@gate/domains/gate/utils/codes')
const { photoFileAdapter } = require('@gate/domains/gate/utils/files')

const RegularVisitor = new GQLListSchema('RegularVisitor', {
    schemaDoc: 'Someone who enters regularly: daily help in a society, a contract worker in a factory. ' +
        'Create with createRegularVisitor (accessCode and qrToken are generated)',
    fields: {
        site: {
            schemaDoc: 'Site',
            type: 'Relationship', ref: 'Site', isRequired: true,
            knexOptions: { isNotNullable: true },
            kmigratorOptions: { null: false, on_delete: 'models.CASCADE' },
        },
        name: { schemaDoc: 'Full name', type: 'Text', isRequired: true },
        phone: { schemaDoc: 'Phone', type: 'Text' },
        photo: { schemaDoc: 'Photo for the guard to recognise them', type: 'File', adapter: photoFileAdapter },
        role: { schemaDoc: 'maid, driver, cook, contractor, ...', type: 'Select', options: REGULAR_VISITOR_ROLES, dataType: 'string', isRequired: true },
        hostLocations: {
            schemaDoc: 'Flats or departments they work for',
            type: 'Relationship', ref: 'HostLocation', many: true,
        },
        accessCode: {
            schemaDoc: '6 digits, unique within the site. Generated. Hidden from guards',
            type: 'Text', isRequired: false,
            access: { read: access.canReadRegularVisitorSecrets, create: false, update: false },
        },
        qrToken: {
            schemaDoc: 'Token for their QR card. Generated. Hidden from guards',
            type: 'Text', isRequired: false,
            access: { read: access.canReadRegularVisitorSecrets, create: false, update: false },
            kmigratorOptions: { null: true, db_index: true },
        },
        permitExpiresOn: { schemaDoc: 'Factory contract workers: entry is refused after this date', type: 'CalendarDay' },
        entryAlertsEnabled: { schemaDoc: 'Push the linked hosts on every entry', type: 'Checkbox', isRequired: true, defaultValue: true },
        isActive: { schemaDoc: 'Inactive regular visitors are refused at the gate', type: 'Checkbox', isRequired: true, defaultValue: true },
        isInside: {
            schemaDoc: 'True while checked in and not yet out',
            type: 'Virtual',
            graphQLReturnType: 'Boolean',
            resolver: async (item) => {
                const open = await find('Attendance', { regularVisitor: { id: item.id }, outAt: null, deletedAt: null })
                return open.length > 0
            },
        },
    },
    hooks: {
        resolveInput: async ({ operation, resolvedData }) => {
            if (operation === 'create') {
                if (!resolvedData.accessCode) resolvedData.accessCode = await generateUniqueRegularVisitorCode(resolvedData.site)
                if (!resolvedData.qrToken) resolvedData.qrToken = generateQrToken()
            }
            return resolvedData
        },
    },
    plugins: [uuided(), versioned(), tracked(), softDeleted(), dvAndSender(), historical(), analytical()],
    access: {
        read: access.canReadRegularVisitors,
        create: access.canManageRegularVisitors,
        update: access.canManageRegularVisitors,
        delete: false,
        auth: true,
    },
})

module.exports = { RegularVisitor }
