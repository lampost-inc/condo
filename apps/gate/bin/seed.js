/**
 * Demo data for the Gate service.
 *
 *   node bin/seed.js society     # 1 society, 2 gates, 40 flats in 2 towers, 2-3 residents per flat, 6 daily help
 *   node bin/seed.js factory     # 1 plant, 2 gates, 6 departments, 60 employees with heads, 10 contract workers
 *   node bin/seed.js all
 *
 * Every gate gets a duty PIN. A demo site admin and a demo resident/employee with email +
 * password are created so the admin pages and the API can be tried without Condo.
 * Seeding the same site name twice does nothing. Credentials are printed once.
 */
const path = require('path')

const dayjs = require('dayjs')

const { prepareKeystoneExpressApp } = require('@open-condo/keystone/prepareKeystoneApp')
const { find } = require('@open-condo/keystone/schema')
const { getRandomString } = require('@open-condo/keystone/test.utils')

const { DV_SENDER } = require('@gate/domains/gate/constants')
const {
    Site, Gate, GuardPin, HostLocation, Host, RegularVisitor, SiteAdmin,
} = require('@gate/domains/gate/utils/serverSchema')
const { STAFF_USER_TYPE, RESIDENT_USER_TYPE } = require('@gate/domains/user/constants')
const { User } = require('@gate/domains/user/utils/serverSchema')

const FIRST = ['Aarav', 'Diya', 'Kabir', 'Isha', 'Rohan', 'Ananya', 'Vikram', 'Meera', 'Arjun', 'Priya', 'Sanjay', 'Kavya', 'Rahul', 'Neha', 'Imran', 'Fatima', 'John', 'Mary', 'Harpreet', 'Gurpreet']
const LAST = ['Patel', 'Shah', 'Sharma', 'Iyer', 'Khan', 'Singh', 'Reddy', 'Nair', 'Gupta', 'Das', 'Mehta', 'Joshi']
const pickName = (i) => `${FIRST[i % FIRST.length]} ${LAST[(i * 7) % LAST.length]}`
const phone = (prefix, i) => `+91${prefix}${String(10000000 + i).slice(-8)}`

async function ensureUser (context, email, attrs) {
    const existing = await User.getOne(context, { email, deletedAt: null })
    if (existing) return { user: existing, password: null }
    const password = getRandomString()
    const user = await User.create(context, { ...DV_SENDER, email, password, ...attrs })
    return { user, password }
}

async function createSiteWithGates (context, { name, siteType, gateNames }) {
    const [existing] = await find('Site', { name, deletedAt: null })
    if (existing) return null
    const site = await Site.create(context, { ...DV_SENDER, name, siteType, timezone: 'Asia/Kolkata' })
    const gates = []
    for (const [index, gateName] of gateNames.entries()) {
        const gate = await Gate.create(context, { ...DV_SENDER, site: { connect: { id: site.id } }, name: gateName, isActive: true })
        const pin = String(4000 + index * 111 + Math.floor(Math.random() * 100))
        await GuardPin.create(context, { ...DV_SENDER, gate: { connect: { id: gate.id } }, pinHash: pin, label: 'Seed PIN' })
        gates.push({ id: gate.id, name: gateName, pin })
    }
    return { site, gates }
}

async function seedSociety (context) {
    const created = await createSiteWithGates(context, { name: 'Green Park Society (demo)', siteType: 'society', gateNames: ['Main gate', 'Back gate'] })
    if (!created) return { skipped: 'Green Park Society (demo) already exists' }
    const { site, gates } = created
    const flats = []
    let personIndex = 0
    for (const tower of ['A', 'B']) {
        for (let floor = 1; floor <= 5; floor++) {
            for (let unit = 1; unit <= 4; unit++) {
                const name = `${tower}-${floor}0${unit}`
                const flat = await HostLocation.create(context, { ...DV_SENDER, site: { connect: { id: site.id } }, name })
                flats.push(flat)
                const residents = 2 + ((floor + unit) % 2) // 2 or 3 per flat
                for (let r = 0; r < residents; r++) {
                    await Host.create(context, {
                        ...DV_SENDER,
                        site: { connect: { id: site.id } },
                        hostLocation: { connect: { id: flat.id } },
                        name: pickName(personIndex),
                        phone: phone('98', personIndex),
                        escalationOrder: r === 0 ? 1 : 2,
                        receivesApprovals: true,
                        isLocationHead: false,
                    })
                    personIndex++
                }
            }
        }
    }
    const roles = ['maid', 'driver', 'cook', 'cleaner', 'nanny', 'maid']
    for (let i = 0; i < roles.length; i++) {
        await RegularVisitor.create(context, {
            ...DV_SENDER,
            site: { connect: { id: site.id } },
            name: pickName(100 + i),
            phone: phone('97', i),
            role: roles[i],
            hostLocations: { connect: [flats[i * 3], flats[i * 3 + 1]].map(f => ({ id: f.id })) },
            entryAlertsEnabled: true,
            isActive: true,
        })
    }

    const admin = await ensureUser(context, 'society-admin@gate.local', { name: 'Society manager', type: STAFF_USER_TYPE })
    await SiteAdmin.create(context, { ...DV_SENDER, site: { connect: { id: site.id } }, user: { connect: { id: admin.user.id } } })
    const resident = await ensureUser(context, 'resident@gate.local', { name: 'Demo resident', type: RESIDENT_USER_TYPE, phone: '+919800000001' })
    await Host.create(context, {
        ...DV_SENDER,
        site: { connect: { id: site.id } },
        hostLocation: { connect: { id: flats[0].id } },
        user: { connect: { id: resident.user.id } },
        name: 'Demo resident',
        phone: '+919800000001',
        escalationOrder: 1,
        receivesApprovals: true,
        isLocationHead: false,
    })
    return {
        siteId: site.id, gates, flats: flats.length, residents: personIndex + 1, dailyHelp: roles.length,
        siteAdmin: { email: 'society-admin@gate.local', password: admin.password || '(unchanged)' },
        resident: { email: 'resident@gate.local', password: resident.password || '(unchanged)', flat: flats[0].name },
    }
}

