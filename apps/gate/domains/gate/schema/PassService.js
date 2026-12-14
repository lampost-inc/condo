/**
 * Guest / appointment passes: hosts create and revoke them, guards verify them at the gate.
 */
const { GQLCustomSchema, find, getById } = require('@open-condo/keystone/schema')

const {
    ONE_TIME_PASS, RECURRING_PASS, PASS_REJECT_REASON, VISIT_STATUS, ENTRY_KIND, PUSH_KIND, DV_SENDER,
} = require('@gate/domains/gate/constants')
const { generateUniquePassCode, generateQrToken } = require('@gate/domains/gate/utils/codes')
const integrations = require('@gate/domains/gate/utils/integrations')
const { assertGuardCodeBudget, recordGuardCodeMiss } = require('@gate/domains/gate/utils/rateLimit')
const {
    notFound, forbidden, invalid, getLive, requireGateOperator, requireHostAt, createEntry, isWithinRecurrence, utils, minutesOf,
} = require('@gate/domains/gate/utils/serverSchema/gate')
const { pushText } = require('@gate/domains/gate/utils/terms')

const CREATE_OP = { mutation: 'createGuestPass' }
const REVOKE_OP = { mutation: 'revokeGuestPass' }
const VERIFY_OP = { mutation: 'verifyPass' }

const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/

function validateRecurrence (context, recurrence) {
    if (!recurrence) throw invalid(context, CREATE_OP, 'recurrence is required for recurring passes', ['data', 'recurrence'])
    const { daysOfWeek, fromTime, toTime } = recurrence
    if (!Array.isArray(daysOfWeek) || daysOfWeek.length === 0 || daysOfWeek.some(d => !Number.isInteger(d) || d < 1 || d > 7)) {
        throw invalid(context, CREATE_OP, 'daysOfWeek must hold ISO weekdays 1..7', ['data', 'recurrence', 'daysOfWeek'])
    }
    if (!TIME_RE.test(fromTime) || !TIME_RE.test(toTime)) {
        throw invalid(context, CREATE_OP, 'fromTime and toTime must be HH:MM', ['data', 'recurrence'])
    }
    if (minutesOf(fromTime) === minutesOf(toTime)) throw invalid(context, CREATE_OP, 'fromTime and toTime must differ', ['data', 'recurrence'])
    return { daysOfWeek: [...new Set(daysOfWeek)].sort(), fromTime, toTime }
}

/** Why a pass can't be used now, or null when it can. */
function rejectReason (pass, site, now) {
    if (pass.isRevoked) return PASS_REJECT_REASON.REVOKED
    if (new Date(pass.validFrom) > now) return PASS_REJECT_REASON.NOT_YET_VALID
    if (new Date(pass.validTo) < now) return PASS_REJECT_REASON.EXPIRED
    if (pass.maxUses !== null && pass.maxUses !== undefined && pass.uses >= pass.maxUses) return PASS_REJECT_REASON.USED_UP
    if (pass.kind === RECURRING_PASS && !isWithinRecurrence(pass.recurrence, now, site.timezone)) return PASS_REJECT_REASON.OUTSIDE_TIME_WINDOW
    return null
}

