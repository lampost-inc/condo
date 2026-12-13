/**
 * @jest-environment node
 */
const { escalationLevels, planEscalation, runEscalation } = require('./escalation')

const society = { id: 'site-1', siteType: 'society', maxEscalationLevel: 3, approvalTimeoutSec: 45 }
const factory = { id: 'site-2', siteType: 'factory', maxEscalationLevel: 3, approvalTimeoutSec: 60 }

const host = (id, escalationOrder, extra = {}) => ({ id, user: `user-${id}`, escalationOrder, receivesApprovals: true, isLocationHead: false, ...extra })

describe('escalationLevels', () => {
    it('groups society hosts by escalation order, capped at the site maximum', () => {
        const hosts = [host('a', 1), host('b', 2), host('c', 2), host('d', 3), host('e', 4), host('x', 1, { receivesApprovals: false })]
        expect(escalationLevels(society, hosts).map(level => level.map(h => h.id))).toEqual([['a'], ['b', 'c'], ['d']])
    })

    it('puts the factory department head last, even when the levels are capped', () => {
        const hosts = [host('emp', 1), host('deputy', 2), host('backup', 3), host('head', 1, { isLocationHead: true })]
        expect(escalationLevels(factory, hosts).map(level => level.map(h => h.id))).toEqual([['emp'], ['deputy'], ['head']])
    })

    it('uses the head alone when the department has no other hosts', () => {
        expect(escalationLevels(factory, [host('head', 1, { isLocationHead: true })]).map(l => l.map(h => h.id))).toEqual([['head']])
    })
})

describe('planEscalation', () => {
    const now = new Date('2026-12-14T10:00:00Z')
    const pending = { id: 'v1', status: 'pending', escalationLevel: 1, nextEscalationAt: '2026-12-14T10:00:00Z' }
    const hosts = [host('a', 1), host('b', 2)]

    it('does nothing once a host has decided', () => {
        expect(planEscalation({ visit: { ...pending, status: 'approved' }, site: society, hosts, now })).toEqual({ action: 'none', reason: 'decided' })
    })

    it('waits when the timer fired before the level is due', () => {
        const visit = { ...pending, nextEscalationAt: '2026-12-14T10:00:30Z' }
        expect(planEscalation({ visit, site: society, hosts, now })).toEqual({ action: 'wait', delayMs: 30000 })
    })

    it('moves to the next level with a fresh timeout', () => {
        const plan = planEscalation({ visit: pending, site: society, hosts, now })
        expect(plan).toEqual({ action: 'escalate', level: 2, hosts: [hosts[1]], nextEscalationAt: new Date('2026-12-14T10:00:45Z') })
    })

    it('gives up after the last level', () => {
        expect(planEscalation({ visit: { ...pending, escalationLevel: 2 }, site: society, hosts, now })).toEqual({ action: 'no_response' })
    })
})

