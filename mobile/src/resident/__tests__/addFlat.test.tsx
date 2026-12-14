// "Add my flat" against a fake Condo (GraphQL) and a fake Condo address service.
// Condo's registerResident creates the Resident; the Gate service is asked again
// (authenticateWithCondoToken) and decides whether a flat now exists.

import { fireEvent, render, screen, waitFor } from '@testing-library/react-native'
import React from 'react'
import { Text } from 'react-native'

import { configureAddressService } from '../../core/addFlat'
import { configureCondoLink, setCondoToken } from '../../core/condoLink'
import { SessionProvider, useSession } from '../../core/session'
import { ResidentRoot } from '../ResidentRoot'
import { AddFlatScreen } from '../screens/AddFlatScreen'

import type { GateApi } from '../../core/gql/operations'
import type { AuthResult, Me } from '../../core/types'

const CONDO = 'https://condo.test/admin/api'
const ADDRESSES = 'https://address.test'

const noFlat: Me = { role: 'host', name: 'Asha Mehta', phone: '+919825000001', hosts: [] }

const withFlat: Me = {
    ...noFlat,
    hosts: [{
        id: 'h1', name: 'Asha Mehta', escalationOrder: 1, receivesApprovals: true, isLocationHead: false,
        site: { id: 'site-1', name: 'Anand CHS', siteType: 'society' },
        hostLocation: { id: 'hl-1', name: 'A-101', condoUnitName: 'A-101', condoPropertyId: 'p1' },
    }],
}

type Call = { url: string, query?: string, variables?: Record<string, unknown> }

/** Answers the address service's /suggest and Condo's registerResident like the real ones. */
function fakeCondo (opts: { property?: { id: string, address: string } | null, registerError?: string } = {}) {
    const calls: Call[] = []
    const json = (status: number, body: unknown) => ({ ok: status < 300, status, json: async () => body }) as unknown as Response
    const fetch = jest.fn(async (url: string, init?: RequestInit) => {
        if (url.startsWith(ADDRESSES)) {
            calls.push({ url })
            return json(200, [
                { value: 'Anand Nagar, Rajkot', data: {} },
                { value: 'Anand Colony, Bhuj, Kutch', isAugmentedAddress: true, type: 'building' },
            ])
        }
        const body = JSON.parse(String(init?.body))
        calls.push({ url, query: body.query, variables: body.variables })
        if (/registerResident/.test(body.query)) {
            if (opts.registerError) {
                return json(200, { errors: [{ message: 'The specified address is not found in the address service', extensions: { code: 'BAD_USER_INPUT', type: opts.registerError } }] })
            }
            const property = opts.property === undefined ? { id: 'p1', address: 'Anand Colony, Bhuj, Kutch' } : opts.property
            return json(200, {
                data: {
                    obj: {
                        id: 'r1', unitName: body.variables.data.unitName, unitType: 'flat', address: body.variables.data.address, addressKey: 'k1',
                        property, organization: property ? { id: 'o1', name: 'Anand CHS' } : null, user: { id: 'u1' },
                    },
                },
            })
        }
        return json(200, { errors: [{ message: `unexpected ${body.query.slice(0, 40)}` }] })
    })
    return { fetch, calls }
}

function memStore () {
    const m = new Map<string, string>()
    return {
        getItemAsync: async (k: string) => m.get(k) ?? null,
        setItemAsync: async (k: string, v: string) => { m.set(k, v) },
        deleteItemAsync: async (k: string) => { m.delete(k) },
    }
}

/** Shows what the session holds, so tests can see whether the Gate session was refreshed. */
function SessionProbe (): React.JSX.Element | null {
    const { me, activeHost } = useSession()
    return me ? <Text testID='probe'>{`hosts:${me.hosts.length} active:${activeHost?.id ?? 'none'}`}</Text> : null
}

async function renderAddFlat (api: Partial<GateApi>, me: Me = noFlat) {
    await render(
        <SessionProvider api={api as GateApi} initial={{ token: 'gate-tok', me, activeHostId: null }}>
            <AddFlatScreen />
            <SessionProbe />
        </SessionProvider>,
    )
}

async function chooseBhujAndEnter (unit: string) {
    await fireEvent.changeText(await screen.findByTestId('resident.addFlat.search'), 'Anand')
    await fireEvent.press(await screen.findByTestId('resident.addFlat.suggestion.0', {}, { timeout: 2000 }))
    expect(screen.getByText('Anand Colony, Bhuj, Kutch')).toBeTruthy()
    await fireEvent.changeText(screen.getByTestId('resident.addFlat.unit'), unit)
    await fireEvent.press(screen.getByTestId('resident.addFlat.submit'))
}

