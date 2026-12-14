import React, { useState } from 'react'
import { Pressable } from 'react-native'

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
    const [read, setRead] = useState<Record<string, boolean>>({})
    const open = (id: string, isRead?: boolean) => {
        if (isRead || read[id]) return
        setRead(r => ({ ...r, [id]: true }))
        condo.markNoticeRead(id).catch(() => undefined)
    }
    return (
        <Screen testID='resident.notices'>
            {condo.isMock ? <Banner tone='info' text={s('mock.banner')} /> : null}
            {!data ? <Loading /> : data.map(n => (
                <Pressable key={n.id} onPress={() => open(n.id, n.isRead)} accessibilityRole='button' testID={`resident.notice.${n.id}`}>
                    <Card>
                        <Row style={{ justifyContent: 'space-between' }}>
                            <Text variant='bodyStrong' style={{ flex: 1 }}>{n.title}</Text>
                            {n.type === 'emergency' ? <Badge label='Urgent' tone='danger' /> : null}
                            {n.isRead === false && !read[n.id] ? <Badge label='New' tone='info' /> : null}
                        </Row>
                        <Text>{n.body}</Text>
                        <Text variant='small' muted>{formatDateTime(n.sentAt)}</Text>
                    </Card>
                </Pressable>
            ))}
        </Screen>
    )
}
