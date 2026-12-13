const { makeRules, siteOf, canReadUnlessGuard } = require('./rules')

const { canRead: canReadHosts, canManage: canManageHosts } = makeRules({
    sitePath: 'site',
    hostFilter: (scope) => scope.hostLocationIds.length ? { hostLocation: { id_in: scope.hostLocationIds } } : null,
    siteOfInput: siteOf.site,
})

module.exports = { canReadHosts, canManageHosts, canReadHostPhone: canReadUnlessGuard }
