/**
 * Codes, tokens and hashes used at the gate.
 */
const crypto = require('crypto')
const { promisify } = require('util')

const { find } = require('@open-condo/keystone/schema')

const scrypt = promisify(crypto.scrypt)
const PIN_HASH_PREFIX = 'scrypt$'
const MAX_CODE_ATTEMPTS = 20

function randomDigits (length = 6) {
    let out = ''
    while (out.length < length) out += crypto.randomInt(0, 10).toString()
    return out
}

function generateQrToken () {
    return crypto.randomBytes(24).toString('base64url')
}

function generateOtp () {
    return randomDigits(6)
}

/** sha256(siteId + ':' + value), hex. Used in offline snapshots. */
function siteHash (siteId, value) {
    return crypto.createHash('sha256').update(`${siteId}:${value}`).digest('hex')
}

async function hashPin (pin) {
    const salt = crypto.randomBytes(16).toString('hex')
    const key = await scrypt(String(pin), salt, 32)
    return `${PIN_HASH_PREFIX}${salt}$${key.toString('hex')}`
}

function isPinHash (value) {
    return typeof value === 'string' && value.startsWith(PIN_HASH_PREFIX)
}

async function verifyPin (pin, pinHash) {
    if (!isPinHash(pinHash)) return false
    const [, salt, hex] = pinHash.split('$')
    const expected = Buffer.from(hex, 'hex')
    const actual = await scrypt(String(pin), salt, expected.length)
    return crypto.timingSafeEqual(expected, actual)
}

/** 6-digit code unique among the site's currently valid, unrevoked passes. */
async function generateUniquePassCode (siteId, now = new Date()) {
    for (let i = 0; i < MAX_CODE_ATTEMPTS; i++) {
        const code = randomDigits(6)
        const clash = await find('Pass', {
            code,
            hostLocation: { site: { id: siteId } },
            isRevoked: false,
            validTo_gte: now.toISOString(),
            deletedAt: null,
        })
        if (clash.length === 0) return code
    }
    throw new Error('Could not generate a unique pass code')
}

/** 6-digit access code unique among the site's regular visitors. */
async function generateUniqueRegularVisitorCode (siteId) {
    for (let i = 0; i < MAX_CODE_ATTEMPTS; i++) {
        const code = randomDigits(6)
        const clash = siteId ? await find('RegularVisitor', { accessCode: code, site: { id: siteId }, deletedAt: null }) : []
        if (clash.length === 0) return code
    }
    throw new Error('Could not generate a unique access code')
}

module.exports = {
    generateQrToken,
    generateOtp,
    siteHash,
    hashPin,
    isPinHash,
    verifyPin,
    generateUniquePassCode,
    generateUniqueRegularVisitorCode,
}
