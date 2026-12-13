const { throwAuthenticationError } = require('@open-condo/keystone/apolloErrorFormatter')

const { connectedId } = require('./rules')

async function canReadPushDevices ({ authentication: { item: user } }) {
    if (!user) return throwAuthenticationError()
    if (user.deletedAt) return false
    if (user.isAdmin || user.isSupport) return {}
    return { user: { id: user.id } }
}

async function canManagePushDevices ({ authentication: { item: user }, operation, originalInput }) {
    if (!user) return throwAuthenticationError()
    if (user.deletedAt) return false
    if (user.isAdmin || user.isSupport) return true
    if (operation === 'create') return connectedId(originalInput, 'user') === user.id
    if (operation === 'update') return { user: { id: user.id } }
    return false
}

module.exports = { canReadPushDevices, canManagePushDevices }
