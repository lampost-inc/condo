/**
 * Push for the Gate service process.
 *
 *   sendPush({ userIds, kind, title, body, data })  -> { sent, skipped, failed, invalidTokens }
 *   setPushDeviceResolver(async (userIds) => [{ token, platform, app }])
 *   setInvalidTokenHandler(async (tokens) => {})
 *
 * userIds are gate User ids (Host.user, PushDevice.user). Senders are built from env:
 *   FIREBASE_SERVICE_ACCOUNT_JSON                 Android (FCM HTTP v1)
 *   APNS_KEY_P8, APNS_KEY_ID, APNS_TEAM_ID,
 *   APNS_BUNDLE_IDS ('{"resident":"…","guard":"…"}' or 'resident=…,guard=…'),
 *   APNS_ENV ('production' | 'sandbox', default production in NODE_ENV=production)
 * With no keys, pushes are logged and counted as skipped.
 */
const conf = require('@open-condo/config')
const { getLogger } = require('@open-condo/keystone/logging')
const { find, getSchemaCtx } = require('@open-condo/keystone/schema')

const { createApnsSender } = require('./apns')
const { createFcmSender } = require('./fcm')
const { createPushService } = require('./service')

const logger = getLogger('gate-push')
const DV_SENDER = { dv: 1, sender: { dv: 1, fingerprint: 'gate-push-cleanup' } }

function parseBundleIds (value) {
    if (!value) return {}
    try {
        return JSON.parse(value)
    } catch (err) {
        return Object.fromEntries(String(value).split(',').map(pair => pair.split('=').map(s => s.trim())).filter(([k, v]) => k && v))
    }
}

function buildSenders () {
    const senders = {}
    if (conf.FIREBASE_SERVICE_ACCOUNT_JSON) {
        try {
            senders.fcm = createFcmSender({ serviceAccount: conf.FIREBASE_SERVICE_ACCOUNT_JSON })
        } catch (err) {
            logger.error({ msg: 'FCM disabled: bad FIREBASE_SERVICE_ACCOUNT_JSON', err })
        }
    }
    if (conf.APNS_KEY_P8 && conf.APNS_KEY_ID && conf.APNS_TEAM_ID) {
        try {
            const env = conf.APNS_ENV || (conf.NODE_ENV === 'production' ? 'production' : 'sandbox')
            senders.apns = createApnsSender({
                keyP8: conf.APNS_KEY_P8,
                keyId: conf.APNS_KEY_ID,
                teamId: conf.APNS_TEAM_ID,
                bundleIds: parseBundleIds(conf.APNS_BUNDLE_IDS),
                production: env === 'production',
            })
        } catch (err) {
            logger.error({ msg: 'APNs disabled: bad APNS_* settings', err })
        }
    }
    return senders
}

/** Default lookup: the PushDevice rows of these users. */
async function defaultResolveDevices (userIds) {
    const rows = await find('PushDevice', { user: { id_in: userIds }, deletedAt: null })
    return rows.map(row => ({ token: row.token, platform: row.platform, app: row.app }))
}

/** Default cleanup: soft-delete PushDevice rows whose token the provider rejected. */
async function defaultInvalidTokens (tokens) {
    const { PushDevice } = require('@gate/domains/gate/utils/serverSchema')
    const { keystone: context } = getSchemaCtx('PushDevice')
    const rows = await find('PushDevice', { token_in: tokens, deletedAt: null })
    for (const row of rows) await PushDevice.softDelete(context, row.id, 'id', DV_SENDER)
}

let resolveDevices = defaultResolveDevices
let onInvalidTokens = defaultInvalidTokens
let service = null

function getService () {
    if (!service) {
        service = createPushService({
            resolveDevices: (ids) => resolveDevices(ids),
            onInvalidTokens: (tokens) => onInvalidTokens(tokens),
            senders: buildSenders(),
            logger,
        })
    }
    return service
}

async function sendPush (push) {
    try {
        return await getService().sendPush(push)
    } catch (err) {
        // A push failure must never fail the mutation or task that asked for it
        logger.error({ msg: 'sendPush failed', err, data: { kind: push && push.kind } })
        return { sent: 0, skipped: 0, failed: (push && push.userIds || []).length, invalidTokens: [] }
    }
}

function setPushDeviceResolver (fn) {
    resolveDevices = fn || defaultResolveDevices
}

function setInvalidTokenHandler (fn) {
    onInvalidTokens = fn || defaultInvalidTokens
}

module.exports = {
    sendPush,
    setPushDeviceResolver,
    setInvalidTokenHandler,
    parseBundleIds,
}
