// Seed data for the mock Gate service. Two presets: a society and a factory.
// Every id is a readable string so tests and demos can refer to it directly.

const day = 24 * 60 * 60 * 1000

export function seedSociety () {
    const site = {
        id: 'site-society',
        name: 'Green Meadows',
        siteType: 'society',
        condoOrganizationId: 'condo-org-1',
        condoPropertyId: 'condo-property-1',
        timezone: 'Asia/Kolkata',
        approvalTimeoutSec: 45,
        maxEscalationLevel: 3,
        visitorDataRetentionDays: 90,
    }
    const gates = [
        { id: 'gate-main', siteId: site.id, name: 'Main Gate', isActive: true },
        { id: 'gate-back', siteId: site.id, name: 'Back Gate', isActive: true },
    ]
    // Towers A and B, floors 1-4, two flats a floor: A-101, A-102 ... B-402
    const hostLocations = []
    for (const tower of ['A', 'B']) {
        for (let floor = 1; floor <= 4; floor++) {
            for (let n = 1; n <= 2; n++) {
                const name = `${tower}-${floor}0${n}`
                hostLocations.push({
                    id: `hl-${name}`,
                    siteId: site.id,
                    name,
                    condoPropertyId: site.condoPropertyId,
                    condoUnitName: name,
                    condoUnitType: 'flat',
                })
            }
        }
    }
    const host = (n, name, location, order, extra = {}) => ({
        id: `host-${n}-${location}`,
        siteId: site.id,
        hostLocationId: `hl-${location}`,
        name,
        phone: `+9198250000${String(n).padStart(2, '0')}`,
        condoUserId: `condo-user-${n}`,
        escalationOrder: order,
        receivesApprovals: true,
        isLocationHead: false,
        ...extra,
    })
    const hosts = [
        host(1, 'Asha Mehta', 'A-101', 1),
        host(2, 'Rohan Mehta', 'A-101', 2),
        host(3, 'Kiran Shah', 'A-102', 1),
        host(4, 'Imran Sheikh', 'B-101', 1),
        host(1, 'Asha Mehta', 'B-102', 1), // one person, two flats
        host(5, 'Neha Joshi', 'B-201', 1),
    ]
    const regularVisitors = [
        {
            id: 'rv-sunita', siteId: site.id, name: 'Sunita Ben', phone: '+919825111001', photo: null,
            role: 'maid', hostLocationIds: ['hl-A-101', 'hl-A-102'], accessCode: '482913',
            qrToken: 'rvqr-sunita-7f3a9c', permitExpiresOn: null, entryAlertsEnabled: true, isActive: true,
        },
        {
            id: 'rv-ramesh', siteId: site.id, name: 'Ramesh Driver', phone: '+919825111002', photo: null,
            role: 'driver', hostLocationIds: ['hl-A-101'], accessCode: '731905',
            qrToken: 'rvqr-ramesh-2b81d4', permitExpiresOn: null, entryAlertsEnabled: true, isActive: true,
        },
        {
            id: 'rv-old', siteId: site.id, name: 'Former Cook', phone: null, photo: null,
            role: 'cook', hostLocationIds: ['hl-B-101'], accessCode: '100200',
            qrToken: 'rvqr-old-000000', permitExpiresOn: null, entryAlertsEnabled: false, isActive: false,
        },
    ]
    // A second, small society on the same server, for wrong-site and cross-site permission checks
    const other = { ...site, id: 'site-lakeview', name: 'Lake View', condoPropertyId: 'condo-property-2' }
    gates.push({ id: 'gate-lake', siteId: other.id, name: 'Lake View Gate', isActive: true })
    hostLocations.push({ id: 'hl-LV-101', siteId: other.id, name: 'LV-101', condoPropertyId: other.condoPropertyId, condoUnitName: 'LV-101', condoUnitType: 'flat' })
    hosts.push({ ...host(7, 'Farah Khan', 'LV-101', 1), siteId: other.id })
    // Condo users who are not members anywhere yet: they sign in only once a household invite
    // for their phone is waiting (contract 2.1). demo-resident-8 and demo-resident-9.
    const condoUsers = [
        { condoUserId: 'condo-user-8', name: 'Meera Iyer', phone: '+919900000008' },
        { condoUserId: 'condo-user-9', name: 'Dev Patel', phone: '+919900000009' },
    ]
    return { sites: [site, other], gates, hostLocations, hosts, regularVisitors, condoUsers }
}

export function seedFactory () {
    const site = {
        id: 'site-factory',
        name: 'Riverside Plant',
        siteType: 'factory',
        condoOrganizationId: null,
        condoPropertyId: null,
        timezone: 'Asia/Kolkata',
        approvalTimeoutSec: 60,
        maxEscalationLevel: 3,
        visitorDataRetentionDays: 180,
    }
    const gates = [
        { id: 'gate-main', siteId: site.id, name: 'Main Gate', isActive: true },
        { id: 'gate-material', siteId: site.id, name: 'Material Gate', isActive: true },
    ]
    const departments = ['Production', 'Quality', 'Maintenance', 'Stores', 'HR', 'Accounts']
    const hostLocations = departments.map(name => ({
        id: `hl-${name}`, siteId: site.id, name, condoPropertyId: null, condoUnitName: null, condoUnitType: null,
    }))
    // 60 employees, 10 per department; the first of each is the department head (asked second)
    const hosts = []
    let n = 1
    for (const dept of departments) {
        for (let i = 0; i < 10; i++, n++) {
            const head = i === 0
            hosts.push({
                id: `host-${n}-${dept}`,
                siteId: site.id,
                hostLocationId: `hl-${dept}`,
                name: head ? `${dept} Head` : `${dept} Employee ${i}`,
                phone: `+9198260000${String(n).padStart(2, '0')}`,
                condoUserId: `condo-user-${n}`,
                escalationOrder: head ? 2 : 1,
                receivesApprovals: true,
                isLocationHead: head,
            })
        }
    }
    // Reception answers last
    hosts.push({
        id: 'host-reception-HR', siteId: site.id, hostLocationId: 'hl-HR', name: 'Reception',
        phone: '+919826009999', condoUserId: 'condo-user-99', escalationOrder: 3, receivesApprovals: true, isLocationHead: false,
    })
    const regularVisitors = [
        {
            id: 'rv-contractor', siteId: site.id, name: 'Mahesh (welding contractor)', phone: '+919826111001', photo: null,
            role: 'contractor', hostLocationIds: ['hl-Maintenance'], accessCode: '552871', qrToken: 'rvqr-mahesh-91c2aa',
            permitExpiresOn: new Date(Date.now() + 60 * day).toISOString().slice(0, 10), entryAlertsEnabled: true, isActive: true,
        },
        {
            id: 'rv-expired', siteId: site.id, name: 'Old Permit Worker', phone: null, photo: null,
            role: 'contractor', hostLocationIds: ['hl-Production'], accessCode: '660001', qrToken: 'rvqr-expired-111111',
            permitExpiresOn: new Date(Date.now() - 2 * day).toISOString().slice(0, 10), entryAlertsEnabled: false, isActive: true,
        },
    ]
    return { sites: [site], gates, hostLocations, hosts, regularVisitors, condoUsers: [] }
}
