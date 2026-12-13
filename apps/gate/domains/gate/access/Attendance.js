const { makeRules, siteOf } = require('./rules')

const { canRead: canReadAttendances, canManage: canManageAttendances } = makeRules({
    sitePath: 'gate.site',
    hostFilter: (scope) => scope.hostLocationIds.length ? { regularVisitor: { hostLocations_some: { id_in: scope.hostLocationIds } } } : null,
    siteOfInput: siteOf.gate,
})

module.exports = { canReadAttendances, canManageAttendances }