const PassService = new GQLCustomSchema('PassService', {
    types: [
        { access: true, type: 'enum PassRejectReason { not_found expired not_yet_valid outside_time_window used_up revoked wrong_site }' },
        { access: true, type: 'input PassRecurrenceInput { daysOfWeek: [Int!]!, fromTime: String!, toTime: String! }' },
        { access: true, type: 'input CreateGuestPassInput { hostLocationId: ID!, visitorName: String!, visitorPhone: String, kind: PassKindType!, validFrom: String!, validTo: String!, recurrence: PassRecurrenceInput, maxUses: Int }' },
        { access: true, type: 'input RevokeGuestPassInput { passId: ID! }' },
        { access: true, type: 'input VerifyPassInput { gateId: ID!, code: String, qrToken: String, clientRequestId: String }' },
        { access: true, type: 'type VerifyPassResult { ok: Boolean!, reason: PassRejectReason, pass: Pass, entryLog: EntryLog }' },
    ],
    mutations: [
        {
            access: true,
            schema: 'createGuestPass(data: CreateGuestPassInput!): Pass!',
            doc: { summary: 'A host issues a one-time or recurring pass; share Pass.shareText by WhatsApp or SMS' },
            resolver: async (parent, { data }, context) => {
                const { hostLocationId, visitorName, visitorPhone, kind, validFrom, validTo, recurrence, maxUses } = data
                const host = await requireHostAt(context, hostLocationId, CREATE_OP)
                if (!String(visitorName || '').trim()) throw invalid(context, CREATE_OP, 'visitorName is required', ['data', 'visitorName'])
                const from = new Date(validFrom)
                const to = new Date(validTo)
                if (isNaN(from) || isNaN(to) || to <= from) throw invalid(context, CREATE_OP, 'validTo must be after validFrom', ['data', 'validTo'])
                if (to < new Date()) throw invalid(context, CREATE_OP, 'validTo is in the past', ['data', 'validTo'])
                if (maxUses !== null && maxUses !== undefined && maxUses < 1) throw invalid(context, CREATE_OP, 'maxUses must be at least 1', ['data', 'maxUses'])

                const cleanRecurrence = kind === RECURRING_PASS ? validateRecurrence(context, recurrence) : null
                const uses = (maxUses === undefined) ? (kind === ONE_TIME_PASS ? 1 : null) : maxUses

                const created = await utils().Pass.create(context, {
                    ...DV_SENDER,
                    hostLocation: { connect: { id: hostLocationId } },
                    issuedBy: { connect: { id: host.id } },
                    visitorName: visitorName.trim(),
                    visitorPhone: visitorPhone || null,
                    kind,
                    code: await generateUniquePassCode(host.site),
                    qrToken: generateQrToken(),
                    validFrom: from.toISOString(),
                    validTo: to.toISOString(),
                    recurrence: cleanRecurrence,
                    maxUses: uses,
                    uses: 0,
                    isRevoked: false,
                })
                return await getById('Pass', created.id)
            },
        },
        {
            access: true,
            schema: 'revokeGuestPass(data: RevokeGuestPassInput!): Pass!',
            doc: { summary: 'A host revokes one of their passes' },
            resolver: async (parent, { data }, context) => {
                const pass = await getLive('Pass', data.passId)
                if (!pass) throw notFound(context, REVOKE_OP, 'Pass', ['data', 'passId'])
                await requireHostAt(context, pass.hostLocation, REVOKE_OP, { hidden: { what: 'Pass', variable: ['data', 'passId'] } })
                if (!pass.isRevoked) await utils().Pass.update(context, pass.id, { ...DV_SENDER, isRevoked: true })
                return await getById('Pass', pass.id)
            },
        },
        {
            access: true,
            schema: 'verifyPass(data: VerifyPassInput!): VerifyPassResult!',
            doc: { summary: 'The guard checks a code or QR. On success the entry is logged and the host told; no approval tap is needed' },
            resolver: async (parent, { data }, context) => {
                const { gateId, code, qrToken, clientRequestId } = data
                if (Boolean(code) === Boolean(qrToken)) throw invalid(context, VERIFY_OP, 'Send exactly one of code or qrToken', ['data'])
                const { gate, site, device } = await requireGateOperator(context, gateId, VERIFY_OP)
                await assertGuardCodeBudget(context, VERIFY_OP, device)
                const now = new Date()

                // an offline queue may send the same check twice
                if (clientRequestId) {
                    const [visit] = await find('Visit', { gate: { id: gate.id }, clientRequestId, deletedAt: null })
                    if (visit && visit.pass) {
                        const [entry] = await find('EntryLog', { kind: ENTRY_KIND.PASS, sourceId: visit.pass, gate: { id: gate.id }, inAt_gte: new Date(visit.createdAt).toISOString(), deletedAt: null })
                        return { ok: true, reason: null, pass: await getById('Pass', visit.pass), entryLog: entry || null }
                    }
                }

                const where = code ? { code: String(code).trim() } : { qrToken: String(qrToken).trim() }
                const candidates = await find('Pass', { ...where, deletedAt: null })
                if (!candidates.length) {
                    await recordGuardCodeMiss(context, VERIFY_OP, device)
                    return { ok: false, reason: PASS_REJECT_REASON.NOT_FOUND, pass: null, entryLog: null }
                }

                const locations = await Promise.all(candidates.map(p => getById('HostLocation', p.hostLocation)))
                const here = candidates.filter((p, i) => locations[i] && locations[i].site === site.id)
                if (!here.length) return { ok: false, reason: PASS_REJECT_REASON.WRONG_SITE, pass: null, entryLog: null }

                // codes are unique among a site's valid passes; prefer a usable one, then the newest
                const ranked = here
                    .map(p => ({ p, reason: rejectReason(p, site, now) }))
                    .sort((a, b) => (a.reason === null ? 0 : 1) - (b.reason === null ? 0 : 1) || new Date(b.p.createdAt) - new Date(a.p.createdAt))
                const { p: pass, reason } = ranked[0]
                if (reason) return { ok: false, reason, pass, entryLog: null }

                await utils().Pass.update(context, pass.id, { ...DV_SENDER, uses: (pass.uses || 0) + 1 })
                await utils().Visit.create(context, {
                    ...DV_SENDER,
                    gate: { connect: { id: gate.id } },
                    hostLocation: { connect: { id: pass.hostLocation } },
                    visitorName: pass.visitorName,
                    visitorPhone: pass.visitorPhone || null,
                    purpose: 'guest',
                    status: VISIT_STATUS.APPROVED,
                    escalationLevel: 1,
                    decidedBy: { connect: { id: pass.issuedBy } },
                    decidedAt: now.toISOString(),
                    pass: { connect: { id: pass.id } },
                    ...(device ? { createdByDevice: { connect: { id: device.id } } } : {}),
                    clientRequestId: clientRequestId || null,
                })
                const entryLog = await createEntry(context, {
                    site, gate, kind: ENTRY_KIND.PASS, sourceId: pass.id, personName: pass.visitorName, hostLocationId: pass.hostLocation,
                })

                const issuer = await getById('Host', pass.issuedBy)
                if (issuer && issuer.user) {
                    const { title, body } = pushText(site.siteType, PUSH_KIND.VISITOR_ARRIVED, { visitorName: pass.visitorName })
                    await integrations.sendPush({
                        userIds: [issuer.user], kind: PUSH_KIND.VISITOR_ARRIVED, title, body,
                        data: { kind: PUSH_KIND.VISITOR_ARRIVED, entryLogId: entryLog.id },
                    })
                }
                return { ok: true, reason: null, pass: await getById('Pass', pass.id), entryLog }
            },
        },
    ],
})

module.exports = { PassService, rejectReason, forbidden }
