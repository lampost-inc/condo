const { makeRules, siteOf, canReadUnlessGuard } = require('./rules')

const { canRead: canReadDeliveries, canManage: canManageDeliveries } = makeRules({
    sitePath: 'gate.site',
    hostFilter: (scope) => scope.hostLocationIds.length ? { hostLocation: { id_in: scope.hostLocationIds } } : null,
    siteOfInput: siteOf.gate,
})

module.exports = { canReadDeliveries, canManageDeliveries, canReadCollectionOtp: canReadUnlessGuard }
