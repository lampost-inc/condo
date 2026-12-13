import { useFocusEffect, useNavigation } from '@react-navigation/native'
import React, { useCallback } from 'react'

import { createCondoService } from '../../core/condo'
import { formatDateTime } from '../../core/format'
import { errorMessage } from '../../core/gql/client'
import { s } from '../../core/strings'
import { useTerms } from '../../core/terms'
import { useAsync } from '../../core/useAsync'
import { Badge, Banner, Button, Card, EmptyState, ErrorNote, ListRow, Loading, Screen } from '../../core/ui'
import { useHostContext } from '../useHostContext'

import type { TicketStatus } from '../../core/condo'
import type { ResidentStack } from '../navigation'
import type { NativeStackNavigationProp } from '@react-navigation/native-stack'

export const TICKET_STATUS: Record<TicketStatus, { label: string, tone: 'info' | 'warning' | 'success' | 'neutral' }> = {
    new: { label: 'New', tone: 'info' },
    in_progress: { label: 'In progress', tone: 'warning' },
    completed: { label: 'Done', tone: 'success' },
    closed: { label: 'Closed', tone: 'neutral' },
}

export function TicketsScreen (): React.JSX.Element {
    const nav = useNavigation<NativeStackNavigationProp<ResidentStack>>()
    const { tl } = useTerms()
    const { host } = useHostContext()
    const condo = createCondoService()
    const { data, error, loading, reload } = useAsync(() => condo.listTickets(host.hostLocation.condoUnitName ?? host.hostLocation.name), [host.id])
    useFocusEffect(useCallback(() => { void reload() }, [reload]))
    return (
        <Screen testID='resident.tickets'>
            {condo.isMock ? <Banner tone='info' text={s('mock.banner')} testID='resident.tickets.mock' /> : null}
            <Button title={s('tickets.new', { ticket: tl('ticket') })} onPress={() => nav.navigate('TicketNew')} testID='resident.tickets.new' />
            {error ? <ErrorNote message={errorMessage(error)} onRetry={() => { void reload() }} /> : null}
            {loading && !data ? <Loading /> : null}
            {data ? (
                <Card>
                    {data.length === 0 ? <EmptyState title={`No ${tl('tickets')} yet.`} /> : data.map(t => (
                        <ListRow key={t.id} title={`#${t.number} ${t.title}`} subtitle={`${t.category} · ${formatDateTime(t.updatedAt)}`}
                            right={<Badge label={TICKET_STATUS[t.status].label} tone={TICKET_STATUS[t.status].tone} />}
                            onPress={() => nav.navigate('TicketDetail', { ticketId: t.id })} testID={`resident.ticket.${t.id}`} />
                    ))}
                </Card>
            ) : null}
        </Screen>
    )
}
