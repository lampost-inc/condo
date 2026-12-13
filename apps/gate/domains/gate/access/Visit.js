const { makeRules, siteOf } = require('./rules')

// Visits change state only through the gate services (createVisitRequest, decideVisitRequest, ...)
const { canRead: canReadVisits, canManage: canManageVisits } = makeRules({
    sitePath: 'gate.site',
    hostFilter: (scope) => scope.hostLocationIds.length ? { hostLocation: { id_in: scope.hostLocationIds } } : null,
    siteOfInput: siteOf.gate,
})

module.exports = { canReadVisits, canManageVisits }
