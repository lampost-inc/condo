// Household members of the active flat/department (contract 2.1).
// Everyone sees the members; only a manager (escalation order 1, or a site admin)
// invites, cancels invites, removes members, changes who is asked and in what order.

import React, { useState } from 'react'
import { Alert, Share } from 'react-native'

import { formatDate } from '../../core/format'
import { errorMessage } from '../../core/gql/client'
import { useApi, useSession } from '../../core/session'
import { s } from '../../core/strings'
import { useTerms } from '../../core/terms'
import { useAsync } from '../../core/useAsync'
import {
    Avatar, Badge, Banner, Button, Card, ErrorNote, ListRow, Loading, Row, Screen, Section, Segmented, Text, TextField, Toggle,
} from '../../core/ui'
import { byEscalationOrder, checkInvite, inviteShareText, RELATIONS, swapPlan } from '../household'
import { useHostContext } from '../useHostContext'

import type { HouseholdMember } from '../../core/types'
import type { InviteDraft } from '../household'

const EMPTY_DRAFT: InviteDraft = { name: '', phone: '', relation: 'family', receivesApprovals: true }

export function HouseholdScreen (): React.JSX.Element {
    const api = useApi()
    const { me } = useSession()
    const { host, hostLocationId } = useHostContext()
    const { t, tl, terms } = useTerms()

    const members = useAsync(() => api.householdMembers(hostLocationId), [hostLocationId])
    const amManager = !!members.data?.some(m => m.isMe && m.isManager)
    const invites = useAsync(() => api.householdInvites(hostLocationId), [hostLocationId, amManager], amManager)

    const [draft, setDraft] = useState<InviteDraft>(EMPTY_DRAFT)
    const [fieldError, setFieldError] = useState<'name' | 'phone' | null>(null)
    const [busy, setBusy] = useState<string | null>(null)
    const [notice, setNotice] = useState<{ tone: 'success' | 'danger', text: string } | null>(null)

    const run = async (key: string, fn: () => Promise<void>) => {
        setBusy(key)
        setNotice(null)
        try {
            await fn()
        } catch (err) {
            setNotice({ tone: 'danger', text: errorMessage(err) })
        } finally {
            setBusy(null)
        }
    }

    const invite = () => {
        const checked = checkInvite(draft)
        if (!checked.ok) { setFieldError(checked.field); return }
        setFieldError(null)
        void run('invite', async () => {
            const inv = await api.inviteHouseholdMember({ hostLocationId, ...checked.input })
            setDraft(EMPTY_DRAFT)
            setNotice({ tone: 'success', text: s('household.invited', { name: inv.invitedName, phone: inv.invitedPhone }) })
            await invites.reload()
            const message = inviteShareText(terms, {
                inviter: me?.name || host.name,
                hostLocation: host.hostLocation.name,
                site: host.site.name ?? '',
            })
            // Sharing is optional: the invite already exists, so a dismissed sheet is fine.
            await Share.share({ message }).catch(() => undefined)
        })
    }

    const move = (m: HouseholdMember, direction: 'up' | 'down') => {
        const plan = swapPlan(members.data ?? [], m.host.id, direction)
        if (!plan) return
        void run(`move.${m.host.id}`, async () => {
            for (const step of plan) await api.updateHouseholdMember(step.hostId, { escalationOrder: step.escalationOrder })
            await members.reload()
        })
    }

    const setApprovals = (m: HouseholdMember, value: boolean) => run(`approvals.${m.host.id}`, async () => {
        await api.updateHouseholdMember(m.host.id, { receivesApprovals: value })
        await members.reload()
    })

    const remove = (m: HouseholdMember) => {
        Alert.alert(s('household.remove'), s('household.removeConfirm', { name: m.host.name, hostLocation: tl('hostLocation') }), [
            { text: 'Cancel', style: 'cancel' },
            {
                text: s('household.remove'),
                style: 'destructive',
                onPress: () => {
                    void run(`remove.${m.host.id}`, async () => {
                        await api.removeHouseholdMember(m.host.id)
                        await members.reload()
                    })
                },
            },
        ])
    }

    const list = byEscalationOrder(members.data ?? [])

    return (
        <Screen testID='resident.household'>
            <Text variant='title'>{t('household')} · {host.hostLocation.name}</Text>
            {notice ? <Banner tone={notice.tone} text={notice.text} testID='resident.household.notice' /> : null}
            {members.error ? <ErrorNote message={errorMessage(members.error)} onRetry={() => { void members.reload() }} /> : null}

            <Section title={s('household.members')}>
                {!members.data ? <Loading /> : (
                    <Card>
                        {list.map((m, i) => (
                            <MemberRow key={m.host.id} member={m} canEdit={amManager} first={i === 0} last={i === list.length - 1}
                                busy={busy} onMove={move} onApprovals={setApprovals} onRemove={remove} visitsWord={tl('visits')} />
                        ))}
                    </Card>
                )}
            </Section>

            {members.data && !amManager ? (
                <Card testID='resident.household.readOnly'>
                    <Text muted>{s('household.readOnly', { hostLocation: tl('hostLocation') })}</Text>
                </Card>
            ) : null}

            {amManager ? (
                <>
                    <Section title={s('household.invite')}>
                        <Card testID='resident.household.inviteForm'>
                            <TextField label={s('household.name')} value={draft.name} autoCapitalize='words'
                                error={fieldError === 'name' ? s('household.needName') : null}
                                onChangeText={name => setDraft(d => ({ ...d, name }))} testID='resident.household.name' />
                            <TextField label={s('household.phone')} value={draft.phone} keyboardType='phone-pad'
                                error={fieldError === 'phone' ? s('household.needPhone') : null}
                                onChangeText={phone => setDraft(d => ({ ...d, phone }))} testID='resident.household.phone' />
                            <Text variant='small' muted>{s('household.relation')}</Text>
                            <Segmented value={draft.relation} testID='resident.household.relation'
                                options={RELATIONS.map(r => ({ value: r, label: s(`household.relation.${r}`) }))}
                                onChange={relation => setDraft(d => ({ ...d, relation }))} />
                            <Toggle label={s('household.approvals', { visits: tl('visits') })} value={draft.receivesApprovals}
                                onChange={receivesApprovals => setDraft(d => ({ ...d, receivesApprovals }))} testID='resident.household.inviteApprovals' />
                            <Button title={s('household.sendInvite')} onPress={invite} loading={busy === 'invite'}
                                testID='resident.household.invite' />
                        </Card>
                    </Section>

                    <Section title={s('household.pending')}>
                        {invites.error ? <ErrorNote message={errorMessage(invites.error)} onRetry={() => { void invites.reload() }} /> : null}
                        <Card testID='resident.household.invites'>
                            {(invites.data ?? []).length === 0
                                ? <Text muted>No one is waiting to join.</Text>
                                : (invites.data ?? []).map(inv => (
                                    <ListRow key={inv.id} testID={`resident.household.invite.${inv.id}`}
                                        left={<Avatar name={inv.invitedName} size={40} />}
                                        title={inv.invitedName}
                                        subtitle={`${inv.invitedPhone} · ${s(`household.relation.${inv.relation}`)} · ${s('household.expires', { date: formatDate(inv.expiresAt) })}`}
                                        right={<Button title={s('household.revoke')} kind='ghost' size='md' loading={busy === `revoke.${inv.id}`}
                                            testID={`resident.household.revoke.${inv.id}`}
                                            onPress={() => { void run(`revoke.${inv.id}`, async () => { await api.revokeHouseholdInvite(inv.id); await invites.reload() }) }} />} />
                                ))}
                        </Card>
                    </Section>
                </>
            ) : null}
        </Screen>
    )
}

