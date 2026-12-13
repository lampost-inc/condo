const { makeRules, siteOf } = require('./rules')

const { canRead: canReadEntryLogs, canManage: canManageEntryLogs } = makeRules({
    sitePath: 'site',
    hostFilter: (scope) => scope.hostLocationIds.length ? { hostLocation: { id_in: scope.hostLocationIds } } : null,
    siteOfInput: siteOf.site,
})

module.exports = { canReadEntryLogs, canManageEntryLogs }
