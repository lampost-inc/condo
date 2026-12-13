import { NavigationContainer } from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native'
import React from 'react'

import { LiveClient, LiveProvider } from '../../core/live'
import { SessionProvider } from '../../core/session'
import { ApprovalScreen } from '../screens/ApprovalScreen'

import type { GateApi } from '../../core/gql/operations'
import type { Me, Visit } from '../../core/types'
import type { ResidentStack } from '../navigation'

class SilentSocket {
    onopen = null; onmessage = null; onclose = null; onerror = null
    send () {}
    close () {}
}

const me: Me = {
    role: 'host', name: 'Asha Mehta', phone: '+919825000001',
    hosts: [{
        id: 'h1', name: 'Asha Mehta', escalationOrder: 1, receivesApprovals: true, isLocationHead: false,
        site: { id: 'site-society', name: 'Green Park', siteType: 'society' },
        hostLocation: { id: 'hl-A-101', name: 'A-101' },
    }],
}

const visit = (over: Partial<Visit> = {}): Visit => ({
    id: 'v1', visitorName: 'Ravi Kumar', purpose: 'guest', status: 'pending', escalationLevel: 1,
    gate: { id: 'gate-main', name: 'Main gate' }, hostLocation: { id: 'hl-A-101', name: 'A-101' },
    createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), ...over,
})

const Stack = createNativeStackNavigator<ResidentStack>()

async function renderApproval (api: Partial<GateApi>, params: ResidentStack['Approval']) {
    const live = new LiveClient({ url: 'ws://x', getToken: () => 'tok', WebSocketImpl: SilentSocket as unknown as typeof WebSocket })
    await render(
        <SessionProvider api={api as GateApi} initial={{ token: 'tok', me, activeHostId: 'h1' }}>
            <LiveProvider client={live}>
                <NavigationContainer>
                    <Stack.Navigator>
                        <Stack.Screen name='Approval' component={ApprovalScreen} initialParams={params} />
                    </Stack.Navigator>
                </NavigationContainer>
            </LiveProvider>
        </SessionProvider>,
    )
    return live
}

describe('approval sheet', () => {
    it('shows the visitor and approves', async () => {
        const api = {
            visit: jest.fn().mockResolvedValue(visit()),
            decideVisitRequest: jest.fn().mockResolvedValue(visit({ status: 'approved', decidedBy: { id: 'h1', name: 'Asha Mehta' } })),
        }
        await renderApproval(api, { visitId: 'v1' })
        expect(await screen.findByText('Ravi Kumar')).toBeTruthy()
        await fireEvent.press(screen.getByTestId('resident.approval.approve'))
        await waitFor(() => expect(api.decideVisitRequest).toHaveBeenCalledWith('v1', 'approve'))
        expect(await screen.findByTestId('resident.approval.result')).toBeTruthy()
        expect(screen.getByText('Approved')).toBeTruthy()
        expect(screen.queryByTestId('resident.approval.deny')).toBeNull()
    })

    it('follows a decision made by another household member', async () => {
        const api = { visit: jest.fn().mockResolvedValue(visit()), decideVisitRequest: jest.fn() }
        const live = await renderApproval(api, { visitId: 'v1', visit: visit() })
        expect(await screen.findByTestId('resident.approval.leaveAtGate')).toBeTruthy()
        await act(() => {
            live.emit({ type: 'visit.updated', at: 'now', data: visit({ status: 'denied', decidedBy: { id: 'h2', name: 'Rohan Mehta' } }) })
        })
        expect(await screen.findByText('Denied by Rohan Mehta')).toBeTruthy()
        expect(screen.queryByTestId('resident.approval.approve')).toBeNull()
        expect(api.decideVisitRequest).not.toHaveBeenCalled()
    })

    it('applies a decision taken from the notification action button', async () => {
        const api = {
            visit: jest.fn().mockResolvedValue(visit()),
            decideVisitRequest: jest.fn().mockResolvedValue(visit({ status: 'leave_at_gate', purpose: 'delivery' })),
        }
        await renderApproval(api, { visitId: 'v1', decided: 'leave_at_gate' })
        await waitFor(() => expect(api.decideVisitRequest).toHaveBeenCalledWith('v1', 'leave_at_gate'))
        expect(await screen.findByText('Leave at gate')).toBeTruthy()
    })

    it('shows the server error and keeps the buttons when deciding fails', async () => {
        const api = {
            visit: jest.fn().mockResolvedValue(visit()),
            decideVisitRequest: jest.fn().mockRejectedValue(new Error('This visit was already decided')),
        }
        await renderApproval(api, { visitId: 'v1' })
        await fireEvent.press(await screen.findByTestId('resident.approval.deny'))
        expect(await screen.findByText('This visit was already decided')).toBeTruthy()
        expect(screen.getByTestId('resident.approval.approve')).toBeTruthy()
    })
})
