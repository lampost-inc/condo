import { defaultInviteForm, localIso, toCreatePassInput, validateInvite } from '../invite'

const NOW = new Date(2026, 11, 14, 10, 0, 0)

describe('guest pass form', () => {
    it('accepts a sensible one-time pass and builds the contract input', () => {
        const f = { ...defaultInviteForm(NOW), visitorName: 'Priya Rao', visitorPhone: '+91 98250 11111' }
        expect(validateInvite(f, NOW)).toEqual({})
        const input = toCreatePassInput(f, 'hl-A-101')
        expect(input).toMatchObject({ hostLocationId: 'hl-A-101', visitorName: 'Priya Rao', kind: 'one_time', maxUses: 1 })
        expect(input.validFrom).toBe(localIso('2026-12-14', '09:00'))
        expect(input.validTo).toBe(localIso('2026-12-14', '21:00'))
        expect(input.recurrence).toBeUndefined()
    })

    it('reports each problem on its own field', () => {
        const f = { ...defaultInviteForm(NOW), visitorName: 'A', visitorPhone: 'call me', date: '2026-12-01', fromTime: '18:00', toTime: '09:00' }
        const e = validateInvite(f, NOW)
        expect(e.visitorName).toBeTruthy()
        expect(e.visitorPhone).toBeTruthy()
        expect(e.date).toMatch(/past/)
        expect(e.toTime).toMatch(/after/)
    })

    it('rejects badly formatted times and dates', () => {
        const e = validateInvite({ ...defaultInviteForm(NOW), visitorName: 'Ok Name', date: '14/12/2026', fromTime: '9am' }, NOW)
        expect(e.date).toBeTruthy()
        expect(e.fromTime).toBeTruthy()
    })

    it('needs days and a later last day for a recurring pass', () => {
        const base = { ...defaultInviteForm(NOW), visitorName: 'Gym trainer', kind: 'recurring' as const }
        expect(validateInvite({ ...base, daysOfWeek: [] }, NOW).daysOfWeek).toBeTruthy()
        expect(validateInvite({ ...base, untilDate: '2026-12-13' }, NOW).untilDate).toBeTruthy()

        const ok = { ...base, daysOfWeek: [3, 1, 5], untilDate: '2027-01-31', fromTime: '06:30', toTime: '08:00' }
        expect(validateInvite(ok, NOW)).toEqual({})
        const input = toCreatePassInput(ok, 'hl-A-101')
        expect(input.recurrence).toEqual({ daysOfWeek: [1, 3, 5], fromTime: '06:30', toTime: '08:00' })
        expect(input.maxUses).toBeNull()
        expect(input.validTo).toBe(localIso('2027-01-31', '23:59'))
    })

    it('writes local times with the device offset', () => {
        expect(localIso('2026-12-14', '09:05')).toMatch(/^2026-12-14T09:05:00[+-]\d{2}:\d{2}$/)
    })
})
