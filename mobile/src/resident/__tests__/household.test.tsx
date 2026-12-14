import { NavigationContainer } from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native'
import React from 'react'
import { Alert, Share } from 'react-native'

import { SessionProvider } from '../../core/session'
import { checkInvite, inviteShareText, swapPlan } from '../household'
import { HouseholdScreen } from '../screens/HouseholdScreen'

import type { GateApi } from '../../core/gql/operations'
import type { HouseholdInvite, HouseholdMember, Me } from '../../core/types'
import type { ResidentStack } from '../navigation'

const me: Me = {
    role: 'host', name: 'Asha Mehta', phone: '+919825000001',
    hosts: [{
        id: 'h1', name: 'Asha Mehta', escalationOrder: 1, receivesApprovals: true, isLocationHead: false,
        site: { id: 'site-society', name: 'Green Park', siteType: 'society' },
        hostLocation: { id: 'hl-A-101', name: 'A-101' },
    }],
}

const member = (id: string, name: string, order: number, over: Partial<HouseholdMember> = {}): HouseholdMember => ({
    host: { id, name, phone: `+9198250000${order}0`, escalationOrder: order, receivesApprovals: true, isLocationHead: false },
    isManager: order === 1,
    isMe: false,
    ...over,
})

const invite: HouseholdInvite = {
    id: 'inv1', invitedName: 'Neha', invitedPhone: '+919811111111', relation: 'family', status: 'pending',
    expiresAt: '2026-12-21T10:00:00+05:30', createdAt: '2026-12-14T10:00:00+05:30',
}

const Stack = createNativeStackNavigator<ResidentStack>()

async function renderHousehold (api: Partial<GateApi>) {
    await render(
        <SessionProvider api={api as GateApi} initial={{ token: 'tok', me, activeHostId: 'h1' }}>
            <NavigationContainer>
                <Stack.Navigator>
                    <Stack.Screen name='Household' component={HouseholdScreen} />
                </Stack.Navigator>
            </NavigationContainer>
        </SessionProvider>,
    )
}

describe('household screen', () => {
    afterEach(() => jest.restoreAllMocks())

    it('lets a manager invite, share the invite text, and cancel a pending invite', async () => {
        const share = jest.spyOn(Share, 'share').mockResolvedValue({ action: 'sharedAction', activityType: undefined })
        const api = {
            householdMembers: jest.fn().mockResolvedValue([
                member('h1', 'Asha Mehta', 1, { isMe: true }),
                member('h2', 'Rohan Mehta', 2),
            ]),
            householdInvites: jest.fn().mockResolvedValue([invite]),
            inviteHouseholdMember: jest.fn().mockResolvedValue({ ...invite, id: 'inv2', invitedName: 'Kabir', invitedPhone: '+919822222222' }),
            revokeHouseholdInvite: jest.fn().mockResolvedValue({ ...invite, status: 'revoked' }),
        }
        await renderHousehold(api)

        expect(await screen.findByTestId('resident.household.inviteForm')).toBeTruthy()
        expect(screen.getByTestId('resident.household.manager.h1')).toBeTruthy()
        expect(screen.getByTestId('resident.household.you.h1')).toBeTruthy()
        expect(await screen.findByTestId('resident.household.invite.inv1')).toBeTruthy()

        await fireEvent.changeText(screen.getByTestId('resident.household.name'), 'Kabir')
        await fireEvent.changeText(screen.getByTestId('resident.household.phone'), '98222 22222')
        await fireEvent.press(screen.getByTestId('resident.household.relation.tenant'))
        await fireEvent.press(screen.getByTestId('resident.household.invite'))

        await waitFor(() => expect(api.inviteHouseholdMember).toHaveBeenCalledWith({
            hostLocationId: 'hl-A-101', name: 'Kabir', phone: '+919822222222', relation: 'tenant', receivesApprovals: true,
        }))
        await waitFor(() => expect(share).toHaveBeenCalled())
        expect(share.mock.calls[0][0]).toEqual({ message: 'Asha Mehta added you to A-101 at Green Park on the Society app. Download it and sign in with this phone number.' })
        expect(await screen.findByTestId('resident.household.notice')).toBeTruthy()

        await fireEvent.press(screen.getByTestId('resident.household.revoke.inv1'))
        await waitFor(() => expect(api.revokeHouseholdInvite).toHaveBeenCalledWith('inv1'))
    })

    it('refuses an invite without a usable phone number, without calling the server', async () => {
        const api = {
            householdMembers: jest.fn().mockResolvedValue([member('h1', 'Asha Mehta', 1, { isMe: true })]),
            householdInvites: jest.fn().mockResolvedValue([]),
            inviteHouseholdMember: jest.fn(),
        }
        await renderHousehold(api)
        await fireEvent.changeText(await screen.findByTestId('resident.household.name'), 'Kabir')
        await fireEvent.changeText(screen.getByTestId('resident.household.phone'), '12345')
        await fireEvent.press(screen.getByTestId('resident.household.invite'))
        expect(await screen.findByText('Enter a 10-digit mobile number.')).toBeTruthy()
        expect(api.inviteHouseholdMember).not.toHaveBeenCalled()
    })

    it('reorders and removes members for a manager', async () => {
        jest.spyOn(Alert, 'alert').mockImplementation((_t, _m, buttons) => { buttons?.[1]?.onPress?.() })
        const api = {
            householdMembers: jest.fn().mockResolvedValue([
                member('h1', 'Asha Mehta', 1, { isMe: true }),
                member('h2', 'Rohan Mehta', 2),
            ]),
            householdInvites: jest.fn().mockResolvedValue([]),
            updateHouseholdMember: jest.fn().mockResolvedValue(undefined),
            removeHouseholdMember: jest.fn().mockResolvedValue(undefined),
        }
        await renderHousehold(api)

        await fireEvent.press(await screen.findByTestId('resident.household.up.h2'))
        await waitFor(() => expect(api.updateHouseholdMember).toHaveBeenCalledTimes(2))
        expect(api.updateHouseholdMember).toHaveBeenNthCalledWith(1, 'h2', { escalationOrder: 1 })
        expect(api.updateHouseholdMember).toHaveBeenNthCalledWith(2, 'h1', { escalationOrder: 2 })

        // A manager can't remove themselves from here, only others.
        expect(screen.queryByTestId('resident.household.remove.h1')).toBeNull()
        await fireEvent.press(screen.getByTestId('resident.household.remove.h2'))
        await waitFor(() => expect(api.removeHouseholdMember).toHaveBeenCalledWith('h2'))
    })

    it('is read-only for a member who is not a manager', async () => {
        const api = {
            householdMembers: jest.fn().mockResolvedValue([
                member('h9', 'Kiran Rao', 1),
                member('h1', 'Asha Mehta', 2, { isMe: true }),
            ]),
            householdInvites: jest.fn(),
        }
        await renderHousehold(api)
        expect(await screen.findByTestId('resident.household.readOnly')).toBeTruthy()
        expect(screen.getByTestId('resident.household.you.h1')).toBeTruthy()
        expect(screen.queryByTestId('resident.household.inviteForm')).toBeNull()
        expect(screen.queryByTestId('resident.household.remove.h9')).toBeNull()
        expect(screen.queryByTestId('resident.household.up.h1')).toBeNull()
        expect(screen.queryByTestId('resident.household.approvals.h9')).toBeNull()
        // Pending invites are a manager's list; a member never asks for them.
        expect(api.householdInvites).not.toHaveBeenCalled()
    })
})