function MemberRow ({ member, canEdit, first, last, busy, onMove, onApprovals, onRemove, visitsWord }: {
    member: HouseholdMember
    canEdit: boolean
    first: boolean
    last: boolean
    busy: string | null
    onMove: (m: HouseholdMember, d: 'up' | 'down') => void
    onApprovals: (m: HouseholdMember, v: boolean) => Promise<void>
    onRemove: (m: HouseholdMember) => void
    visitsWord: string
}): React.JSX.Element {
    const { host } = member
    const id = host.id
    const subtitle = [host.phone, host.receivesApprovals ? s('household.askedOrder', { order: host.escalationOrder }) : s('household.approvalsOff')]
        .filter(Boolean).join(' · ')
    return (
        <>
            <ListRow testID={`resident.household.member.${id}`}
                left={<Avatar name={host.name} size={40} />}
                title={host.name}
                subtitle={subtitle}
                right={(
                    <Row gap={4}>
                        {member.isManager ? <Badge label={s('household.manager')} tone='info' testID={`resident.household.manager.${id}`} /> : null}
                        {member.isMe ? <Badge label={s('household.you')} testID={`resident.household.you.${id}`} /> : null}
                    </Row>
                )} />
            {canEdit ? (
                <Row style={{ flexWrap: 'wrap', paddingBottom: 8 }}>
                    <Toggle label={s('household.approvals', { visits: visitsWord })} value={host.receivesApprovals}
                        onChange={v => { void onApprovals(member, v) }} testID={`resident.household.approvals.${id}`} />
                    {!first ? <Button title={s('household.moveUp')} kind='ghost' loading={busy === `move.${id}`}
                        onPress={() => onMove(member, 'up')} testID={`resident.household.up.${id}`} /> : null}
                    {!last ? <Button title={s('household.moveDown')} kind='ghost' loading={busy === `move.${id}`}
                        onPress={() => onMove(member, 'down')} testID={`resident.household.down.${id}`} /> : null}
                    {!member.isMe ? <Button title={s('household.remove')} kind='danger' loading={busy === `remove.${id}`}
                        onPress={() => onRemove(member)} testID={`resident.household.remove.${id}`} /> : null}
                </Row>
            ) : null}
        </>
    )
}
