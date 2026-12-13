import React, { useState } from 'react'

import { formatDateTime } from '../../core/format'
import { useTerms } from '../../core/terms'
import { OfflineBanner } from '../components/OfflineBanner'
import { BigButton, Body, Card, Muted, Screen } from '../components/ui'
import { useGuard } from '../context'
import { gs } from '../strings'

import type { GuardScreenProps } from '../navigation'

export function QueueScreen ({ navigation }: GuardScreenProps<'Queue'>): React.JSX.Element {
    const { terms } = useTerms()
    const { offline, state } = useGuard()
    const [busy, setBusy] = useState(false)
    const pending = state.queue.filter(q => q.status === 'pending')
    const failed = state.queue.filter(q => q.status === 'failed')
    return (
        <Screen title={gs('queue.title', terms)} onBack={() => navigation.goBack()} testID='guard.queue'
            footer={pending.length ? <BigButton testID='guard.queue.send' label={gs('queue.sendNow', terms)} busy={busy} onPress={async () => { setBusy(true); try { await offline.sync(true) } finally { setBusy(false) } }} /> : undefined}>
            <OfflineBanner />
            {!state.durableStorage ? <Muted>{gs('offline.memoryOnly', terms)}</Muted> : null}
            {failed.length ? <Body style={{ fontWeight: '800' }}>{gs('queue.failed', terms)}</Body> : null}
            {failed.map(q => (
                <Card key={q.clientRequestId} tone='danger'>
                    <Body>{q.label}</Body>
                    <Muted>{q.lastError ?? ''}</Muted>
                    <BigButton tone='secondary' label={gs('queue.dismiss', terms)} onPress={() => { void offline.queue.dismiss(q.clientRequestId) }} />
                </Card>
            ))}
            {pending.length ? <Body style={{ fontWeight: '800' }}>{gs('queue.pending', terms)}</Body> : null}
            {pending.map(q => (
                <Card key={q.clientRequestId}>
                    <Body>{q.label}</Body>
                    <Muted>{[formatDateTime(q.createdAt), q.lastError].filter(Boolean).join(' · ')}</Muted>
                </Card>
            ))}
        </Screen>
    )
}
