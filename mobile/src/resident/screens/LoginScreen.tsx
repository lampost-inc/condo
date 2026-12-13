// Sign-in: phone -> SMS code -> Condo token -> authenticateWithCondoToken (Gate session).
// The Condo half comes from createCondoAuth(): real Condo sign-in through
// packages/condo-client when EXPO_PUBLIC_CONDO_URL is set, otherwise the mock (code
// 000000) that matches the mock server. Demo shortcuts show only with
// EXPO_PUBLIC_DEMO_LOGIN=true.

import React, { useMemo, useState } from 'react'
import { KeyboardAvoidingView, Platform } from 'react-native'

import { createCondoAuth } from '../../core/condo'
import { DEMO_LOGIN } from '../../core/config'
import { errorMessage } from '../../core/gql/client'
import { useSession } from '../../core/session'
import { s } from '../../core/strings'
import { useTerms } from '../../core/terms'
import { Banner, Button, Card, Screen, Text, TextField } from '../../core/ui'

const DEMO_ACCOUNTS = [
    { token: 'demo-resident-1', label: 'Asha: two flats (A-101, B-102)' },
    { token: 'demo-resident-2', label: 'Rohan: A-101' },
    { token: 'demo-resident-3', label: 'Resident of A-102' },
]

export function LoginScreen (): React.JSX.Element {
    const { api, signIn } = useSession()
    const { tl } = useTerms()
    const condoAuth = useMemo(() => createCondoAuth(), [])
    const [phone, setPhone] = useState('')
    const [code, setCode] = useState('')
    const [actionToken, setActionToken] = useState<string | null>(null)
    const [busy, setBusy] = useState<string | null>(null)
    const [error, setError] = useState<string | null>(null)

    const exchange = async (condoToken: string) => {
        const auth = await api.authenticateWithCondoToken(condoToken)
        await signIn(auth)
    }

    const submit = async () => {
        setBusy('submit'); setError(null)
        try {
            if (!actionToken) {
                const r = await condoAuth.startPhoneVerification(phone.trim())
                setActionToken(r.actionToken)
            } else {
                const r = await condoAuth.confirmCode(actionToken, code.trim())
                await exchange(r.condoToken)
            }
        } catch (err) {
            setError(errorMessage(err))
        } finally {
            setBusy(null)
        }
    }

    const demo = async (token: string) => {
        setBusy(token); setError(null)
        try { await exchange(token) } catch (err) { setError(errorMessage(err)) } finally { setBusy(null) }
    }

    const canSubmit = actionToken ? code.trim().length >= 4 : phone.replace(/\D/g, '').length >= 10

    return (
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
            <Screen testID='resident.login'>
                <Text variant='title'>{s('login.title')}</Text>
                <Text muted>{s('login.subtitle', { site: tl('site') })}</Text>
                {error ? <Banner tone='danger' text={error} testID='resident.login.error' /> : null}
                <Card>
                    <TextField label={s('login.phone')} value={phone} onChangeText={t => { setPhone(t); setActionToken(null) }}
                        keyboardType='phone-pad' autoComplete='tel' placeholder='+91 98250 00001' testID='auth.phone' />
                    {actionToken ? (
                        <TextField label={s('login.code')} value={code} onChangeText={setCode} keyboardType='number-pad'
                            autoComplete='sms-otp' textContentType='oneTimeCode' maxLength={6} autoFocus testID='auth.otp' />
                    ) : null}
                    <Button title={actionToken ? s('login.verify') : s('login.sendCode')} onPress={submit}
                        loading={busy === 'submit'} disabled={!canSubmit || !!busy} testID='auth.submit' />
                </Card>
                {DEMO_LOGIN ? (
                    <Card>
                        <Text variant='heading'>{s('login.demoTitle')}</Text>
                        <Text variant='small' muted>{s('login.demoHint')} Demo SMS code: 000000.</Text>
                        {DEMO_ACCOUNTS.map(a => (
                            <Button key={a.token} kind='secondary' title={a.label} loading={busy === a.token}
                                disabled={!!busy} onPress={() => demo(a.token)} testID={`resident.login.demo.${a.token}`} />
                        ))}
                    </Card>
                ) : null}
            </Screen>
        </KeyboardAvoidingView>
    )
}
