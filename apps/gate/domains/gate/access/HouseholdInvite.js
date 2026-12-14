const { makeRules, siteOf } = require('./rules')

// Invites change only through the household services; hosts read their own locations' invites, guards none
const { canRead: canReadHouseholdInvites, canManage: canManageHouseholdInvites } = makeRules({
    sitePath: 'site',
    guardRead: false,
    hostFilter: (scope) => scope.hostLocationIds.length ? { hostLocation: { id_in: scope.hostLocationIds } } : null,
    siteOfInput: siteOf.site,
})

module.exports = { canReadHouseholdInvites, canManageHouseholdInvites }
