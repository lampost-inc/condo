/**
 * @jest-environment node
 */
const { dailyAttendanceSummary, expirePasses, localDayWindow } = require('./housekeeping')

describe('expirePasses', () => {
    it('clears passes older than each site retention period', async () => {
        const now = new Date('2026-12-14T03:15:00Z')
        const repo = {
            listSites: jest.fn(async () => [{ id: 's1', visitorDataRetentionDays: 30 }, { id: 's2', visitorDataRetentionDays: 90 }]),
            softDeletePassesEndedBefore: jest.fn(async (siteId) => siteId === 's1' ? 4 : 1),
        }
        expect(await expirePasses({ repo, now: () => now })).toEqual({ sites: 2, deleted: 5 })
        expect(repo.softDeletePassesEndedBefore).toHaveBeenCalledWith('s1', new Date('2026-11-14T03:15:00Z'))
        expect(repo.softDeletePassesEndedBefore).toHaveBeenCalledWith('s2', new Date('2026-09-15T03:15:00Z'))
    })
})

describe('localDayWindow', () => {
    it('finds the site-local day in UTC', () => {
        // 20:30 in Bhuj (UTC+5:30) is 15:00 UTC
        const day = localDayWindow('Asia/Kolkata', new Date('2026-12-14T15:00:00Z'))
        expect(day).toEqual({ start: new Date('2026-12-13T18:30:00Z'), end: new Date('2026-12-14T18:30:00Z'), localHour: 20, date: '2026-12-14' })
    })
})

describe('dailyAttendanceSummary', () => {
    const site = { id: 's1', siteType: 'society', timezone: 'Asia/Kolkata' }
    const repo = () => ({
        listSites: jest.fn(async () => [site, { id: 's2', siteType: 'society', timezone: 'UTC' }]),
        listRegularVisitors: jest.fn(async () => [
            { id: 'rv1', name: 'Asha', role: 'maid', hostLocationIds: ['flat-1', 'flat-2'], entryAlertsEnabled: true, isActive: true },
            { id: 'rv2', name: 'Raju', role: 'driver', hostLocationIds: ['flat-1'], entryAlertsEnabled: true, isActive: true },
            { id: 'rv3', name: 'Muted', role: 'cook', hostLocationIds: ['flat-2'], entryAlertsEnabled: false, isActive: true },
        ]),
        listAttendances: jest.fn(async () => [
            { regularVisitor: 'rv1', inAt: '2026-12-14T02:35:00Z', outAt: '2026-12-14T06:00:00Z' },   // 08:05–11:30 IST
            { regularVisitor: 'rv1', inAt: '2026-12-14T11:00:00Z', outAt: null },                     // 16:30, still inside
        ]),
        listHostUsers: jest.fn(async () => [
            { user: 'u1', hostLocation: 'flat-1' },
            { user: 'u2', hostLocation: 'flat-2' },
            { user: null, hostLocation: 'flat-2' },
        ]),
    })

    it('sends one summary per host user at 20:00 site time', async () => {
        const r = repo()
        const sendPush = jest.fn(async () => ({ sent: 1 }))
        const result = await dailyAttendanceSummary({ repo: r, sendPush, now: () => new Date('2026-12-14T14:35:00Z') })

        expect(result).toEqual({ sites: 1, users: 2 })
        expect(r.listAttendances).toHaveBeenCalledWith('s1', new Date('2026-12-13T18:30:00Z'), new Date('2026-12-14T18:30:00Z'))
        expect(sendPush).toHaveBeenCalledWith({
            userIds: ['u1'], kind: 'attendance_summary', title: 'Daily help today',
            body: 'Asha (maid): 08:05–11:30, 16:30–inside; Raju (driver): did not come',
            data: { date: '2026-12-14', siteId: 's1' },
        })
        expect(sendPush).toHaveBeenCalledWith(expect.objectContaining({ userIds: ['u2'], body: 'Asha (maid): 08:05–11:30, 16:30–inside' }))
    })

    it('skips sites where it is not 20:00', async () => {
        const r = repo()
        const sendPush = jest.fn()
        expect(await dailyAttendanceSummary({ repo: r, sendPush, now: () => new Date('2026-12-14T10:00:00Z') })).toEqual({ sites: 0, users: 0 })
        expect(sendPush).not.toHaveBeenCalled()
    })

    it('uses the site type words for the title', async () => {
        const r = repo()
        r.listSites.mockResolvedValue([{ ...site, siteType: 'factory' }])
        const sendPush = jest.fn()
        await dailyAttendanceSummary({ repo: r, sendPush, now: () => new Date('2026-12-14T14:35:00Z'), termsFor: (t) => ({ regularVisitors: t === 'factory' ? 'Contract workers' : 'Daily help' }) })
        expect(sendPush.mock.calls[0][0].title).toBe('Contract workers today')
    })
})
