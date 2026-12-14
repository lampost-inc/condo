import { createHash } from 'crypto'

import { codeHash, sha256Hex } from '../offline/sha256'
import { inRecurringWindow, siteClock } from '../offline/siteTime'
import { checkRegularVisitorOffline, emptyUsage, isSnapshotStale, verifyPassOffline } from '../offline/verifier'

import type { OfflineSnapshot } from '../types'

const SITE = '0b9d7f3e-5c1a-4f7e-9a1b-2c3d4e5f6a7b'

function snapshot (over: Partial<OfflineSnapshot> = {}): OfflineSnapshot {
    return {
        gate: { id: 'g1', name: 'Main gate', site: { id: SITE, timezone: 'Asia/Kolkata', siteType: 'society' } },
        generatedAt: '2026-12-14T00:00:00Z',
        validUntil: '2026-12-14T12:00:00Z',
        hostLocations: [],
        passes: [
            {
                passId: 'p-once',
                codeHash: codeHash(SITE, '482913'),
                qrHash: codeHash(SITE, `${SITE}.qr-once`),
                visitorName: 'Asha',
                hostLocationId: 'hl-a101',
                validFrom: '2026-12-14T03:30:00Z',
                validTo: '2026-12-14T18:30:00Z',
                usesLeft: 1,
            },
            {
                passId: 'p-cook',
                codeHash: codeHash(SITE, '771100'),
                qrHash: codeHash(SITE, `${SITE}.qr-cook`),
                visitorName: 'Ravi',
                hostLocationId: 'hl-a101',
                validFrom: '2026-12-01T00:00:00Z',
                validTo: '2027-01-31T00:00:00Z',
                // Mon–Sat, 07:00–10:00 in Bhuj (IST, UTC+5:30)
                recurrence: { daysOfWeek: [1, 2, 3, 4, 5, 6], fromTime: '07:00', toTime: '10:00' },
                usesLeft: null,
            },
        ],
        regularVisitors: [
            {
                regularVisitorId: 'rv-maid',
                codeHash: codeHash(SITE, '123456'),
                qrHash: codeHash(SITE, `${SITE}.qr-maid`),
                name: 'Kamla',
                role: 'maid',
                hostLocationIds: ['hl-a101'],
                permitExpiresOn: null,
            },
            {
                regularVisitorId: 'rv-contract',
                codeHash: codeHash(SITE, '654321'),
                qrHash: codeHash(SITE, `${SITE}.qr-contract`),
                name: 'Imran',
                role: 'contractor',
                hostLocationIds: ['hl-qa'],
                permitExpiresOn: '2026-12-13',
            },
        ],
        ...over,
    }
}

describe('sha256Hex', () => {
    it.each(['', 'abc', '482913', `${SITE}:482913`, 'Kamla ಕಮಲಾ 🚪', 'x'.repeat(200)])('matches node crypto for %p', (text) => {
        expect(sha256Hex(text)).toBe(createHash('sha256').update(text, 'utf8').digest('hex'))
    })

    it('hashes codes as sha256(siteId + ":" + code), trimming spaces', () => {
        expect(codeHash(SITE, ' 482913 ')).toBe(createHash('sha256').update(`${SITE}:482913`).digest('hex'))
    })
})

describe('site time', () => {
    it('reads the wall clock in the site zone, not the phone zone', () => {
        // 2026-12-14 is a Monday. 02:00Z = 07:30 IST.
        const c = siteClock(new Date('2026-12-14T02:00:00Z'), 'Asia/Kolkata')
        expect(c).toEqual({ isoWeekday: 1, minuteOfDay: 7 * 60 + 30, date: '2026-12-14' })
    })

    it('rolls the date over at site midnight', () => {
        // 19:00Z Sunday 13 Dec = 00:30 IST Monday 14 Dec
        const c = siteClock(new Date('2026-12-13T19:00:00Z'), 'Asia/Kolkata')
        expect(c.isoWeekday).toBe(1)
        expect(c.date).toBe('2026-12-14')
    })

    it('handles windows that run past midnight', () => {
        const night = { daysOfWeek: [5], fromTime: '22:00', toTime: '06:00' } // Friday night shift
        expect(inRecurringWindow({ isoWeekday: 5, minuteOfDay: 23 * 60, date: '' }, night)).toBe(true)
        expect(inRecurringWindow({ isoWeekday: 6, minuteOfDay: 5 * 60, date: '' }, night)).toBe(true)
        expect(inRecurringWindow({ isoWeekday: 6, minuteOfDay: 7 * 60, date: '' }, night)).toBe(false)
        expect(inRecurringWindow({ isoWeekday: 4, minuteOfDay: 23 * 60, date: '' }, night)).toBe(false)
    })

    it('includes the end minute of a window, like the Gate service (contract 2.0)', () => {
        const w = { daysOfWeek: [1], fromTime: '07:00', toTime: '10:00' }
        expect(inRecurringWindow({ isoWeekday: 1, minuteOfDay: 7 * 60, date: '' }, w)).toBe(true)
        expect(inRecurringWindow({ isoWeekday: 1, minuteOfDay: 10 * 60, date: '' }, w)).toBe(true)
        expect(inRecurringWindow({ isoWeekday: 1, minuteOfDay: 10 * 60 + 1, date: '' }, w)).toBe(false)
        const night = { daysOfWeek: [5], fromTime: '22:00', toTime: '06:00' }
        expect(inRecurringWindow({ isoWeekday: 6, minuteOfDay: 6 * 60, date: '' }, night)).toBe(true)
        expect(inRecurringWindow({ isoWeekday: 6, minuteOfDay: 6 * 60 + 1, date: '' }, night)).toBe(false)
    })
})

