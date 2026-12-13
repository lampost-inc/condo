const { buildApnsPayload, buildFcmMessage, kindInfo } = require('./messages')

const noopLogger = { info () {}, warn () {}, error () {} }

/**
 * @param {object} opts
 * @param {(userIds: string[]) => Promise<Array<{ token: string, platform: 'ios'|'android', app: 'resident'|'guard' }>>} opts.resolveDevices
 * @param {{ fcm?: { send }, apns?: { send } }} opts.senders   a missing sender means that platform is skipped
 * @param {(tokens: string[]) => Promise<void>} [opts.onInvalidTokens]
 * @param {object} [opts.logger]
 */
function createPushService ({ resolveDevices, senders = {}, onInvalidTokens, logger = noopLogger }) {
    /**
     * @param {{ userIds: string[], kind: string, title: string, body: string, data?: object }} push
     * @returns {Promise<{ sent: number, skipped: number, failed: number, invalidTokens: string[] }>}
     */
    async function sendPush ({ userIds, kind, title, body, data = {} }) {
        const { app, urgent } = kindInfo(kind)
        const result = { sent: 0, skipped: 0, failed: 0, invalidTokens: [] }
        const ids = [...new Set((userIds || []).filter(Boolean).map(String))]
        if (!ids.length) return result
        if (!resolveDevices) {
            logger.warn({ msg: 'push skipped: no device resolver set', data: { kind } })
            return result
        }

        const seen = new Set()
        const devices = (await resolveDevices(ids)).filter((d) => {
            if (!d || !d.token || d.app !== app || seen.has(d.token)) return false
            seen.add(d.token)
            return true
        })

        await Promise.all(devices.map(async (device) => {
            const sender = device.platform === 'android' ? senders.fcm : device.platform === 'ios' ? senders.apns : null
            if (!sender) {
                result.skipped++
                logger.info({ msg: 'push skipped: no sender configured', data: { kind, platform: device.platform } })
                return
            }
            let outcome
            try {
                outcome = device.platform === 'android'
                    ? await sender.send(buildFcmMessage(device.token, { kind, title, body, data }))
                    : await sender.send(device.token, device.app, buildApnsPayload({ kind, title, body, data }), {
                        urgent, collapseId: data.visitId ? `visit-${data.visitId}` : undefined,
                    })
            } catch (err) {
                outcome = { ok: false, invalidToken: false, error: err.message }
            }
            if (outcome.ok) {
                result.sent++
                return
            }
            result.failed++
            if (outcome.invalidToken) result.invalidTokens.push(device.token)
            logger.warn({ msg: 'push failed', data: { kind, platform: device.platform, status: outcome.status, error: outcome.error } })
        }))

        if (result.invalidTokens.length && onInvalidTokens) {
            try {
                await onInvalidTokens(result.invalidTokens)
            } catch (err) {
                logger.error({ msg: 'invalid push token cleanup failed', err })
            }
        }
        return result
    }

    return { sendPush }
}

module.exports = { createPushService }
