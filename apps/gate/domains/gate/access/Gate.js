const { makeRules, siteOf } = require('./rules')

const { canRead: canReadGates, canManage: canManageGates } = makeRules({
    sitePath: 'site',
    hostFilter: (scope) => scope.hostSiteIds.length ? { site: { id_in: scope.hostSiteIds } } : null,
    siteOfInput: siteOf.site,
})

module.exports = { canReadGates, canManageGates }
