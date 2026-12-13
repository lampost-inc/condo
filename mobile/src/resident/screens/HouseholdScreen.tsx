import React from 'react'

import { createCondoService } from '../../core/condo'
import { s } from '../../core/strings'
import { useTerms } from '../../core/terms'
import { useAsync } from '../../core/useAsync'
import { Avatar, Badge, Banner, Card, ListRow, Loading, Screen, Section, Text } from '../../core/ui'
import { useHostContext } from '../useHostContext'

export function HouseholdScreen (): React.JSX.Element {
    const { host } = useHostContext()
    const { t, tl } = useTerms()
    const condo = createCondoService()
    const { data } = useAsync(() => condo.listHousehold(host.hostLocation.condoUnitName ?? host.hostLocation.name), [host.id])
    return (
        <Screen testID='resident.household'>
            <Text variant='title'>{t('household')} · {host.hostLocation.name}</Text>
            {condo.isMock ? <Banner tone='info' text={s('mock.banner')} /> : null}
            {!data ? <Loading /> : (
                <Card>
                    {data.map(m => <ListRow key={m.id} left={<Avatar name={m.name} size={40} />} title={m.name} subtitle={m.phone} right={<Badge label={m.role} />} />)}
                </Card>
            )}
            <Section title={s('household.invite')}>
                <Card testID='resident.household.inviteStub'>
                    <Text muted>{s('household.inviteStub', { site: tl('site') })}</Text>
                </Card>
            </Section>
        </Screen>
    )
}
