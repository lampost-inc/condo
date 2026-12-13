import React, { useCallback, useEffect, useState } from 'react'
import { View } from 'react-native'

import { formatTime } from '../../core/format'
import { useLive } from '../../core/live'
import { useTerms } from '../../core/terms'
import { OfflineBanner } from '../components/OfflineBanner'
import { BigButton, Body, Card, Muted, Screen } from '../components/ui'
import { useGuard } from '../context'
import { gs } from '../strings'

import type { GuardScreenProps } from '../navigation'
import type { EntryLog } from '../types'

const KIND_LABEL = (kind: EntryLog['kind'], terms: ReturnType<typeof useTerms>['terms']) =>
    kind === 'regular_visitor' ? terms.regularVisitor : kind === 'pass' ? terms.pass : kind === 'delivery' ? terms.delivery : terms.visit

export function InsideScreen ({ navigation }: GuardScreenProps<'Inside'>): React.JSX.Element {
    const { terms } = useTerms()
    const { api, gateId, offline } = useGuard()
    const [list, setList] = useState<EntryLog[]>([])
    const [exiting, setExiting] = useState<Set<string>>(new Set())

    const load = useCallback(() => { api.insideNow(gateId).then(setList).catch(() => undefined) }, [api, gateId])
    useEffect(load, [load])
    useLive('entry.created', load)
    useLive('entry.exited', load)

    const exit = async (e: EntryLog) => {
        setExiting(x => new Set(x).add(e.id))
        try {
            await offline.markExit(e.id, e.personName)
            setList(l => l.filter(i => i.id !== e.id))
        } finally {
            setExiting(x => { const n = new Set(x); n.delete(e.id); return n })
        }
    }

    return (
        <Screen title={gs('inside.title', terms)} onBack={() => navigation.goBack()} testID='guard.inside'>
            <OfflineBanner />
            <View testID='guard.inside.list' style={{ gap: 12 }}>
                {list.length === 0 ? <Body>{gs('inside.none', terms)}</Body> : null}
                {list.map(e => (
                    <Card key={e.id} testID={`guard.inside.${e.id}`}>
                        <Body style={{ fontWeight: '800' }}>{e.personName}</Body>
                        <Muted>{[KIND_LABEL(e.kind, terms), e.hostLocation?.name ? `${terms.hostLocation} ${e.hostLocation.name}` : null, gs('inside.since', terms, { time: formatTime(e.inAt) })].filter(Boolean).join(' · ')}</Muted>
                        <BigButton testID={`guard.inside.exit.${e.id}`} tone='secondary' label={gs('inside.exit', terms)} busy={exiting.has(e.id)} onPress={() => { void exit(e) }} />
                    </Card>
                ))}
            </View>
        </Screen>
    )
}
