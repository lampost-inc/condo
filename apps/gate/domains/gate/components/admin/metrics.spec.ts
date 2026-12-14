import { buildCsv } from './csv'
import {
    dailyCsvColumns,
    dailyRows,
    defaultRange,
    formatSeconds,
    formatShare,
    headlineItems,
    outcomeRows,
    PilotMetrics,
    queryWindow,
} from './metrics'

const TERMS = {
    visits: 'Visitors',
    passes: 'Guest passes',
    regularVisitors: 'Daily help',
    deliveries: 'Parcels',
    hosts: 'Residents',
    guard: 'Guard',
}

const METRICS: PilotMetrics = {
    siteId: 's1',
    from: '2026-12-01T18:30:00.000Z',
    to: '2026-12-15T18:30:00.000Z',
    visitsTotal: 40,
    visitsByPurpose: { guest: 25, delivery: 15 },
    visitsByOutcome: { approved: 30, denied: 2, leave_at_gate: 4, no_response: 3, cancelled: 1, pending: 0 },
    approvalResponseP50Sec: 18.4,
    approvalResponseP90Sec: 95,
    decidedWithinTimeoutShare: 0.8333,
    noResponseShare: 0.075,
    passEntries: 12,
    regularVisitorEntries: 60,
    deliveriesLogged: 9,
    deliveriesCollected: 7,
    hostsTotal: 80,
    hostsSignedIn: 52,
    activeGuardDevices: 2,
    entriesByDay: [
        { date: '2026-12-03', visits: 4, passes: 1, regular: 5, deliveries: 1 },
        { date: '2026-12-02', visits: 3, passes: '2', regular: -1, deliveries: null },
        { date: 'not a date', visits: 99 },
    ],
}

describe('pilot metrics helpers', () => {
    it('defaults to the last 14 site-local days, today included', () => {
        // 20:00 UTC on 14 Dec is already 15 Dec in India
        expect(defaultRange('Asia/Kolkata', new Date('2026-12-14T20:00:00Z'))).toEqual({ from: '2026-12-02', to: '2026-12-15' })
        expect(defaultRange('UTC', new Date('2026-12-14T20:00:00Z'))).toEqual({ from: '2026-12-01', to: '2026-12-14' })
    })

    it('turns site-local dates into an inclusive-exclusive window', () => {
        expect(queryWindow('2026-12-01', '2026-12-14', 'Asia/Kolkata')).toEqual({
            from: '2026-11-30T18:30:00.000Z',
            to: '2026-12-14T18:30:00.000Z',
        })
        expect(queryWindow('2026-12-05', '2026-12-05', 'UTC')).toEqual({ from: '2026-12-05T00:00:00.000Z', to: '2026-12-06T00:00:00.000Z' })
        expect(queryWindow('2026-12-10', '2026-12-01', 'UTC')).toBeNull()
        expect(queryWindow('', '2026-12-01', 'UTC')).toBeNull()
    })

    it('formats response times and shares', () => {
        expect(formatSeconds(18.4)).toBe('18 s')
        expect(formatSeconds(80)).toBe('1 min 20 s')
        expect(formatSeconds(120)).toBe('2 min')
        expect(formatSeconds(725)).toBe('12 min')
        expect(formatSeconds(null)).toBe('—')
        expect(formatShare(0.8333)).toBe('83%')
        expect(formatShare(undefined)).toBe('—')
    })

    it('builds the headline figures in decision order, with site words', () => {
        const items = headlineItems(METRICS, TERMS)
        expect(items.map(item => item.key)).toEqual(['p50', 'p90', 'withinTimeout', 'noResponse', 'visits', 'passes', 'regular', 'deliveries', 'hosts', 'devices'])
        const byKey = Object.fromEntries(items.map(item => [item.key, item]))
        expect(byKey.p50.value).toBe('18 s')
        expect(byKey.p50.hint).toBe('over 36 decided visitors')
        expect(byKey.p90.value).toBe('1 min 35 s')
        expect(byKey.withinTimeout.value).toBe('83%')
        expect(byKey.noResponse.value).toBe('8%')
        expect(byKey.deliveries).toMatchObject({ label: 'Parcels logged / collected', value: '9 / 7' })
        expect(byKey.hosts).toMatchObject({ label: 'Residents signed in', value: '52 / 80', hint: '65%' })
        expect(byKey.devices.label).toBe('Active guard devices')
    })

    it('copes with a site that has no decided visits', () => {
        const items = headlineItems({ ...METRICS, visitsByOutcome: {}, approvalResponseP50Sec: null, hostsTotal: 0, hostsSignedIn: 0 }, TERMS)
        const byKey = Object.fromEntries(items.map(item => [item.key, item]))
        expect(byKey.p50).toMatchObject({ value: '—', hint: 'no decided visits yet' })
        expect(byKey.hosts.hint).toBeUndefined()
    })

    it('cleans and sorts the daily rows, and exports them', () => {
        const rows = dailyRows(METRICS.entriesByDay)
        expect(rows).toEqual([
            { date: '2026-12-02', visits: 3, passes: 2, regular: 0, deliveries: 0, total: 5 },
            { date: '2026-12-03', visits: 4, passes: 1, regular: 5, deliveries: 1, total: 11 },
        ])
        expect(dailyRows(JSON.stringify([{ date: '2026-12-09', visits: 1 }]))).toHaveLength(1)
        expect(dailyRows('not json')).toEqual([])
        expect(dailyRows(null)).toEqual([])
        expect(buildCsv(rows, dailyCsvColumns(TERMS))).toBe(
            'Date,Visitors,Guest passes,Daily help,Parcels,Total\r\n2026-12-02,3,2,0,0,5\r\n2026-12-03,4,1,5,1,11\r\n',
        )
    })

    it('lists outcomes largest first, without empty ones', () => {
        expect(outcomeRows(METRICS)).toEqual([
            { outcome: 'approved', count: 30 },
            { outcome: 'leave_at_gate', count: 4 },
            { outcome: 'no_response', count: 3 },
            { outcome: 'denied', count: 2 },
            { outcome: 'cancelled', count: 1 },
        ])
    })
})
