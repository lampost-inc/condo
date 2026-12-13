import React from 'react'
import { View } from 'react-native'

import { useSession } from '../../core/session'
import { useTerms } from '../../core/terms'
import { OfflineBanner } from '../components/OfflineBanner'
import { Body, Muted, Screen, Tile, s } from '../components/ui'
import { VisitStatusCard } from '../components/VisitStatusCard'
import { useGuard } from '../context'
import { useGateVisits } from '../hooks/visits'
import { gs } from '../strings'

import type { GuardScreenProps } from '../navigation'

export function HomeScreen ({ navigation }: GuardScreenProps<'Home'>): React.JSX.Element {
    const { terms } = useTerms()
    const { gateName, guardName, api } = useGuard()
    const { signOut } = useSession()
    const { active, dismiss, upsert, phoneFor } = useGateVisits()
    const waiting = active.filter(v => v.status === 'pending').length

    return (
        <Screen title={gs('home.title', terms, { gate: gateName })} testID='guard.home'>
            <OfflineBanner onPress={() => navigation.navigate('Queue')} />
            {guardName ? <Muted>{gs('home.onDuty', terms, { name: guardName })}</Muted> : null}
            <View style={s.row}>
                <Tile testID='guard.home.newVisitor' label={gs('home.newVisitor', terms)} badge={waiting || undefined} onPress={() => navigation.navigate('PickLocation', { mode: 'visit' })} />
                <Tile testID='guard.verify.open' label={gs('home.verifyPass', terms)} onPress={() => navigation.navigate('VerifyPass')} />
                <Tile testID='guard.home.regular' label={gs('home.regular', terms)} onPress={() => navigation.navigate('Regular')} />
                <Tile testID='guard.home.parcels' label={gs('home.parcel', terms)} onPress={() => navigation.navigate('Parcels')} />
                <Tile testID='guard.home.inside' label={gs('home.inside', terms)} onPress={() => navigation.navigate('Inside')} />
                <Tile testID='guard.home.endDuty' label={gs('home.endDuty', terms)} onPress={() => { void signOut() }} />
            </View>
            {active.length === 0 ? <Body>{gs('home.none', terms)}</Body> : null}
            {active.map(v => (
                <VisitStatusCard
                    key={v.id}
                    visit={v}
                    terms={terms}
                    callPhone={phoneFor(v)}
                    onCancel={() => { api.cancelVisitRequest(v.id).then(upsert).catch(() => undefined) }}
                    onLogParcel={() => navigation.navigate('Parcels', { hostLocationId: v.hostLocation.id, hostLocationName: v.hostLocation.name ?? '', visitId: v.id, courier: v.note ?? undefined })}
                    onDismiss={() => dismiss(v.id)}
                />
            ))}
        </Screen>
    )
}
