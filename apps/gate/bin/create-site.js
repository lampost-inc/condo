/**
 * Support-only: create a Site, its first gate and duty PIN, and its first SiteAdmin.
 *
 *   node bin/create-site.js '<json>'
 *   {
 *     "name": "Green Park Society", "siteType": "society" | "factory",
 *     "condoPropertyId": "<uuid, optional>", "condoOrganizationId": "<uuid, optional>",
 *     "timezone": "Asia/Kolkata", "gateName": "Main gate", "pin": "4321",
 *     "adminEmail": "manager@example.com", "adminName": "Site manager"
 *   }
 * The admin user is created with a random password (printed once) if the email is new.
 */
const path = require('path')

const { prepareKeystoneExpressApp } = require('@open-condo/keystone/prepareKeystoneApp')
const { getRandomString } = require('@open-condo/keystone/test.utils')

const { DV_SENDER } = require('@gate/domains/gate/constants')
const { Site, Gate, GuardPin, SiteAdmin } = require('@gate/domains/gate/utils/serverSchema')
const { STAFF_USER_TYPE } = require('@gate/domains/user/constants')
const { User } = require('@gate/domains/user/utils/serverSchema')

async function main ([json]) {
    const input = JSON.parse(json || '{}')
    if (!input.name || !input.siteType || !input.adminEmail) throw new Error('name, siteType and adminEmail are required')
    const { keystone: context } = await prepareKeystoneExpressApp(path.resolve(__dirname, '..', 'index.js'), {
        excludeApps: ['NextApp', 'AdminUIApp', 'StitchSchemaMiddleware', 'RealtimeMiddleware', 'CondoOIDCMiddleware'],
    })
    const site = await Site.create(context, {
        ...DV_SENDER,
        name: input.name,
        siteType: input.siteType,
        timezone: input.timezone || 'Asia/Kolkata',
        ...(input.condoPropertyId ? { condoPropertyId: input.condoPropertyId } : {}),
        ...(input.condoOrganizationId ? { condoOrganizationId: input.condoOrganizationId } : {}),
    })
    const gate = await Gate.create(context, { ...DV_SENDER, site: { connect: { id: site.id } }, name: input.gateName || 'Main gate', isActive: true })
    const pin = input.pin || String(Math.floor(1000 + Math.random() * 9000))
    await GuardPin.create(context, { ...DV_SENDER, gate: { connect: { id: gate.id } }, pinHash: pin, label: 'First PIN' })

    let user = await User.getOne(context, { email: input.adminEmail, deletedAt: null })
    if (!user) {
        const password = getRandomString()
        user = await User.create(context, { ...DV_SENDER, email: input.adminEmail, name: input.adminName || input.adminEmail.split('@')[0], type: STAFF_USER_TYPE, password })
        console.info(`ADMIN PASSWORD (shown once): ${password}`)
    }
    await SiteAdmin.create(context, { ...DV_SENDER, site: { connect: { id: site.id } }, user: { connect: { id: user.id } } })
    console.info(JSON.stringify({ siteId: site.id, gateId: gate.id, guardPin: pin, adminUserId: user.id }, null, 2))
}

main(process.argv.slice(2)).then(() => process.exit(0)).catch((err) => {
    console.error(err)
    process.exit(1)
})
