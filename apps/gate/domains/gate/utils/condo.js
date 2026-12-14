/**
 * The only place the Gate service talks to Condo. Tests mock this module.
 * Backed by @society/condo-client (packages/condo-client).
 */
const conf = require('@open-condo/config')
const { find } = require('@open-condo/keystone/schema')

// Development sign-in without a Condo instance (contracts/CHANGES-2.0.md, "Development sign-in").
// Both conditions are required, so a production deploy refuses demo tokens even if the flag leaks.
const DEMO_TOKEN = /^demo-resident-(\d{1,4})$/

function demoNumber (token) {
    if (conf.NODE_ENV === 'production' || String(conf.GATE_DEV_FAKE_CONDO || '').toLowerCase() !== 'true') return null
    const match = DEMO_TOKEN.exec(String(token || ''))
    return match ? match[1] : null
}

function demoCondoUserId (token) {
    const n = demoNumber(token)
    return n ? `00000000-0000-4000-8000-${n.padStart(12, '0')}` : null
}

/** Phone of demo resident n without a seeded host: +91 99000 0000n (to test household invites). */
function demoPhone (n) {
    return `+9199000${String(n).padStart(5, '0')}`
}

let client = null

function getClient () {
    if (!client) {
        const { createCondoClient } = require('@society/condo-client')
        client = createCondoClient({
            url: conf.CONDO_API_URL || `${conf.CONDO_DOMAIN}/admin/api`,
            fingerprint: 'gate-service',
        })
    }
    return client
}

/** Condo user behind a Condo bearer token, or null if the token is invalid. */
async function getCondoUser (token) {
    const demoId = demoCondoUserId(token)
    if (demoId) {
        // the demo user exists only if a seeded host carries their Condo id
        const [host] = await find('Host', { condoUserId: demoId, deletedAt: null })
        if (host) return { id: demoId, name: host.name, phone: host.phone }
        // or someone a household manager invited by the demo phone (contract 2.1)
        const n = demoNumber(token)
        const [invite] = await find('HouseholdInvite', { invitedPhone: demoPhone(n), status: 'pending', deletedAt: null })
        return invite ? { id: demoId, name: invite.invitedName, phone: demoPhone(n) } : null
    }
    return await getClient().getCurrentUser(token)
}

/** The resident's units: [{ residentId, organization, property, address, unitName, unitType }] */
async function getResidentUnits (token) {
    // demo users' hosts are already seeded and are linked by condoUserId
    if (demoCondoUserId(token)) return []
    return await getClient().getResidentUnits(token)
}

/** Whether the staff user behind the token has the Guard role in the organization. */
async function isGuardEmployee (organizationId, token) {
    return await getClient().isGuardEmployee(organizationId, token)
}

module.exports = { getCondoUser, getResidentUnits, isGuardEmployee, demoPhone }
