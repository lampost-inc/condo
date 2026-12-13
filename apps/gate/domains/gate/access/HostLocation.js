const { makeRules, siteOf } = require('./rules')

const { canRead: canReadHostLocations, canManage: canManageHostLocations } = makeRules({
    sitePath: 'site',
    hostFilter: (scope) => scope.hostLocationIds.length ? { id_in: scope.hostLocationIds } : null,
    siteOfInput: siteOf.site,
})

module.exports = { canReadHostLocations, canManageHostLocations }