describe('Add my flat', () => {
    beforeEach(async () => {
        configureAddressService(ADDRESSES)
    })
    afterEach(() => {
        configureCondoLink({ url: '' })
        configureAddressService(null)
    })

    async function connect (fake: ReturnType<typeof fakeCondo>) {
        configureCondoLink({ store: memStore(), fetch: fake.fetch as never, url: CONDO })
        await setCondoToken('condo-tok')
    }

    it('registers the flat in Condo, re-syncs the Gate session and picks the new flat', async () => {
        const fake = fakeCondo()
        await connect(fake)
        const api = { authenticateWithCondoToken: jest.fn().mockResolvedValue({ token: 'gate-tok-2', me: withFlat } as AuthResult) }
        await renderAddFlat(api)

        await chooseBhujAndEnter(' A-101 ')

        expect(await screen.findByTestId('resident.addFlat.added')).toBeTruthy()
        const suggest = fake.calls.find(c => c.url.startsWith(ADDRESSES))!
        expect(suggest.url).toContain('s=Anand')
        expect(suggest.url).toContain('context=suggestHouse')
        expect(suggest.url).toContain('include_db_address=true')
        const register = fake.calls.find(c => c.query && /registerResident/.test(c.query))!
        expect(register.variables!.data).toMatchObject({ dv: 1, address: 'Anand Colony, Bhuj, Kutch', unitName: 'A-101', unitType: 'flat', sender: { dv: 1 } })
        expect(api.authenticateWithCondoToken).toHaveBeenCalledWith('condo-tok')
        await waitFor(() => expect(screen.getByTestId('probe').props.children).toBe('hosts:1 active:h1'))
    })

    it('explains when the society has not joined the platform, and keeps the session as it was', async () => {
        const fake = fakeCondo()
        await connect(fake)
        const api = { authenticateWithCondoToken: jest.fn().mockResolvedValue({ token: 'gate-tok-2', me: noFlat } as AuthResult) }
        await renderAddFlat(api)

        await chooseBhujAndEnter('A-101')

        expect(await screen.findByTestId('resident.addFlat.notOnPlatform')).toBeTruthy()
        expect(screen.getByText(/is not using this app yet/)).toBeTruthy()
        expect(screen.getByTestId('probe').props.children).toBe('hosts:0 active:none')
        await fireEvent.press(screen.getByTestId('resident.addFlat.tryAnother'))
        expect(await screen.findByTestId('resident.addFlat.search')).toBeTruthy()
    })

    it('explains when no Condo office manages the building at all', async () => {
        const fake = fakeCondo({ property: null })
        await connect(fake)
        const api = { authenticateWithCondoToken: jest.fn().mockResolvedValue({ token: 'gate-tok-2', me: noFlat } as AuthResult) }
        await renderAddFlat(api)
        await chooseBhujAndEnter('A-101')
        expect(await screen.findByTestId('resident.addFlat.notInCondo')).toBeTruthy()
    })

    it('shows Condo\'s "address not found" in plain words and lets the resident retry', async () => {
        const fake = fakeCondo({ registerError: 'ADDRESS_NOT_FOUND' })
        await connect(fake)
        const api = { authenticateWithCondoToken: jest.fn() }
        await renderAddFlat(api)
        await chooseBhujAndEnter('A-101')
        expect(await screen.findByText(/Condo could not find that address/)).toBeTruthy()
        expect(api.authenticateWithCondoToken).not.toHaveBeenCalled()
        expect(screen.getByTestId('resident.addFlat.submit')).toBeTruthy()
    })

    it('accepts an address typed in full when there is no address service', async () => {
        configureAddressService('')
        const fake = fakeCondo()
        await connect(fake)
        const api = { authenticateWithCondoToken: jest.fn().mockResolvedValue({ token: 'gate-tok-2', me: withFlat } as AuthResult) }
        await renderAddFlat(api)
        await fireEvent.changeText(await screen.findByTestId('resident.addFlat.search'), 'Anand Colony, Bhuj, Kutch')
        await fireEvent.press(screen.getByTestId('resident.addFlat.useTyped'))
        await fireEvent.changeText(screen.getByTestId('resident.addFlat.unit'), 'A-101')
        await fireEvent.press(screen.getByTestId('resident.addFlat.submit'))
        expect(await screen.findByTestId('resident.addFlat.added')).toBeTruthy()
        expect(fake.calls.some(c => c.url.startsWith(ADDRESSES))).toBe(false)
    })

    it('says it needs Condo in a demo build, without any network call', async () => {
        const fake = fakeCondo()
        configureCondoLink({ store: memStore(), fetch: fake.fetch as never, url: '' })
        await renderAddFlat({ authenticateWithCondoToken: jest.fn() })
        expect(await screen.findByTestId('resident.addFlat.unavailable')).toBeTruthy()
        expect(fake.fetch).not.toHaveBeenCalled()
    })

    it('is what a signed-in resident with no flat sees first', async () => {
        configureCondoLink({ store: memStore(), url: '' })
        await render(
            <SessionProvider api={{} as GateApi} initial={{ token: 'gate-tok', me: noFlat, activeHostId: null }}>
                <ResidentRoot />
            </SessionProvider>,
        )
        expect(await screen.findByTestId('resident.addFlat')).toBeTruthy()
        expect(screen.getByTestId('resident.addFlat.signOut')).toBeTruthy()
    })
})
