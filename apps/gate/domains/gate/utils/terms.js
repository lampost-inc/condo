/**
 * Words people see, per site type. The packs are copies of contracts/terms/*.json
 * (kept in domains/gate/terms so the app does not reach outside its folder).
 */
const dayjs = require('dayjs')
const timezone = require('dayjs/plugin/timezone')
const utc = require('dayjs/plugin/utc')

const { FACTORY_SITE_TYPE } = require('@gate/domains/gate/constants')

const factory = require('@gate/domains/gate/terms/factory.json')
const society = require('@gate/domains/gate/terms/society.json')

dayjs.extend(utc)
dayjs.extend(timezone)

function termsFor (siteType) {
    return siteType === FACTORY_SITE_TYPE ? factory : society
}

function fill (template, values) {
    return String(template).replace(/\{(\w+)\}/g, (_, key) => (values[key] !== undefined && values[key] !== null) ? String(values[key]) : '')
}

function formatValidity (pass, tz) {
    const zone = tz || 'UTC'
    const from = dayjs(pass.validFrom).tz(zone)
    const to = dayjs(pass.validTo).tz(zone)
    const sameDay = from.format('YYYY-MM-DD') === to.format('YYYY-MM-DD')
    const range = sameDay
        ? `${from.format('D MMM YYYY')}, ${from.format('HH:mm')}–${to.format('HH:mm')}`
        : `${from.format('D MMM YYYY HH:mm')} – ${to.format('D MMM YYYY HH:mm')}`
    const recurrence = pass.recurrence
    if (recurrence && Array.isArray(recurrence.daysOfWeek)) {
        const names = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
        const days = recurrence.daysOfWeek.map(d => names[d - 1]).filter(Boolean).join(', ')
        return `${days}, ${recurrence.fromTime}–${recurrence.toTime}, until ${to.format('D MMM YYYY')}`
    }
    return range
}

function buildShareText ({ site, hostLocation, pass }) {
    const terms = termsFor(site && site.siteType)
    return fill(terms.shareText, {
        site: site ? site.name : '',
        hostLocation: hostLocation ? hostLocation.name : '',
        code: pass.code,
        validity: formatValidity(pass, site && site.timezone),
    })
}

/** Push titles in the site type's words. */
function pushText (siteType, kind, values = {}) {
    const terms = termsFor(siteType)
    const texts = {
        visit_approval: { title: `${terms.visit} at the gate`, body: `${values.visitorName || ''} for ${values.hostLocation || ''}. Approve?` },
        visitor_arrived: { title: `${terms.pass} used`, body: `${values.visitorName || ''} has arrived` },
        regular_visitor_entry: { title: `${terms.regularVisitor} arrived`, body: `${values.name || ''} checked in at ${values.gate || 'the gate'}` },
        delivery_received: { title: `${terms.delivery} at the gate`, body: `${values.courier || 'A delivery'} for ${values.hostLocation || ''}. Code ${values.otp || ''}` },
        delivery_collected: { title: `${terms.delivery} collected`, body: `${values.hostLocation || ''}` },
    }
    return texts[kind] || { title: terms.visit, body: '' }
}

module.exports = { termsFor, buildShareText, pushText, formatValidity }