describe('household helpers', () => {
    it('normalises Indian numbers and refuses short ones', () => {
        const base = { name: 'Neha', relation: 'family' as const, receivesApprovals: true }
        expect(checkInvite({ ...base, phone: '98111 11111' })).toMatchObject({ ok: true, input: { phone: '+919811111111' } })
        expect(checkInvite({ ...base, phone: '09811111111' })).toMatchObject({ ok: true, input: { phone: '+919811111111' } })
        expect(checkInvite({ ...base, phone: '+91 98111-11111' })).toMatchObject({ ok: true, input: { phone: '+919811111111' } })
        expect(checkInvite({ ...base, phone: '+971 50 123 4567' })).toMatchObject({ ok: true, input: { phone: '+971501234567' } })
        expect(checkInvite({ ...base, phone: '12345' })).toEqual({ ok: false, field: 'phone' })
        expect(checkInvite({ ...base, name: '  ', phone: '9811111111' })).toEqual({ ok: false, field: 'name' })
    })

    it('swaps escalation orders with the neighbour and stops at the ends', () => {
        const list = [member('a', 'A', 1), member('b', 'B', 2), member('c', 'C', 3)]
        expect(swapPlan(list, 'b', 'up')).toEqual([{ hostId: 'b', escalationOrder: 1 }, { hostId: 'a', escalationOrder: 2 }])
        expect(swapPlan(list, 'b', 'down')).toEqual([{ hostId: 'b', escalationOrder: 3 }, { hostId: 'c', escalationOrder: 2 }])
        expect(swapPlan(list, 'a', 'up')).toBeNull()
        expect(swapPlan(list, 'c', 'down')).toBeNull()
    })

    it('fills the factory invite text from its own pack', () => {
        const factory = require('../../../../contracts/terms/factory.json')
        expect(inviteShareText(factory, { inviter: 'S. Patel', hostLocation: 'Quality', site: 'Plant 2' }))
            .toBe('S. Patel added you to Quality at Plant 2 on the visitor app. Download it and sign in with this phone number.')
    })
})
