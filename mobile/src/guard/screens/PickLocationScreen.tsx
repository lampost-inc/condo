// Flat / department keypad: tower letters + numbers, fuzzy search, then the people
// who live or work there so the guard can read the name back to the visitor.

import React, { useEffect, useMemo, useState } from 'react'
import { Pressable, Text, View } from 'react-native'

import { colors, space } from '../../core/theme'
import { useTerms } from '../../core/terms'
import { applyKey, Keypad } from '../components/Keypad'
import { OfflineBanner } from '../components/OfflineBanner'
import { BigButton, Body, Card, Chip, Field, Muted, Screen, s } from '../components/ui'
import { useGuard } from '../context'
import { gs } from '../strings'

import type { GuardScreenProps } from '../navigation'
import type { Host, HostLocation } from '../types'

/** Lower-case, no spaces or dashes: "A-101" and "a 101" both become "a101". */
export function normaliseLocation (text: string): string {
    return text.toLowerCase().replace(/[\s\-_/.]+/g, '')
}

/** Matches typed text against location names: exact first, then prefix, then contains. */
export function rankLocations (locations: HostLocation[], query: string): HostLocation[] {
    const q = normaliseLocation(query)
    if (!q) return locations.slice(0, 30)
    const scored: [number, HostLocation][] = []
    for (const loc of locations) {
        const n = normaliseLocation(loc.name)
        const score = n === q ? 0 : n.startsWith(q) ? 1 : n.endsWith(q) ? 2 : n.includes(q) ? 3 : -1
        if (score >= 0) scored.push([score, loc])
    }
    return scored.sort((a, b) => a[0] - b[0] || a[1].name.localeCompare(b[1].name, undefined, { numeric: true })).map(x => x[1]).slice(0, 30)
}

/** Tower / block prefixes found in the location names, e.g. A, B, C from "A-101". */
export function towersOf (locations: HostLocation[]): string[] {
    const set = new Set<string>()
    for (const l of locations) {
        const m = /^([A-Za-z]+)[\s-]?\d/.exec(l.name.trim())
        if (m) set.add(m[1].toUpperCase())
    }
    return [...set].sort().slice(0, 12)
}

export function PickLocationScreen ({ navigation, route }: GuardScreenProps<'PickLocation'>): React.JSX.Element {
    const { terms } = useTerms()
    const { api, siteId, offline } = useGuard()
    const [tower, setTower] = useState('')
    const [digits, setDigits] = useState('')
    const [search, setSearch] = useState('')
    const [remote, setRemote] = useState<HostLocation[] | null>(null)
    const [picked, setPicked] = useState<HostLocation | null>(null)
    const [loadedHosts, setLoadedHosts] = useState<{ locationId: string, hosts: Host[] } | null>(null)
    const hosts = picked && loadedHosts?.locationId === picked.id ? loadedHosts.hosts : null

    const cached = offline.getSnapshot()?.hostLocations ?? []
    const all = remote && remote.length >= cached.length ? remote : cached

    useEffect(() => {
        if (!siteId) return
        api.searchHostLocations(siteId, '').then(setRemote).catch(() => undefined)
    }, [api, siteId])

    const query = search.trim() || `${tower}${digits}`
    const matches = useMemo(() => rankLocations(all, query), [all, query])
    const towers = useMemo(() => towersOf(all), [all])

    useEffect(() => {
        if (!picked) return
        const locationId = picked.id
        api.hostsForLocation(locationId)
            .then(list => setLoadedHosts({ locationId, hosts: list }))
            .catch(() => setLoadedHosts({ locationId, hosts: [] }))
    }, [api, picked])

    const go = () => {
        if (!picked) return
        if (route.params.mode === 'visit') {
            navigation.replace('VisitorForm', { hostLocationId: picked.id, hostLocationName: picked.name })
        } else {
            navigation.replace('Parcels', { hostLocationId: picked.id, hostLocationName: picked.name, visitId: route.params.visitId, courier: route.params.courier })
        }
    }

    if (picked) {
        const approvers = (hosts ?? []).filter(h => h.receivesApprovals !== false).sort((a, b) => a.escalationOrder - b.escalationOrder)
        return (
            <Screen title={`${terms.hostLocation} ${picked.name}`} onBack={() => setPicked(null)} testID='guard.pick.confirm'
                footer={<BigButton testID='guard.pick.go' label={gs('keypad.confirm', terms)} onPress={go} />}>
                <Body style={{ fontWeight: '800' }}>{gs('keypad.hosts', terms)}</Body>
                {hosts === null ? <Muted>…</Muted> : approvers.length === 0
                    ? <Card tone='warning'><Body>{gs('keypad.noHosts', terms)}</Body></Card>
                    : approvers.map(h => (
                        <Card key={h.id} testID={`guard.pick.host.${h.id}`}>
                            <Body style={{ fontWeight: '800' }}>{h.name}</Body>
                            {h.isLocationHead ? <Muted>Head</Muted> : null}
                        </Card>
                    ))}
            </Screen>
        )
    }

    return (
        <Screen title={gs('keypad.title', terms)} onBack={() => navigation.goBack()} testID='guard.pick'>
            <OfflineBanner />
            {towers.length > 0 ? (
                <View style={s.row}>
                    {towers.map(t => <Chip key={t} testID={`guard.pick.tower.${t}`} label={t} selected={tower === t} onPress={() => setTower(tower === t ? '' : t)} />)}
                </View>
            ) : null}
            <Field testID='guard.flat.search' label={gs('keypad.search', terms)} value={search} onChangeText={setSearch} autoCapitalize='characters' autoCorrect={false} />
            <Text testID='guard.pick.query' style={{ fontSize: 40, fontWeight: '800', textAlign: 'center', color: colors.ink, minHeight: 48 }}>
                {query || ' '}
            </Text>
            <View style={{ gap: space.sm }}>
                {matches.length === 0 ? <Muted>{gs('keypad.noMatch', terms)}</Muted> : null}
                <View style={s.row}>
                    {matches.slice(0, 8).map(l => (
                        <Pressable key={l.id} testID={`guard.flat.result.${l.name}`} onPress={() => setPicked(l)}
                            style={{ minWidth: 110, minHeight: 64, paddingHorizontal: space.lg, borderRadius: 12, borderWidth: 2, borderColor: colors.brand, backgroundColor: colors.brandSoft, alignItems: 'center', justifyContent: 'center' }}>
                            <Text style={{ fontSize: 22, fontWeight: '800', color: colors.brand }}>{l.name}</Text>
                        </Pressable>
                    ))}
                </View>
            </View>
            <Keypad testIDPrefix='guard.keypad' onKey={k => setDigits(d => applyKey(d, k, 6))} />
        </Screen>
    )
}
