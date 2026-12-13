import { useRoute } from '@react-navigation/native'
import React, { useState } from 'react'
import { Image, ScrollView } from 'react-native'

import { createCondoService } from '../../core/condo'
import { formatDateTime } from '../../core/format'
import { useAsync } from '../../core/useAsync'
import { Badge, Button, Card, Loading, Row, Screen, Text, TextField } from '../../core/ui'
import { TICKET_STATUS } from './TicketsScreen'

import type { ResidentStack } from '../navigation'
import type { RouteProp } from '@react-navigation/native'

export function TicketDetailScreen (): React.JSX.Element {
    const { ticketId } = useRoute<RouteProp<ResidentStack, 'TicketDetail'>>().params
    const condo = createCondoService()
    const { data, reload } = useAsync(() => condo.getTicket(ticketId), [ticketId])
    const [reply, setReply] = useState('')
    const [busy, setBusy] = useState(false)
    if (!data) return <Loading />
    const send = async () => {
        if (!reply.trim()) return
        setBusy(true)
        try { await condo.addTicketComment(ticketId, reply.trim()); setReply(''); await reload() } finally { setBusy(false) }
    }
    return (
        <Screen testID='resident.ticketDetail'>
            <Row style={{ justifyContent: 'space-between' }}>
                <Text variant='heading' style={{ flex: 1 }}>#{data.number} {data.title}</Text>
                <Badge label={TICKET_STATUS[data.status].label} tone={TICKET_STATUS[data.status].tone} />
            </Row>
            <Text muted>{data.category} · opened {formatDateTime(data.createdAt)}</Text>
            <Card><Text>{data.details}</Text></Card>
            {data.photoUrls.length ? (
                <ScrollView horizontal testID='resident.ticketDetail.photos'>
                    {data.photoUrls.map(u => <Image key={u} source={{ uri: u }} style={{ width: 120, height: 120, borderRadius: 8, marginRight: 8 }} />)}
                </ScrollView>
            ) : null}
            {data.comments.map(c => (
                <Card key={c.id} style={c.fromStaff ? undefined : { backgroundColor: '#E3F1EA' }}>
                    <Text variant='label' muted>{c.author} · {formatDateTime(c.createdAt)}</Text>
                    <Text>{c.text}</Text>
                </Card>
            ))}
            <TextField label='Reply' value={reply} onChangeText={setReply} testID='resident.ticketDetail.reply' />
            <Button title='Send' onPress={send} loading={busy} disabled={!reply.trim()} testID='resident.ticketDetail.send' />
        </Screen>
    )
}
