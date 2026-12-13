import { fireEvent, render, screen } from '@testing-library/react-native'
import React from 'react'
import { Linking } from 'react-native'

import { termsFor } from '../../core/terms'
import { VisitStatusCard } from '../components/VisitStatusCard'

import type { Visit } from '../types'

const base: Visit = {
    id: 'v1',
    gate: { id: 'g1', name: 'Main gate' },
    hostLocation: { id: 'hl1', name: 'A-101' },
    visitorName: 'Ramesh Courier',
    purpose: 'delivery',
    status: 'pending',
    escalationLevel: 1,
    createdAt: '2026-12-14T04:00:00Z',
    updatedAt: '2026-12-14T04:00:00Z',
}

const society = termsFor('society')
const factory = termsFor('factory')

describe('VisitStatusCard', () => {
    it('shows a waiting visitor with the status word E2E looks for', async () => {
        const onCancel = jest.fn()
        await render(<VisitStatusCard visit={base} terms={society} onCancel={onCancel} />)
        expect(screen.getByText('Ramesh Courier')).toBeTruthy()
        expect(screen.getByText('Flat A-101 · Parcel')).toBeTruthy()
        expect(screen.getByTestId('guard.visit.status')).toHaveTextContent(/^Pending/)
        await fireEvent.press(screen.getByTestId('guard.visit.cancel'))
        expect(onCancel).toHaveBeenCalled()
        expect(screen.queryByTestId('guard.visit.call')).toBeNull()
    })

    it('uses factory words', async () => {
        await render(<VisitStatusCard visit={base} terms={factory} />)
        expect(screen.getByText('Department A-101 · Inbound delivery')).toBeTruthy()
        expect(screen.getByTestId('guard.visit.status')).toHaveTextContent('Pending — waiting for the employee')
    })

    it('offers a call once escalated, with the escalation level', async () => {
        const open = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined)
        await render(<VisitStatusCard visit={{ ...base, escalationLevel: 2 }} terms={society} callPhone='+919825000001' />)
        expect(screen.getByTestId('guard.visit.status')).toHaveTextContent('Pending — asking other household members (level 2)')
        await fireEvent.press(screen.getByTestId('guard.visit.call'))
        expect(open).toHaveBeenCalledWith('tel:+919825000001')
    })

    it.each([
        ['approved', /^Approved/],
        ['denied', /^Denied/],
        ['leave_at_gate', /^Leave at gate/],
        ['no_response', /^No response/],
    ] as const)('shows %s', async (status, text) => {
        await render(<VisitStatusCard visit={{ ...base, status, decidedBy: { id: 'h1', name: 'Priya' } }} terms={society} onDismiss={() => undefined} onLogParcel={() => undefined} />)
        expect(screen.getByTestId('guard.visit.status')).toHaveTextContent(text)
        expect(screen.queryByTestId('guard.visit.cancel')).toBeNull()
        expect(screen.getByTestId('guard.visit.dismiss')).toBeTruthy()
    })

    it('sends leave-at-gate visitors to the parcel log', async () => {
        const onLogParcel = jest.fn()
        await render(<VisitStatusCard visit={{ ...base, status: 'leave_at_gate' }} terms={society} onLogParcel={onLogParcel} />)
        await fireEvent.press(screen.getByTestId('guard.visit.logParcel'))
        expect(onLogParcel).toHaveBeenCalled()
    })
})
