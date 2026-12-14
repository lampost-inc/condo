/**
 * Phone numbers in E.164. A number without a leading "+" is read in the site's country,
 * taken from its timezone (sites store no country), falling back to India.
 */
const { phone } = require('phone')

const conf = require('@open-condo/config')

const { DEFAULT_PHONE_COUNTRY } = require('@gate/domains/gate/constants')

// ISO 3166-1 alpha-3 by IANA zone, for the markets the app serves
const COUNTRY_BY_TIMEZONE = {
    'Asia/Kolkata': 'IND',
    'Asia/Calcutta': 'IND',
    'Africa/Kampala': 'UGA',
    'Africa/Nairobi': 'KEN',
    'Africa/Dar_es_Salaam': 'TZA',
    'Africa/Kigali': 'RWA',
    'Asia/Dubai': 'ARE',
}

function countryOfSite (site) {
    return COUNTRY_BY_TIMEZONE[site && site.timezone] || conf.GATE_DEFAULT_PHONE_COUNTRY || DEFAULT_PHONE_COUNTRY
}

/** E.164 string, or null when the input isn't a valid phone number. */
function normalizePhone (raw, country = DEFAULT_PHONE_COUNTRY) {
    const value = String(raw || '').trim()
    if (!value) return null
    const result = value.startsWith('+') ? phone(value) : phone(value, { country })
    return result.isValid ? result.phoneNumber : null
}

module.exports = { normalizePhone, countryOfSite }
