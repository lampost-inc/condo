import React from 'react'

import { useSession } from '../../core/session'
import { s } from '../../core/strings'
import { useTerms } from '../../core/terms'
import { Avatar, Button, Card, ListRow, Screen, Text } from '../../core/ui'

/** Shown after sign-in when the person belongs to several flats/departments, and from More. */
export function FlatPickerScreen ({ onDone }: { onDone?: () => void }): React.JSX.Element {
    const { me, activeHost, setActiveHost, signOut } = useSession()
    const { tl } = useTerms()
    const hosts = me?.hosts ?? []
    return (
        <Screen testID='resident.picker'>
            <Text variant='title'>{s('picker.title', { hostLocation: tl('hostLocation') })}</Text>
            <Text muted>{s('picker.subtitle')}</Text>
            <Card>
                {hosts.map(h => (
                    <ListRow key={h.id} testID={`resident.picker.${h.hostLocation.id}`}
                        left={<Avatar name={h.hostLocation.name} size={40} />}
                        title={h.hostLocation.name}
                        subtitle={h.site.name}
                        right={activeHost?.id === h.id ? <Text color='#16794C' variant='label'>Current</Text> : undefined}
                        onPress={async () => { await setActiveHost(h.id); onDone?.() }} />
                ))}
                {hosts.length === 0 ? <Text muted>No {tl('hostLocations')} are linked to this account yet. Ask the office to add you.</Text> : null}
            </Card>
            {hosts.length === 0 ? <Button kind='ghost' title={s('more.signOut')} onPress={() => { void signOut() }} testID='resident.picker.signOut' /> : null}
        </Screen>
    )
}
