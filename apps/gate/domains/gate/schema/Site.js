const { historical, versioned, uuided, tracked, softDeleted, dvAndSender, analytical } = require('@open-condo/keystone/plugins')
const { GQLListSchema } = require('@open-condo/keystone/schema')

const access = require('@gate/domains/gate/access/Site')
const {
    SITE_TYPES, DEFAULT_TIMEZONE, DEFAULT_APPROVAL_TIMEOUT_SEC, DEFAULT_MAX_ESCALATION_LEVEL, DEFAULT_RETENTION_DAYS,
} = require('@gate/domains/gate/constants')
const { getUserScope } = require('@gate/domains/gate/utils/serverSchema/scope')

const Site = new GQLListSchema('Site', {
    schemaDoc: 'A place with a gate: a housing society or a factory plant. siteType switches the words people see and a few behaviours',
    fields: {
        name: { schemaDoc: 'Display name, e.g. "Green Park Society"', type: 'Text', isRequired: true },
        siteType: { schemaDoc: 'society or factory', type: 'Select', options: SITE_TYPES, dataType: 'string', isRequired: true },
        condoOrganizationId: { schemaDoc: 'Condo organization this site maps to (null for factory sites without Condo data)', type: 'Uuid' },
        condoPropertyId: { schemaDoc: 'Condo property this site maps to', type: 'Uuid', kmigratorOptions: { null: true, db_index: true } },
        timezone: { schemaDoc: 'IANA timezone used for pass time windows and attendance days', type: 'Text', isRequired: true, defaultValue: DEFAULT_TIMEZONE },
        approvalTimeoutSec: { schemaDoc: 'Seconds a host has to answer before escalation moves to the next level', type: 'Integer', isRequired: true, defaultValue: DEFAULT_APPROVAL_TIMEOUT_SEC },
        maxEscalationLevel: { schemaDoc: 'How many escalation levels before a visit becomes no_response (1 = primary host only)', type: 'Integer', isRequired: true, defaultValue: DEFAULT_MAX_ESCALATION_LEVEL },
        visitorDataRetentionDays: { schemaDoc: 'Days visitor photos and phone numbers are kept', type: 'Integer', isRequired: true, defaultValue: DEFAULT_RETENTION_DAYS },
        isAdministeredByMe: {
            schemaDoc: 'True when the signed-in user may manage this site (admin, support, or a SiteAdmin of it). For the admin screens\' site picker',
            type: 'Virtual',
            graphQLReturnType: 'Boolean',
            resolver: async (item, args, context) => {
                const user = context.authedItem || context.__gateSessionUser
                if (!user) return false
                const scope = await getUserScope(user, context)
                return Boolean(scope.isAdmin || scope.adminSiteIds.includes(item.id))
            },
        },
    },
    plugins: [uuided(), versioned(), tracked(), softDeleted(), dvAndSender(), historical(), analytical()],
    access: {
        read: access.canReadSites,
        create: access.canManageSites,
        update: access.canManageSites,
        delete: false,
        auth: true,
    },
})

module.exports = { Site }
