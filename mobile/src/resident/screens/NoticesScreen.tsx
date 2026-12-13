import React from 'react'

import { createCondoService } from '../../core/condo'
import { formatDateTime } from '../../core/format'
import { s } from '../../core/strings'
import { useAsync } from '../../core/useAsync'
import { Badge, Banner, Card, Loading, Row, Screen, Text } from '../../core/ui'
import { useHostContext } from '../useHostContext'

export function NoticesScreen (): React.JSX.Element {
    const { host } = useHostContext()
    const condo = createCondoService()
    const { data } = useAsync(() => condo.listNotices(host.hostLocation.condoPropertyId), [host.id])
    return (
        <Screen testID='resident.notices'>
            {condo.isMock ? <Banner tone='info' text={s('mock.banner')} /> : null}
            {!data ? <Loading /> : data.map(n => (
                <Card key={n.id} testID={`resident.notice.${n.id}`}>
                    <Row style={{ justifyContent: 'space-between' }}>
                        <Text variant='bodyStrong' style={{ flex: 1 }}>{n.title}</Text>
                        {n.type === 'emergency' ? <Badge label='Urgent' tone='danger' /> : null}
                    </Row>
                    <Text>{n.body}</Text>
                    <Text variant='small' muted>{formatDateTime(n.sentAt)}</Text>
                </Card>
            ))}
        </Screen>
    )
}
