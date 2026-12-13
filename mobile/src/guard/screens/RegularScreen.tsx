import React, { useState } from 'react'
import { Image, View } from 'react-native'

import { useTerms } from '../../core/terms'
import { OfflineBanner } from '../components/OfflineBanner'
import { QrScanner } from '../components/QrScanner'
import { Big, BigButton, Body, Card, Chip, Muted, Screen, s } from '../components/ui'
import { useGuard } from '../context'
import { gs, rejectText } from '../strings'

import { CodeEntry } from './CodeScreen'

import type { RegularCheck } from '../offline/controller'
import type { CodeInput } from '../offline/verifier'
import type { GuardScreenProps } from '../navigation'

export function RegularScreen ({ navigation }: GuardScreenProps<'Regular'>): React.JSX.Element {
    const { terms } = useTerms()
    const { offline } = useGuard()
    const [direction, setDirection] = useState<'in' | 'out'>('in')
    const [code, setCode] = useState('')
    const [busy, setBusy] = useState(false)
    const [result, setResult] = useState<RegularCheck | null>(null)
    const [error, setError] = useState<string | null>(null)
    const [scanning, setScanning] = useState(false)

    const submit = async (input: CodeInput = { code }) => {
        setBusy(true)
        setError(null)
        try {
            setResult(await offline.regularVisitor(input, direction))
        } catch (e) {
            setError(gs('common.error', terms, { message: e instanceof Error ? e.message : String(e) }))
        } finally {
            setBusy(false)
        }
    }

    if (scanning) {
        return <QrScanner closeLabel={gs('common.back', terms)} onClose={() => setScanning(false)} onScan={(qrToken) => { setScanning(false); void submit({ qrToken }) }} />
    }

    if (result) {
        return (
            <Screen title={gs('regular.title', terms)} onBack={() => navigation.goBack()} testID='guard.regular.result'
                footer={<BigButton testID='guard.regular.next' tone='secondary' label={gs('status.dismiss', terms)} onPress={() => { setResult(null); setCode('') }} />}>
                <OfflineBanner />
                <Card tone={result.ok ? 'success' : 'danger'} testID={result.ok ? 'guard.regular.ok' : 'guard.regular.rejected'}>
                    <View style={[s.row, { alignItems: 'center' }]}>
                        {result.photoUrl ? <Image source={{ uri: result.photoUrl }} style={{ width: 96, height: 96, borderRadius: 12 }} /> : null}
                        <Big style={{ flex: 1 }}>{result.ok
                            ? gs(direction === 'in' ? 'regular.okIn' : 'regular.okOut', terms, { name: result.name ?? '' })
                            : rejectText(result.reason, terms)}</Big>
                    </View>
                    {result.hostLocationNames.length ? <Body>{gs('regular.for', terms, { locations: result.hostLocationNames.join(', ') })}</Body> : null}
                    {result.offline && result.ok ? <Muted>{gs('offline.queued', terms)}</Muted> : null}
                </Card>
            </Screen>
        )
    }

    return (
        <Screen title={gs('regular.title', terms)} onBack={() => navigation.goBack()} testID='guard.regular'
            footer={<BigButton testID='guard.regular.submit' label={gs(direction === 'in' ? 'regular.in' : 'regular.out', terms)} disabled={code.length !== 6} busy={busy} onPress={() => { void submit() }} />}>
            <OfflineBanner />
            <View style={s.row} accessibilityRole='radiogroup'>
                <Chip testID='guard.regular.dir.in' label={gs('regular.in', terms)} selected={direction === 'in'} onPress={() => setDirection('in')} />
                <Chip testID='guard.regular.dir.out' label={gs('regular.out', terms)} selected={direction === 'out'} onPress={() => setDirection('out')} />
            </View>
            <Body>{gs('regular.enter', terms)}</Body>
            {error ? <Card tone='danger'><Body>{error}</Body></Card> : null}
            <CodeEntry value={code} onChange={setCode} testIDPrefix='guard.regular' disabled={busy} />
            <BigButton testID='guard.regular.scan' tone='secondary' label={gs('pass.scan', terms)} onPress={() => setScanning(true)} />
        </Screen>
    )
}
