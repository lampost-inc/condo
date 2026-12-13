import { fireEvent, render, screen } from '@testing-library/react-native'
import React, { useState } from 'react'
import { Text } from 'react-native'

import { applyKey, Keypad } from '../components/Keypad'
import { rankLocations, towersOf } from '../screens/PickLocationScreen'

function Harness ({ max = 6 }: { max?: number }) {
    const [v, setV] = useState('')
    return (
        <>
            <Text testID='value'>{v}</Text>
            <Keypad onKey={k => setV(x => applyKey(x, k, max))} />
        </>
    )
}

describe('Keypad', () => {
    it('exposes guard.keypad.<digit> keys and builds a number', async () => {
        await render(<Harness />)
        for (const d of ['1', '0', '4']) await fireEvent.press(screen.getByTestId(`guard.keypad.${d}`))
        expect(screen.getByTestId('value')).toHaveTextContent('104')
        await fireEvent.press(screen.getByTestId('guard.keypad.back'))
        expect(screen.getByTestId('value')).toHaveTextContent('10')
        await fireEvent.press(screen.getByTestId('guard.keypad.clear'))
        expect(screen.getByTestId('value')).toHaveTextContent('')
    })

    it('stops at the maximum length', async () => {
        await render(<Harness max={3} />)
        for (const d of ['9', '8', '7', '6']) await fireEvent.press(screen.getByTestId(`guard.keypad.${d}`))
        expect(screen.getByTestId('value')).toHaveTextContent('987')
    })

    it('labels the function keys for screen readers', async () => {
        await render(<Harness />)
        expect(screen.getByLabelText('Delete')).toBeTruthy()
        expect(screen.getByLabelText('Clear')).toBeTruthy()
    })
})

describe('flat search', () => {
    const locs = ['A-101', 'A-102', 'A-1101', 'B-101', 'B 202', 'Quality department'].map((name, i) => ({ id: String(i), name }))

    it('ranks exact, then prefix, then suffix matches, ignoring dashes and spaces', async () => {
        expect(rankLocations(locs, 'a101').map(l => l.name)).toEqual(['A-101'])
        expect(rankLocations(locs, 'A10').map(l => l.name)).toEqual(['A-101', 'A-102'])
        expect(rankLocations(locs, '101').map(l => l.name)).toEqual(['A-101', 'A-1101', 'B-101'])
        expect(rankLocations(locs, 'b202').map(l => l.name)).toEqual(['B 202'])
        expect(rankLocations(locs, 'quality').map(l => l.name)).toEqual(['Quality department'])
    })

    it('finds the tower letters for the quick-pick row', async () => {
        expect(towersOf(locs)).toEqual(['A', 'B'])
    })
})