async function seedFactory (context) {
    const created = await createSiteWithGates(context, { name: 'Kutch Cement Plant (demo)', siteType: 'factory', gateNames: ['Main gate', 'Material gate'] })
    if (!created) return { skipped: 'Kutch Cement Plant (demo) already exists' }
    const { site, gates } = created
    const departments = ['Production', 'Quality', 'Stores', 'Maintenance', 'Accounts', 'HR']
    const locations = []
    let personIndex = 0
    for (const department of departments) {
        const location = await HostLocation.create(context, { ...DV_SENDER, site: { connect: { id: site.id } }, name: department })
        locations.push(location)
        for (let e = 0; e < 10; e++) {
            const isHead = e === 0
            await Host.create(context, {
                ...DV_SENDER,
                site: { connect: { id: site.id } },
                hostLocation: { connect: { id: location.id } },
                name: pickName(200 + personIndex),
                phone: phone('96', personIndex),
                // employees are asked first; the head is the factory's last escalation level
                escalationOrder: isHead ? 2 : 1,
                receivesApprovals: !isHead,
                isLocationHead: isHead,
            })
            personIndex++
        }
    }
    for (let i = 0; i < 10; i++) {
        await RegularVisitor.create(context, {
            ...DV_SENDER,
            site: { connect: { id: site.id } },
            name: pickName(400 + i),
            phone: phone('95', i),
            role: i % 3 === 0 ? 'supplier' : 'contractor',
            hostLocations: { connect: [{ id: locations[i % locations.length].id }] },
            permitExpiresOn: dayjs().add(30 + i * 15, 'day').format('YYYY-MM-DD'),
            entryAlertsEnabled: false,
            isActive: true,
        })
    }
    const admin = await ensureUser(context, 'plant-admin@gate.local', { name: 'Plant security head', type: STAFF_USER_TYPE })
    await SiteAdmin.create(context, { ...DV_SENDER, site: { connect: { id: site.id } }, user: { connect: { id: admin.user.id } } })
    const employee = await ensureUser(context, 'employee@gate.local', { name: 'Demo employee', type: STAFF_USER_TYPE, phone: '+919600000001' })
    await Host.create(context, {
        ...DV_SENDER,
        site: { connect: { id: site.id } },
        hostLocation: { connect: { id: locations[1].id } },
        user: { connect: { id: employee.user.id } },
        name: 'Demo employee',
        phone: '+919600000001',
        escalationOrder: 1,
        receivesApprovals: true,
        isLocationHead: false,
    })
    return {
        siteId: site.id, gates, departments: departments.length, employees: personIndex + 1, contractWorkers: 10,
        siteAdmin: { email: 'plant-admin@gate.local', password: admin.password || '(unchanged)' },
        employee: { email: 'employee@gate.local', password: employee.password || '(unchanged)', department: locations[1].name },
    }
}

async function main ([what = 'all']) {
    if (!['society', 'factory', 'all'].includes(what)) throw new Error('use: seed.js society|factory|all')
    const { keystone: context } = await prepareKeystoneExpressApp(path.resolve(__dirname, '..', 'index.js'), {
        excludeApps: ['NextApp', 'AdminUIApp', 'StitchSchemaMiddleware', 'RealtimeMiddleware', 'CondoOIDCMiddleware'],
    })
    const result = {}
    if (what === 'society' || what === 'all') result.society = await seedSociety(context)
    if (what === 'factory' || what === 'all') result.factory = await seedFactory(context)
    console.info(JSON.stringify(result, null, 2))
}

main(process.argv.slice(2)).then(() => process.exit(0)).catch((err) => {
    console.error(err)
    process.exit(1)
})
