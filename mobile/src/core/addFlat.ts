// "Add my flat": link a signed-in resident to a flat when Condo has no Resident record
// for them yet (me.hosts is empty), or to add another flat later.
//
// Same path as Condo's own resident apps:
//   1. find the society's address with Condo's address service (GET <ADDRESS_SERVICE_URL>/suggest,
//      the endpoint Condo's web app uses; include_db_address=true also returns addresses of
//      buildings already registered in Condo);
//   2. Condo's registerResident(address, unitName, unitType) creates the Resident and links it
//      to the Condo property at that address, if there is one;
//   3. authenticateWithCondoToken again, so the Gate service syncs the new flat into a Host
//      (only for properties that belong to a Gate site) and me.hosts fills.
// If step 3 still returns no flat, the society isn't on the platform (yet): the Resident
// record stays in Condo and the flat appears on its own once the society joins.

import { CondoGraphQLError } from '@society/condo-client'

import { ADDRESS_SERVICE_URL } from './config'
import { condoFetch, getCondoClient, getCondoToken, getDeviceId } from './condoLink'

import type { GateApi } from './gql/operations'
import type { AuthResult } from './types'

export interface AddressSuggestion {
    /** The address string Condo's registerResident expects. */
    address: string
    /** True when the building is already registered in Condo (a db address). */
    known: boolean
}

export type AddFlatOutcome =
    /** The Gate service now lists the flat. */
    | { kind: 'added', auth: AuthResult }
    /** Condo knows the building, but its society hasn't joined the gate platform. */
    | { kind: 'society_not_on_platform', auth: AuthResult, address: string }
    /** Condo has no managed building at that address (no property matched). */
    | { kind: 'building_not_in_condo', auth: AuthResult, address: string }

export class AddFlatUnavailableError extends Error {
    constructor () {
        super('Adding a flat needs Condo. This build has no Condo URL (demo mode).')
        this.name = 'AddFlatUnavailableError'
    }
}

/** Whether "Add my flat" can work in this build (it needs Condo and a Condo session). */
export async function canAddFlat (): Promise<boolean> {
    return !!(await getCondoClient()) && !!(await getCondoToken())
}

let addressServiceOverride: string | null = null

/** Tests: point address search at a fake address service ('' = none configured). */
export function configureAddressService (url: string | null): void { addressServiceOverride = url }

/** Address suggestions; empty when no address service is configured (the resident then types the address). */
export async function suggestAddresses (query: string): Promise<AddressSuggestion[]> {
    const base = addressServiceOverride ?? ADDRESS_SERVICE_URL
    const q = query.trim()
    if (!base || q.length < 3) return []
    const params = new URLSearchParams({ s: q, context: 'suggestHouse', include_db_address: 'true', session: await getDeviceId() })
    const res = await condoFetch()(`${base}/suggest?${params.toString()}`, { method: 'GET', headers: { Accept: 'application/json' } })
    if (!res.ok) throw new Error(`Address search failed (HTTP ${res.status})`)
    const body = await res.json() as unknown
    const list = Array.isArray(body) ? body : []
    const seen = new Set<string>()
    const out: AddressSuggestion[] = []
    for (const item of list as { value?: unknown, unrestricted_value?: unknown, isAugmentedAddress?: unknown }[]) {
        const address = typeof item?.value === 'string' ? item.value.trim() : ''
        if (!address || seen.has(address.toLowerCase())) continue
        seen.add(address.toLowerCase())
        out.push({ address, known: item.isAugmentedAddress === true })
    }
    // Buildings already in Condo first: those are the ones a society can be running on.
    return out.sort((a, b) => Number(b.known) - Number(a.known))
}

/** Register the flat in Condo, then re-sync the Gate session. */
export async function addFlat (api: GateApi, input: { address: string, unitName: string }): Promise<AddFlatOutcome> {
    const condo = await getCondoClient()
    const condoToken = await getCondoToken()
    if (!condo || !condoToken) throw new AddFlatUnavailableError()
    const address = input.address.trim()
    const unitName = input.unitName.trim()
    const unit = await condo.registerResident({ address, unitName, unitType: 'flat' })
    const auth = await api.authenticateWithCondoToken(condoToken)
    const propertyId = unit.property?.id ?? null
    const added = !!propertyId && auth.me.hosts.some(h =>
        h.hostLocation.condoPropertyId === propertyId
        && (h.hostLocation.condoUnitName ?? h.hostLocation.name ?? '').toLowerCase() === unitName.toLowerCase())
    if (added) return { kind: 'added', auth }
    if (!propertyId) return { kind: 'building_not_in_condo', auth, address: unit.address ?? address }
    return { kind: 'society_not_on_platform', auth, address: unit.property?.address ?? unit.address ?? address }
}

/** Readable text for a failed registerResident (Condo error types from apps/condo/domains/resident). */
export function addFlatErrorMessage (err: unknown): string {
    if (err instanceof AddFlatUnavailableError) return err.message
    if (err instanceof CondoGraphQLError) {
        if (err.hasType('ADDRESS_NOT_FOUND')) return 'Condo could not find that address. Pick one from the list, or type the full address of the building.'
        return err.errors[0]?.message ?? err.message
    }
    return err instanceof Error ? err.message : 'Something went wrong.'
}
