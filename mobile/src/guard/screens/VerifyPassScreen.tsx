import React, { useState } from 'react'

import { useTerms } from '../../core/terms'
import { OfflineBanner } from '../components/OfflineBanner'
import { QrScanner } from '../components/QrScanner'
import { Big, BigButton, Body, Card, Muted, Screen } from '../components/ui'
import { useGuard } from '../context'
import { gs, rejectText } from '../strings'

import { CodeEntry } from './CodeScreen'

import type { PassCheck } from '../offline/controller'
import type { CodeInput } from '../offline/verifier'
import type { GuardScreenProps } from '../navigation'

export function VerifyPassScreen ({ navigation }: GuardScreenProps<'VerifyPass'>): React.JSX.Element {
    const { terms } = useTerms()
    const { offline } = useGuard()
    const [code, setCode] = useState('')
    const [busy, setBusy] = useState(false)
    const [result, setResult] = useState<PassCheck | null>(null)
    const [error, setError] = useState<string | null>(null)
    const [scanning, setScanning] = useState(false)

    const check = async (input: CodeInput = { code }) => {
        setBusy(true)
        setError(null)
        try {
            setResult(await offline.verifyPass(input))
        } catch (e) {
            setError(gs('common.error', terms, { message: e instanceof Error ? e.message : String(e) }))
        } finally {
            setBusy(false)
        }
    }

    const reset = () => { setResult(null); setCode('') }

    if (scanning) {
        return <QrScanner closeLabel={gs('common.back', terms)} onClose={() => setScanning(false)} onScan={(qrToken) => { setScanning(false); void check({ qrToken }) }} />
    }

    if (result) {
        return (
            <Screen title={gs('pass.title', terms)} onBack={() => navigation.goBack()} testID='guard.pass.result'
                footer={<BigButton testID='guard.pass.next' tone='secondary' label={gs('status.dismiss', terms)} onPress={reset} />}>
                <OfflineBanner />
                <Card tone={result.ok ? 'success' : 'danger'} testID={result.ok ? 'guard.pass.ok' : 'guard.pass.rejected'}>
                    <Big testID='guard.verify.result'>{result.ok ? gs('pass.ok', terms, { visitor: result.visitorName ?? '' }) : rejectText(result.reason, terms)}</Big>
                    {result.hostLocationName ? <Body>{gs('pass.for', terms, { location: result.hostLocationName })}</Body> : null}
                    {result.offline && result.ok ? <Muted>{gs('offline.queued', terms)}</Muted> : null}
                </Card>
            </Screen>
        )
    }

    return (
        <Screen title={gs('pass.title', terms)} onBack={() => navigation.goBack()} testID='guard.pass'
            footer={<BigButton testID='guard.verify.submit' label={gs('pass.check', terms)} disabled={code.length !== 6} busy={busy} onPress={() => { void check() }} />}>
            <OfflineBanner />
            <Body>{gs('pass.enter', terms)}</Body>
            {error ? <Card tone='danger'><Body>{error}</Body></Card> : null}
            <CodeEntry value={code} onChange={setCode} testIDPrefix='guard.verify' disabled={busy} />
            <BigButton testID='guard.verify.scan' tone='secondary' label={gs('pass.scan', terms)} onPress={() => setScanning(true)} />
        </Screen>
    )
}
