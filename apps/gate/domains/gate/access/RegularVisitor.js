const { makeRules, siteOf, connectedIds, connectedId, canReadUnlessGuard } = require('./rules')

// Hosts register and edit their own daily help: every linked location must be theirs
async function hostCanManage (scope, originalInput, operation) {
    if (!scope.hostLocationIds.length) return false
    const locationIds = connectedIds(originalInput, 'hostLocations')
    if (operation === 'create') {
        const siteId = connectedId(originalInput, 'site')
        if (!siteId || !scope.hostSiteIds.includes(siteId) || locationIds.length === 0) return false
    }
    if (operation === 'update' && originalInput && originalInput.site) return false // hosts can't move a regular visitor to another site
    return locationIds.every(id => scope.hostLocationIds.includes(id))
}

const { canRead: canReadRegularVisitors, canManage: canManageRegularVisitors } = makeRules({
    sitePath: 'site',
    hostFilter: (scope) => scope.hostLocationIds.length ? { hostLocations_some: { id_in: scope.hostLocationIds } } : null,
    siteOfInput: siteOf.site,
    hostCanManage,
})

module.exports = { canReadRegularVisitors, canManageRegularVisitors, canReadRegularVisitorSecrets: canReadUnlessGuard }
