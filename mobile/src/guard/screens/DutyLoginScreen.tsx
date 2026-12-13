import React, { useState } from 'react'
import { TextInput } from 'react-native'

import { errorMessage } from '../../core/gql/client'
import { useSession } from '../../core/session'
import { useTerms } from '../../core/terms'
import { applyKey, Keypad } from '../components/Keypad'
import { BigButton, Body, Card, Field, Muted, Screen } from '../components/ui'
import { colors, radius } from '../../core/theme'
import { gs } from '../strings'

export function DutyLoginScreen ({ gateId, deviceId, onChangeGate }: { gateId: string, deviceId: string, onChangeGate: () => void }): React.JSX.Element {
    const { terms } = useTerms()
    const { api, signIn } = useSession()
    const [name, setName] = useState('')
    const [pin, setPin] = useState('')
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const start = async () => {
        setBusy(true)
        setError(null)
        try {
            const auth = await api.guardDutyLogin({ gateId, deviceId, pin, guardName: name.trim() })
            await signIn(auth)
        } catch (e) {
            setError(errorMessage(e))
        } finally {
            setBusy(false)
        }
    }

    return (
        <Screen title={gs('login.title', terms)} testID='guard.login'
            footer={<>
                <BigButton testID='guard.login.submit' label={gs('login.start', terms)} disabled={!name.trim() || pin.length < 4} busy={busy} onPress={start} />
                <BigButton testID='guard.login.changeGate' tone='secondary' label={gs('login.changeGate', terms)} onPress={onChangeGate} />
            </>}>
            <Muted>{gs('login.gate', terms, { gate: gateId })}</Muted>
            {error ? <Card tone='danger' testID='guard.login.error'><Body>{error}</Body></Card> : null}
            <Field testID='guard.login.name' label={gs('login.name', terms)} value={name} onChangeText={setName} autoCapitalize='words' />
            <Body style={{ fontWeight: '800' }}>{gs('login.pin', terms)}</Body>
            <TextInput testID='guard.login.pin' value={pin} onChangeText={t => setPin(t.replace(/\D/g, '').slice(0, 6))} keyboardType='number-pad' secureTextEntry maxLength={6}
                accessibilityLabel={gs('login.pin', terms)}
                style={{ alignSelf: 'center', minWidth: 220, height: 72, borderWidth: 2, borderColor: colors.brand, borderRadius: radius.md, backgroundColor: colors.surface, textAlign: 'center', fontSize: 40, letterSpacing: 14, color: colors.ink }} />
            <Keypad testIDPrefix='guard.login.key' onKey={k => setPin(p => applyKey(p, k, 6))} />
        </Screen>
    )
}
