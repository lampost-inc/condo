/**
 * Redis-backed abuse limits (contract 2.1 section 3).
 *
 * A limit is a counter per key with a fixed window: the first hit sets the window, later hits
 * count inside it. When a counter is over its maximum, callers get TOO_MANY_REQUESTS with
 * `retryAfterSec` (seconds left in the window). Counters live in the app's Redis, so they hold
 * across app instances.
 */
const { GQLError, GQLErrorCode: { TOO_MANY_REQUESTS } } = require('@open-condo/keystone/errors')
const { getKVClient } = require('@open-condo/keystone/kv')
const { getLogger } = require('@open-condo/keystone/logging')

const { RATE_LIMITS } = require('@gate/domains/gate/constants')

const logger = getLogger()

const PREFIX = 'gate:limit:'
const TOO_MANY_REQUESTS_TYPE = 'GATE_TOO_MANY_REQUESTS'

function kv () {
    return getKVClient()
}

function keyOf (name, id) {
    return `${PREFIX}${name}:${id}`
}

/** Seconds left on a key, at least 1 while it exists. */
async function secondsLeft (key) {
    const ttl = await kv().ttl(key)
    return ttl > 0 ? ttl : 1
}

/**
 * Adds one hit. Returns { count, retryAfterSec }.
 * Without a window the counter has no expiry (it is cleared with `resetLimit`).
 */
async function hit (name, id, { windowSec } = {}) {
    const key = keyOf(name, id)
    const count = await kv().incr(key)
    if (count === 1 && windowSec) await kv().expire(key, windowSec)
    return { count, retryAfterSec: windowSec ? await secondsLeft(key) : null }
}

async function count (name, id) {
    const value = await kv().get(keyOf(name, id))
    return Number(value) || 0
}

async function resetLimit (name, id) {
    await kv().del(keyOf(name, id))
}

function tooManyRequests (context, op, retryAfterSec) {
    const minutes = Math.max(1, Math.ceil((retryAfterSec || 60) / 60))
    return new GQLError({
        ...(op.mutation ? { mutation: op.mutation } : { query: op.query }),
        code: TOO_MANY_REQUESTS,
        type: TOO_MANY_REQUESTS_TYPE,
        message: `Too many attempts. Try again in ${minutes} minute${minutes === 1 ? '' : 's'}`,
        retryAfterSec: retryAfterSec || null,
    }, context)
}

/**
 * Throws TOO_MANY_REQUESTS if the counter is already at its maximum (check before the work).
 * @param {object} limit { max, windowSec }
 */
async function assertUnderLimit (context, op, name, id, limit) {
    const key = keyOf(name, id)
    const value = Number(await kv().get(key)) || 0
    if (value >= limit.max) throw tooManyRequests(context, op, limit.windowSec ? await secondsLeft(key) : null)
}

/** Counts one use and throws if it went over the maximum (for "N per window" limits). */
async function consume (context, op, name, id, limit) {
    const { count, retryAfterSec } = await hit(name, id, limit)
    if (count > limit.max) throw tooManyRequests(context, op, retryAfterSec)
    return count
}

/** The client address as Express saw it (trust proxy settings decide forwarded headers). */
function clientIp (context) {
    const req = context && context.req
    return (req && (req.ip || (req.socket && req.socket.remoteAddress))) || 'unknown'
}

/* ------------------------------------------------------------------ guard code guessing */

const GUARD_CODE = 'guard-code'

function operatorKey (context, device) {
    return (device && device.id) || (context.authedItem && context.authedItem.id) || clientIp(context)
}

/** verifyPass / check-in / check-out: refuse while the device is over its not-found budget. */
async function assertGuardCodeBudget (context, op, device) {
    await assertUnderLimit(context, op, GUARD_CODE, operatorKey(context, device), RATE_LIMITS.GUARD_CODE_NOT_FOUND)
}

/** Counts a code that matched nothing. */
async function recordGuardCodeMiss (context, op, device) {
    const id = operatorKey(context, device)
    const { count } = await hit(GUARD_CODE, id, RATE_LIMITS.GUARD_CODE_NOT_FOUND)
    if (count === RATE_LIMITS.GUARD_CODE_NOT_FOUND.max) {
        logger.warn({ msg: 'guard device reached its not-found code limit', entity: 'GuardDevice', entityId: (device && device.id) || id, count, data: op })
    }
}

module.exports = {
    TOO_MANY_REQUESTS_TYPE,
    assertGuardCodeBudget,
    recordGuardCodeMiss,
    hit,
    count,
    resetLimit,
    assertUnderLimit,
    consume,
    tooManyRequests,
    clientIp,
}