describe('verifyPassOffline', () => {
    const at = new Date('2026-12-14T04:00:00Z') // Monday 09:30 IST

    it('accepts a valid one-time code', () => {
        const r = verifyPassOffline(snapshot(), { code: '482913' }, at)
        expect(r).toMatchObject({ ok: true, reason: null, pass: { passId: 'p-once' } })
    })

    it('accepts the QR token too', () => {
        expect(verifyPassOffline(snapshot(), { qrToken: `${SITE}.qr-once` }, at).ok).toBe(true)
    })

    it('ignores spaces typed into the code', () => {
        expect(verifyPassOffline(snapshot(), { code: '482 913' }, at).ok).toBe(true)
    })

    it('rejects unknown codes', () => {
        expect(verifyPassOffline(snapshot(), { code: '000000' }, at).reason).toBe('not_found')
    })

    it('rejects before validFrom and after validTo', () => {
        expect(verifyPassOffline(snapshot(), { code: '482913' }, new Date('2026-12-14T03:00:00Z')).reason).toBe('not_yet_valid')
        expect(verifyPassOffline(snapshot(), { code: '482913' }, new Date('2026-12-14T19:00:00Z')).reason).toBe('expired')
    })

    it('uses the site time zone for recurring windows', () => {
        // 04:00Z = 09:30 IST Monday: inside 07:00–10:00 even though it is 04:00 in UTC
        expect(verifyPassOffline(snapshot(), { code: '771100' }, at).ok).toBe(true)
        // 05:00Z = 10:30 IST: outside
        expect(verifyPassOffline(snapshot(), { code: '771100' }, new Date('2026-12-14T05:00:00Z')).reason).toBe('outside_time_window')
        // Sunday 09:30 IST
        expect(verifyPassOffline(snapshot(), { code: '771100' }, new Date('2026-12-20T04:00:00Z')).reason).toBe('outside_time_window')
    })

    it('counts uses made on this device since the snapshot', () => {
        const usage = { ...emptyUsage(), passUses: { 'p-once': 1 } }
        expect(verifyPassOffline(snapshot(), { code: '482913' }, at, usage).reason).toBe('used_up')
        // unlimited passes are never used up
        expect(verifyPassOffline(snapshot(), { code: '771100' }, at, { ...emptyUsage(), passUses: { 'p-cook': 40 } }).ok).toBe(true)
    })

    it('flags a QR issued for another site', () => {
        const other = '11111111-2222-4333-8444-555555555555'
        expect(verifyPassOffline(snapshot(), { qrToken: `${other}.qr-once` }, at).reason).toBe('wrong_site')
    })

    it('knows when the snapshot needs refreshing', () => {
        expect(isSnapshotStale(snapshot(), at)).toBe(false)
        expect(isSnapshotStale(snapshot(), new Date('2026-12-14T13:00:00Z'))).toBe(true)
    })
})

describe('checkRegularVisitorOffline', () => {
    const at = new Date('2026-12-14T04:00:00Z')

    it('checks in a known code once', () => {
        expect(checkRegularVisitorOffline(snapshot(), { code: '123456' }, 'in', at)).toMatchObject({ ok: true, regularVisitor: { name: 'Kamla' } })
        const inside = { ...emptyUsage(), insideRegulars: { 'rv-maid': true } }
        expect(checkRegularVisitorOffline(snapshot(), { code: '123456' }, 'in', at, inside).reason).toBe('already_inside')
    })

    it('refuses an expired permit, by site-local date', () => {
        expect(checkRegularVisitorOffline(snapshot(), { code: '654321' }, 'in', at).reason).toBe('permit_expired')
        // 13 Dec 18:00Z is still 13 Dec 23:30 in IST: permit valid through that day
        expect(checkRegularVisitorOffline(snapshot(), { code: '654321' }, 'in', new Date('2026-12-13T18:00:00Z')).ok).toBe(true)
    })

    it('lets a check-out through when the device does not know, and refuses a known double check-out', () => {
        expect(checkRegularVisitorOffline(snapshot(), { qrToken: `${SITE}.qr-maid` }, 'out', at).ok).toBe(true)
        const out = { ...emptyUsage(), insideRegulars: { 'rv-maid': false } }
        expect(checkRegularVisitorOffline(snapshot(), { code: '123456' }, 'out', at, out).reason).toBe('not_inside')
    })
})