describe('runEscalation', () => {
    // An in-memory store standing in for the database
    function setup ({ site = society, hosts, visit }) {
        let clock = new Date('2026-12-14T10:00:00Z')
        const state = { visit: { id: 'v1', status: 'pending', escalationLevel: 1, nextEscalationAt: clock.toISOString(), visitorName: 'Ravi Kumar', purpose: 'delivery', gate: 'g1', createdAt: 'c', updatedAt: 'u', ...visit } }
        const deps = {
            repo: {
                getVisitContext: jest.fn(async () => ({ visit: { ...state.visit }, site, hosts, gate: { id: 'g1', name: 'Main gate' }, hostLocation: { id: 'loc-1', name: 'A-101' } })),
                updateVisit: jest.fn(async (id, patch) => {
                    if (state.visit.status !== 'pending') return null
                    state.visit = { ...state.visit, ...patch }
                    return { ...state.visit }
                }),
            },
            publishSiteEvent: jest.fn(async () => {}),
            sendPush: jest.fn(async () => ({ sent: 1, skipped: 0 })),
            scheduleEscalation: jest.fn(async () => {}),
            now: () => clock,
        }
        const advance = (ms) => { clock = new Date(clock.getTime() + ms) }
        return { state, deps, advance }
    }

    it('walks a society visit through every level to no_response', async () => {
        const hosts = [host('a', 1), host('b', 2), host('c', 3)]
        const { state, deps, advance } = setup({ hosts })

        // level 1 timed out: ask level 2
        await runEscalation('v1', deps)
        expect(state.visit).toMatchObject({ escalationLevel: 2, nextEscalationAt: '2026-12-14T10:00:45.000Z' })
        expect(deps.sendPush).toHaveBeenLastCalledWith({
            userIds: ['user-b'], kind: 'visit_approval', title: 'Visitor still waiting at the gate',
            body: 'Ravi Kumar for A-101 (delivery). Approve, deny or leave at gate.', data: { visitId: 'v1', level: 2 },
        })
        expect(deps.publishSiteEvent).toHaveBeenLastCalledWith('site-1', {
            type: 'visit.escalated',
            data: { visit: expect.objectContaining({ id: 'v1', escalationLevel: 2, hostLocation: { id: 'loc-1', name: 'A-101' }, gate: { id: 'g1', name: 'Main gate' } }), level: 2, hostIds: ['b'] },
            hostLocationIds: ['loc-1'],
        })
        expect(deps.scheduleEscalation).toHaveBeenLastCalledWith('v1', 45000)

        // a timer that fires early just waits
        advance(10000)
        await runEscalation('v1', deps)
        expect(deps.scheduleEscalation).toHaveBeenLastCalledWith('v1', 35000)
        expect(state.visit.escalationLevel).toBe(2)

        advance(35000)
        await runEscalation('v1', deps)
        expect(state.visit.escalationLevel).toBe(3)

        advance(45000)
        await runEscalation('v1', deps)
        expect(state.visit).toMatchObject({ status: 'no_response', nextEscalationAt: null })
        expect(deps.publishSiteEvent).toHaveBeenLastCalledWith('site-1', expect.objectContaining({ type: 'visit.updated', hostLocationIds: ['loc-1'] }))
        expect(deps.sendPush).toHaveBeenCalledTimes(2)
        expect(deps.scheduleEscalation).toHaveBeenCalledTimes(3)
    })

    it('asks the department head last at a factory', async () => {
        const hosts = [host('emp', 1), host('head', 1, { isLocationHead: true })]
        const { state, deps } = setup({ site: factory, hosts })
        await runEscalation('v1', deps)
        expect(deps.sendPush).toHaveBeenLastCalledWith(expect.objectContaining({ userIds: ['user-head'] }))
        expect(deps.scheduleEscalation).toHaveBeenLastCalledWith('v1', 60000)
        expect(state.visit.escalationLevel).toBe(2)
    })

    it('stops quietly when the visit was decided meanwhile', async () => {
        const { deps } = setup({ hosts: [host('a', 1), host('b', 2)], visit: { status: 'approved' } })
        expect(await runEscalation('v1', deps)).toEqual({ action: 'none', reason: 'decided' })
        expect(deps.repo.updateVisit).not.toHaveBeenCalled()
        expect(deps.sendPush).not.toHaveBeenCalled()
        expect(deps.publishSiteEvent).not.toHaveBeenCalled()
    })

    it('does not notify when the decision lands between read and write', async () => {
        const { state, deps } = setup({ hosts: [host('a', 1), host('b', 2)] })
        deps.repo.getVisitContext.mockImplementationOnce(async () => {
            const snapshot = { ...state.visit }
            state.visit.status = 'denied'
            return { visit: snapshot, site: society, hosts: [host('a', 1), host('b', 2)], gate: { id: 'g1', name: 'Main gate' }, hostLocation: { id: 'loc-1', name: 'A-101' } }
        })
        expect(await runEscalation('v1', deps)).toEqual({ action: 'none', reason: 'decided' })
        expect(deps.sendPush).not.toHaveBeenCalled()
    })

    it('handles a missing visit', async () => {
        const { deps } = setup({ hosts: [] })
        deps.repo.getVisitContext.mockResolvedValueOnce(null)
        expect(await runEscalation('nope', deps)).toEqual({ action: 'none', reason: 'not_found' })
    })
})
