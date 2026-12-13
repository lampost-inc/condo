/**
 * Who can see what. Every access rule in the gate domain is built from one "scope":
 *   - admins (User.isAdmin / isSupport) see everything
 *   - site admins (SiteAdmin rows) manage their sites
 *   - hosts (Host rows linked to the user) see their host locations
 *   - guards (GuardDevice rows linked to the user) see their gates' sites
 * The scope is cached on the request context, so one request computes it once.
 */
const uniq = require('lodash/uniq')

const { find } = require('@open-condo/keystone/schema')

const SCOPE_CACHE_KEY = '__gateUserScope'

async function computeScope (user) {
    const isAdmin = Boolean(user.isAdmin || user.isSupport)

    const [siteAdmins, hosts, devices] = await Promise.all([
        find('SiteAdmin', { user: { id: user.id }, deletedAt: null }),
        find('Host', { user: { id: user.id }, deletedAt: null }),
        find('GuardDevice', { user: { id: user.id }, deletedAt: null }),
    ])

    const guardGateIds = uniq(devices.map(d => d.gate).filter(Boolean))
    const guardGates = guardGateIds.length
        ? await find('Gate', { id_in: guardGateIds, deletedAt: null })
        : []

    return {
        userId: user.id,
        isAdmin,
        adminSiteIds: uniq(siteAdmins.map(a => a.site).filter(Boolean)),
        hostIds: hosts.map(h => h.id),
        hostLocationIds: uniq(hosts.map(h => h.hostLocation).filter(Boolean)),
        hostSiteIds: uniq(hosts.map(h => h.site).filter(Boolean)),
        guardDeviceIds: devices.map(d => d.id),
        guardGateIds,
        guardSiteIds: uniq(guardGates.map(g => g.site).filter(Boolean)),
    }
}

async function getUserScope (user, context) {
    if (!user || user.deletedAt) return null
    const cache = context ? (context[SCOPE_CACHE_KEY] = context[SCOPE_CACHE_KEY] || {}) : {}
    if (!cache[user.id]) cache[user.id] = computeScope(user)
    return await cache[user.id]
}

/** Sites the user can see in any role. */
function visibleSiteIds (scope) {
    return uniq([...scope.adminSiteIds, ...scope.guardSiteIds, ...scope.hostSiteIds])
}

/** Sites where the user may manage (admin or site admin). */
function managedSiteIds (scope) {
    return scope.adminSiteIds
}

function isGuardOnly (scope) {
    return scope && !scope.isAdmin && scope.guardDeviceIds.length > 0 && scope.adminSiteIds.length === 0
}

module.exports = {
    getUserScope,
    visibleSiteIds,
    managedSiteIds,
    isGuardOnly,
}
