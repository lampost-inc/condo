// "Add my flat" (see src/core/addFlat.ts for the Condo + Gate steps).
// Shown right after sign-in when the person has no flat, from the flat picker, and from
// More → Switch flat. `onDone` runs once the Gate service lists the new flat.

import React, { useEffect, useEffectEvent, useState } from 'react'

import { addFlat, addFlatErrorMessage, canAddFlat, suggestAddresses } from '../../core/addFlat'
import { useApi, useSession } from '../../core/session'
import { s } from '../../core/strings'
import { useTerms } from '../../core/terms'
import { Banner, Button, Card, ListRow, Loading, Screen, Text, TextField } from '../../core/ui'

import type { AddFlatOutcome, AddressSuggestion } from '../../core/addFlat'

type Phase = 'search' | 'unit' | 'result'

export function AddFlatScreen ({ onDone, onCancel }: { onDone?: () => void, onCancel?: () => void }): React.JSX.Element {
    const api = useApi()
    const { signIn, signOut, me } = useSession()
    const { tl } = useTerms()
    const words = { site: tl('site'), hostLocation: tl('hostLocation') }

    const [available, setAvailable] = useState<boolean | null>(null)
    const [query, setQuery] = useState('')
    const [suggestions, setSuggestions] = useState<AddressSuggestion[]>([])
    const [address, setAddress] = useState<string | null>(null)
    const [unit, setUnit] = useState('')
    const [phase, setPhase] = useState<Phase>('search')
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [outcome, setOutcome] = useState<AddFlatOutcome | null>(null)

    useEffect(() => {
        let alive = true
        void canAddFlat().then(ok => { if (alive) setAvailable(ok) }, () => { if (alive) setAvailable(false) })
        return () => { alive = false }
    }, [])

    // Debounced address search; results from an older query are ignored.
    const showSuggestions = useEffectEvent((forQuery: string, list: AddressSuggestion[]) => {
        if (forQuery === query) setSuggestions(list)
    })
    useEffect(() => {
        if (phase !== 'search' || !available) return
        const q = query
        const timer = setTimeout(() => {
            suggestAddresses(q).then(list => showSuggestions(q, list), () => showSuggestions(q, []))
        }, 350)
        return () => clearTimeout(timer)
    }, [query, phase, available])

    const choose = (a: string) => {
        setAddress(a)
        setError(null)
        setPhase('unit')
    }

    const submit = async () => {
        if (!address) { setError(s('addFlat.needAddress')); return }
        if (!unit.trim()) { setError(s('addFlat.needUnit', words)); return }
        setBusy(true)
        setError(null)
        try {
            const r = await addFlat(api, { address, unitName: unit })
            // The Gate service now lists the flat: refresh the session (it picks the flat when it is the only one).
            // Otherwise nothing changed on the Gate side, so the current session stays as it is.
            if (r.kind === 'added') await signIn(r.auth)
            setOutcome(r)
            setPhase('result')
            if (r.kind === 'added') onDone?.()
        } catch (err) {
            setError(addFlatErrorMessage(err))
        } finally {
            setBusy(false)
        }
    }

    const restart = () => {
        setOutcome(null); setAddress(null); setUnit(''); setQuery(''); setSuggestions([]); setPhase('search'); setError(null)
    }

    const hasNoFlat = (me?.hosts.length ?? 0) === 0
    const footer = (
        <>
            {onCancel ? <Button kind='ghost' title='Cancel' onPress={onCancel} testID='resident.addFlat.cancel' /> : null}
            {hasNoFlat && !onCancel ? <Button kind='ghost' title={s('more.signOut')} onPress={() => { void signOut() }} testID='resident.addFlat.signOut' /> : null}
        </>
    )

    if (available === null) return <Screen testID='resident.addFlat'><Loading /></Screen>

    if (!available) {
        return (
            <Screen testID='resident.addFlat'>
                <Text variant='title'>{s('addFlat.title', words)}</Text>
                <Banner tone='info' text={s('addFlat.unavailable', words)} testID='resident.addFlat.unavailable' />
                {footer}
            </Screen>
        )
    }

    if (phase === 'result' && outcome && outcome.kind !== 'added') {
        const key = outcome.kind === 'society_not_on_platform' ? 'addFlat.notOnPlatform' : 'addFlat.notInCondo'
        return (
            <Screen testID='resident.addFlat'>
                <Text variant='title'>{s('addFlat.title', words)}</Text>
                <Card testID={outcome.kind === 'society_not_on_platform' ? 'resident.addFlat.notOnPlatform' : 'resident.addFlat.notInCondo'}>
                    <Text>{s(key, { ...words, address: outcome.address })}</Text>
                </Card>
                <Button title={s('addFlat.tryAnother')} kind='secondary' onPress={restart} testID='resident.addFlat.tryAnother' />
                {footer}
            </Screen>
        )
    }

    if (phase === 'result' && outcome?.kind === 'added') {
        return (
            <Screen testID='resident.addFlat'>
                <Banner tone='success' text={s('addFlat.added', { hostLocation: words.hostLocation, unit: unit.trim() })} testID='resident.addFlat.added' />
            </Screen>
        )
    }

    return (
        <Screen testID='resident.addFlat'>
            <Text variant='title'>{s('addFlat.title', words)}</Text>
            <Text muted>{s('addFlat.intro', words)}</Text>
            {error ? <Banner tone='danger' text={error} testID='resident.addFlat.error' /> : null}

            {phase === 'search' ? (
                <Card>
                    <TextField label={s('addFlat.search', words)} placeholder={s('addFlat.searchHint')} value={query}
                        onChangeText={setQuery} autoCorrect={false} testID='resident.addFlat.search' />
                    {suggestions.map((sg, i) => (
                        <ListRow key={sg.address} title={sg.address} subtitle={sg.known ? s('addFlat.known') : undefined}
                            onPress={() => choose(sg.address)} testID={`resident.addFlat.suggestion.${i}`} />
                    ))}
                    {query.trim().length >= 3 ? (
                        <Button kind='ghost' title={s('addFlat.typedAddress')} onPress={() => choose(query.trim())}
                            testID='resident.addFlat.useTyped' />
                    ) : null}
                </Card>
            ) : (
                <Card>
                    <ListRow title={address ?? ''} testID='resident.addFlat.address'
                        right={<Button kind='ghost' title={s('addFlat.change')} onPress={() => setPhase('search')} testID='resident.addFlat.change' />} />
                    <TextField label={s('addFlat.unit', words)} placeholder={s('addFlat.unitHint')} value={unit}
                        onChangeText={setUnit} autoCapitalize='characters' autoCorrect={false} testID='resident.addFlat.unit' />
                    <Button title={s('addFlat.submit', words)} onPress={() => { void submit() }} loading={busy} testID='resident.addFlat.submit' />
                </Card>
            )}
            {footer}
        </Screen>
    )
}
