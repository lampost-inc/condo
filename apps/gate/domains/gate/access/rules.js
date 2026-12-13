/**
 * Shared access rules for the gate domain. Each list declares:
 *   sitePath      path from the item to its Site ('id' for Site itself)
 *   hostFilter    (scope) => where-filter of rows a host may read, or null
 *   guardRead     whether guards read rows of their sites (default true)
 *   siteOfInput   async (originalInput) => siteId for create checks
 * Everything else is denied (fail closed).
 */
const get = require('lodash/get')
const set = require('lodash/set')

const { throwAuthenticationError } = require('@open-condo/keystone/apolloErrorFormatter')
const { getById } = require('@open-condo/keystone/schema')

const { getUserScope, isGuardOnly } = require('@gate/domains/gate/utils/serverSchema/scope')

/**
 * The signed-in user. Login mutations (authenticateWithCondoToken, guardDutyLogin) start the
 * session mid-request and put the user on the context, so the nested `me` they return is read
 * with the new user's rights rather than as anonymous.
 */
function authedUser ({ authentication, context }) {
    return (authentication && authentication.item) || (context && context.__gateSessionUser) || null
}

function siteFilter (sitePath, siteIds) {
    if (!siteIds || siteIds.length === 0) return null
    if (sitePath === 'id') return { id_in: siteIds }
    const filter = {}
    set(filter, `${sitePath}.id_in`.split('.'), siteIds)
    return filter
}

function anyOf (filters) {
    const list = filters.filter(Boolean)
    if (list.length === 0) return false
    if (list.length === 1) return list[0]
    return { OR: list }
}

function connectedId (originalInput, field) {
    return get(originalInput, [field, 'connect', 'id']) || null
}

function connectedIds (originalInput, field) {
    const connect = get(originalInput, [field, 'connect'])
    if (!connect) return []
    return (Array.isArray(connect) ? connect : [connect]).map(x => x && x.id).filter(Boolean)
}

/** Builders for siteOfInput */
const siteOf = {
    site: async (input) => connectedId(input, 'site'),
    gate: async (input) => {
        const gateId = connectedId(input, 'gate')
        if (!gateId) return null
        const gate = await getById('Gate', gateId)
        return gate && !gate.deletedAt ? gate.site : null
    },
    hostLocation: async (input) => {
        const id = connectedId(input, 'hostLocation')
        if (!id) return null
        const location = await getById('HostLocation', id)
        return location && !location.deletedAt ? location.site : null
    },
}

function makeRules ({ sitePath, hostFilter = null, guardRead = true, siteOfInput = null, hostCanManage = null }) {
    async function canRead (args) {
        const { context } = args
        const user = authedUser(args)
        if (!user) return throwAuthenticationError()
        if (user.deletedAt) return false
        const scope = await getUserScope(user, context)
        if (scope.isAdmin) return {}

        return anyOf([
            siteFilter(sitePath, scope.adminSiteIds),
            guardRead ? siteFilter(sitePath, scope.guardSiteIds) : null,
            hostFilter ? hostFilter(scope) : null,
        ])
    }

    async function canManage (args) {
        const { context, operation, originalInput } = args
        const user = authedUser(args)
        if (!user) return throwAuthenticationError()
        if (user.deletedAt) return false
        const scope = await getUserScope(user, context)
        if (scope.isAdmin) return true

        if (operation === 'create') {
            if (hostCanManage && await hostCanManage(scope, originalInput, operation)) return true
            if (!siteOfInput || scope.adminSiteIds.length === 0) return false
            const siteId = await siteOfInput(originalInput)
            return Boolean(siteId && scope.adminSiteIds.includes(siteId))
        }

        if (operation === 'update') {
            const filters = [siteFilter(sitePath, scope.adminSiteIds)]
            if (hostCanManage && hostFilter && await hostCanManage(scope, originalInput, operation)) {
                filters.push(hostFilter(scope))
            }
            return anyOf(filters)
        }

        return false
    }

    return { canRead, canManage }
}

/** Field rule: hidden from guards (they get these values only through services). */
async function canReadUnlessGuard (args) {
    const { context } = args
    const user = authedUser(args)
    if (!user || user.deletedAt) return false
    const scope = await getUserScope(user, context)
    return !isGuardOnly(scope)
}

module.exports = {
    authedUser,
    makeRules,
    siteOf,
    siteFilter,
    anyOf,
    connectedId,
    connectedIds,
    canReadUnlessGuard,
}
