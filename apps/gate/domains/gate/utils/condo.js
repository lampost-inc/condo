/**
 * The only place the Gate service talks to Condo. Tests mock this module.
 * Backed by @society/condo-client (packages/condo-client).
 */
const conf = require('@open-condo/config')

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
    return await getClient().getCurrentUser(token)
}

/** The resident's units: [{ residentId, organization, property, address, unitName, unitType }] */
async function getResidentUnits (token) {
    return await getClient().getResidentUnits(token)
}

/** Whether the staff user behind the token has the Guard role in the organization. */
async function isGuardEmployee (organizationId, token) {
    return await getClient().isGuardEmployee(organizationId, token)
}

module.exports = { getCondoUser, getResidentUnits, isGuardEmployee }
