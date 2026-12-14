const { isWithinRecurrence } = require('./gate')

// Asia/Kolkata is UTC+5:30 with no daylight saving. 2026-12-14 is a Monday.
const at = (localIso) => new Date(`${localIso}+05:30`)
const TZ = 'Asia/Kolkata'

describe('isWithinRecurrence', () => {
    const day = { daysOfWeek: [1], fromTime: '09:00', toTime: '18:00' }
    const night = { daysOfWeek: [1], fromTime: '18:00', toTime: '09:00' }

    it('a day window covers its own weekday between the times, ends included', () => {
        expect(isWithinRecurrence(day, at('2026-12-14T09:00:00'), TZ)).toBe(true)
        expect(isWithinRecurrence(day, at('2026-12-14T18:00:00'), TZ)).toBe(true)
        expect(isWithinRecurrence(day, at('2026-12-14T18:01:00'), TZ)).toBe(false)
        expect(isWithinRecurrence(day, at('2026-12-15T10:00:00'), TZ)).toBe(false) // Tuesday
    })

    it('an overnight window runs into the next morning under the previous day', () => {
        expect(isWithinRecurrence(night, at('2026-12-14T22:00:00'), TZ)).toBe(true) // Monday night
        expect(isWithinRecurrence(night, at('2026-12-15T02:00:00'), TZ)).toBe(true) // Tuesday 02:00 = Monday's shift
        expect(isWithinRecurrence(night, at('2026-12-14T02:00:00'), TZ)).toBe(false) // Monday 02:00 = Sunday's shift
        expect(isWithinRecurrence(night, at('2026-12-15T12:00:00'), TZ)).toBe(false)
    })

    it('Monday\'s after-midnight part comes from Sunday', () => {
        const sunday = { daysOfWeek: [7], fromTime: '20:00', toTime: '06:00' }
        expect(isWithinRecurrence(sunday, at('2026-12-14T05:00:00'), TZ)).toBe(true)
    })
})
