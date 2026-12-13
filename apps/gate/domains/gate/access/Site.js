const { makeRules, siteOf } = require('./rules')

const { canRead: canReadSites, canManage: canManageSites } = makeRules({
    sitePath: 'id',
    hostFilter: (scope) => scope.hostSiteIds.length ? { id_in: scope.hostSiteIds } : null,
    siteOfInput: null, // sites are created by admins only
})

module.exports = { canReadSites, canManageSites, siteOf }
