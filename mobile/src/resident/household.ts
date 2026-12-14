// Pure helpers for the Household screen (contract 2.1, "Household members").

import { fill } from '../core/terms'

import type { Terms } from '../core/terms'
import type { HouseholdMember, HouseholdRelation, InviteHouseholdMemberInput } from '../core/types'

export const RELATIONS: HouseholdRelation[] = ['family', 'tenant', 'staff', 'other']

export interface InviteDraft {
    name: string
    phone: string
    relation: HouseholdRelation
    receivesApprovals: boolean
}

export type InviteCheck =
    | { ok: true, input: Omit<InviteHouseholdMemberInput, 'hostLocationId'> }
    | { ok: false, field: 'name' | 'phone' }

/**
 * Light client-side check; the server normalises the number to E.164 (default region IN).
 * Accepts a 10-digit Indian mobile, with or without +91 / 0 / spaces / dashes, or any
 * other number written with a leading + and 8–15 digits.
 */
export function checkInvite (d: InviteDraft): InviteCheck {
    const name = d.name.trim()
    if (!name) return { ok: false, field: 'name' }
    const raw = d.phone.trim()
    const digits = raw.replace(/\D/g, '')
    let phone: string | null = null
    if (raw.startsWith('+') && digits.length >= 8 && digits.length <= 15) phone = `+${digits}`
    else if (digits.length === 10) phone = `+91${digits}`
    else if (digits.length === 11 && digits.startsWith('0')) phone = `+91${digits.slice(1)}`
    else if (digits.length === 12 && digits.startsWith('91')) phone = `+${digits}`
    if (!phone) return { ok: false, field: 'phone' }
    return { ok: true, input: { name, phone, relation: d.relation, receivesApprovals: d.receivesApprovals } }
}

/** The message shared through the OS share sheet after an invite (terminology pack key householdInviteText). */
export function inviteShareText (terms: Terms, params: { inviter: string, hostLocation: string, site: string }): string {
    return fill(terms.householdInviteText, params)
}

/** Members in the order they are asked to approve (escalationOrder ascending, then name). */
export function byEscalationOrder (members: HouseholdMember[]): HouseholdMember[] {
    return [...members].sort((a, b) => (a.host.escalationOrder - b.host.escalationOrder) || a.host.name.localeCompare(b.host.name))
}

/**
 * Moving one member up or down swaps escalation orders with its neighbour. Returns the
 * two updates to send, or null at either end of the list.
 */
export function swapPlan (members: HouseholdMember[], hostId: string, direction: 'up' | 'down'): { hostId: string, escalationOrder: number }[] | null {
    const list = byEscalationOrder(members)
    const i = list.findIndex(m => m.host.id === hostId)
    const j = direction === 'up' ? i - 1 : i + 1
    if (i < 0 || j < 0 || j >= list.length) return null
    const a = list[i].host
    const b = list[j].host
    // Equal orders (legacy data) would swap to the same values; separate them.
    const aTo = b.escalationOrder === a.escalationOrder ? (direction === 'up' ? a.escalationOrder - 1 : a.escalationOrder + 1) : b.escalationOrder
    return [
        { hostId: a.id, escalationOrder: Math.max(1, aTo) },
        { hostId: b.id, escalationOrder: a.escalationOrder },
    ]
}
