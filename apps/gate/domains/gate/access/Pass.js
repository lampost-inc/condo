const { makeRules, siteOf, canReadUnlessGuard } = require('./rules')

const { canRead: canReadPasses, canManage: canManagePasses } = makeRules({
    sitePath: 'hostLocation.site',
    hostFilter: (scope) => scope.hostLocationIds.length ? { hostLocation: { id_in: scope.hostLocationIds } } : null,
    siteOfInput: siteOf.hostLocation,
})

module.exports = { canReadPasses, canManagePasses, canReadPassSecrets: canReadUnlessGuard }
