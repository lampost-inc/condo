import React, { useState } from 'react'

import { useTerms } from '../../core/terms'
import { BigButton, Body, Field, Screen } from '../components/ui'
import { gs } from '../strings'

export function SetupScreen ({ initialGateId, onSave }: { initialGateId?: string | null, onSave: (gateId: string, label: string | null) => void }): React.JSX.Element {
    const { terms } = useTerms()
    const [gateId, setGateId] = useState(initialGateId ?? '')
    const [label, setLabel] = useState('')
    return (
        <Screen title={gs('setup.title', terms)} testID='guard.setup'
            footer={<BigButton testID='guard.setup.save' label={gs('setup.save', terms)} disabled={!gateId.trim()} onPress={() => onSave(gateId.trim(), label.trim() || null)} />}>
            <Body>{gs('setup.hint', terms)}</Body>
            <Field testID='guard.setup.gateId' label={gs('setup.gateId', terms)} value={gateId} onChangeText={setGateId} autoCapitalize='none' autoCorrect={false} />
            <Field testID='guard.setup.label' label={gs('setup.label', terms)} value={label} onChangeText={setLabel} />
        </Screen>
    )
}
