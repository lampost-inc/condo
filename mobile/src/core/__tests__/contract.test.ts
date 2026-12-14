// Every document the apps send, checked against contracts/schema.graphql (contract 2.0,
// derived from the real Gate service). GateApi runs against a recording client, and each
// recorded call must (1) validate as a GraphQL document and (2) have variables that coerce
// to the declared input types, so a wrong field name, a 1.x input type, a missing dv/sender
// or a selection a guard may not make fails here instead of on a phone.

import fs from 'fs'
import path from 'path'

import { buildSchema, getVariableValues, parse, validate, visit, GraphQLSchema, OperationDefinitionNode } from 'graphql'

import { GateApi } from '../gql/operations'

import type { GraphQLClient } from '../gql/client'

type Call = { query: string, variables: Record<string, unknown> }

const SCHEMA_PATH = path.resolve(__dirname, '../../../../contracts/schema.graphql')

function loadSchema (): GraphQLSchema {
    return buildSchema(fs.readFileSync(SCHEMA_PATH, 'utf8'))
}

/** Answers every request with an empty-but-shaped result so GateApi's post-processing runs. */
function recorder (calls: Call[]): GraphQLClient {
    const empty = new Proxy({}, {
        get: (_t, key) => {
            if (key === 'then') return undefined
            if (key === 'passes' || key === 'map') return undefined
            return null
        },
    })
    return {
        request: async (query: string, variables: Record<string, unknown> = {}) => {
            calls.push({ query, variables })
            const op = parse(query).definitions[0] as OperationDefinitionNode
            const field = op.selectionSet.selections[0] as { name: { value: string } }
            const name = field.name.value
            const listish = /^all|insideNow|hostsForLocation/.test(name)
            const value = listish ? [] : name === 'offlineSnapshot' ? { passes: [] } : { ...empty, pass: null }
            return { [name]: value }
        },
    } as unknown as GraphQLClient
}

async function exerciseEveryOperation (api: GateApi): Promise<void> {
    await api.authenticateWithCondoToken('demo-resident-1')
    await api.guardDutyLogin({ gateId: 'g1', deviceId: 'd1', pin: '1234', guardName: 'Ramesh' })
    await api.me()
    await api.registerPushDevice('tok', 'android', 'resident')
    await api.visits({ hostLocationId: 'hl1', statusIn: ['pending'], since: '2026-12-01T00:00:00Z' })
    await api.visits({ gateId: 'g1', status: 'pending' })
    await api.visit('v1')
    await api.createVisitRequest({ gateId: 'g1', hostLocationId: 'hl1', visitorName: 'Ravi', purpose: 'guest', clientRequestId: 'c1' })
    await api.decideVisitRequest('v1', 'approve')
    await api.cancelVisitRequest('v1')
    await api.passes('hl1')
    await api.createGuestPass({
        hostLocationId: 'hl1', visitorName: 'Meera', kind: 'recurring',
        validFrom: '2026-12-14T00:00:00+05:30', validTo: '2027-01-14T00:00:00+05:30',
        recurrence: { daysOfWeek: [1, 3, 5], fromTime: '09:00', toTime: '11:00' },
    })
    await api.revokeGuestPass('p1')
    await api.verifyPass({ gateId: 'g1', code: '123456', clientRequestId: 'c2' })
    await api.regularVisitors('hl1')
    await api.createRegularVisitor({ siteId: 's1', name: 'Sunita', role: 'maid', hostLocationIds: ['hl1'], phone: '+919800000000' })
    await api.updateRegularVisitor('rv1', { entryAlertsEnabled: false, hostLocationIds: ['hl1', 'hl2'] })
    await api.attendanceMonth('rv1', '2026-12')
    await api.checkInRegularVisitor({ gateId: 'g1', code: '482913', clientRequestId: 'c3' })
    await api.checkOutRegularVisitor({ gateId: 'g1', qrToken: 'q', clientRequestId: 'c4' })
    await api.deliveries({ hostLocationId: 'hl1' })
    await api.deliveries({ gateId: 'g1', statusIn: ['at_gate'] })
    await api.logDelivery({ gateId: 'g1', hostLocationId: 'hl1', courier: 'Amazon', clientRequestId: 'c5' })
    await api.collectDelivery('del1', '4821')
    await api.entryLogs({ gateId: 'g1', insideOnly: true, since: '2026-12-14T00:00:00Z' })
    await api.insideNow('g1')
    await api.markExit('e1', 'g1', 'exit-e1')
    await api.hostLocations('s1', 'a-1')
    await api.hostsForLocation('hl1')
    await api.offlineSnapshot('g1')
    await api.attendances('rv1')
}

/** Field paths a guard's documents must never select (CHANGES-2.0.md, "Field access"). */
const GUARD_FORBIDDEN = new Set(['code', 'qrToken', 'accessCode', 'collectionOtp'])

function selectedFieldNames (query: string): string[] {
    const names: string[] = []
    visit(parse(query), { Field: (node) => { names.push(node.name.value) } })
    return names
}

describe('Gate documents against contract 2.0', () => {
    const schema = loadSchema()
    const calls: Call[] = []

    beforeAll(async () => {
        await exerciseEveryOperation(new GateApi(recorder(calls)))
    })

    it('exercises every GateApi method', () => {
        const methods = Object.getOwnPropertyNames(GateApi.prototype).filter(m => m !== 'constructor')
        expect(calls.length).toBeGreaterThanOrEqual(methods.length)
    })

    it('validates every document', () => {
        const failures = calls.flatMap(({ query }) =>
            validate(schema, parse(query)).map(e => `${e.message}\n  in: ${query.replace(/\s+/g, ' ').slice(0, 160)}`))
        expect(failures).toEqual([])
    })

    it('sends variables that coerce to the declared input types', () => {
        const failures: string[] = []
        for (const { query, variables } of calls) {
            const op = parse(query).definitions[0] as OperationDefinitionNode
            const r = getVariableValues(schema, op.variableDefinitions ?? [], variables)
            if (r.errors) failures.push(...r.errors.map(e => `${e.message}\n  in: ${query.replace(/\s+/g, ' ').slice(0, 120)}`))
        }
        expect(failures).toEqual([])
    })

    it('never selects host-only secrets in the operations a guard calls', () => {
        const guardOps = /verifyPass|checkInRegularVisitor|checkOutRegularVisitor|logDelivery/
        for (const { query, variables } of calls) {
            const gateWide = (variables.where as { gate?: unknown } | undefined)?.gate !== undefined
            if (!guardOps.test(query) && !(query.includes('allDeliveries') && gateWide)) continue
            const leaked = selectedFieldNames(query).filter(n => GUARD_FORBIDDEN.has(n))
            expect({ query: query.slice(0, 60), leaked }).toEqual({ query: query.slice(0, 60), leaked: [] })
        }
    })

    it('sends dv and sender on Keystone-generated regular-visitor mutations', () => {
        const rv = calls.filter(c => /createRegularVisitor|updateRegularVisitor/.test(c.query))
        expect(rv).toHaveLength(2)
        for (const c of rv) {
            expect(c.variables.data).toMatchObject({ dv: 1, sender: { dv: 1, fingerprint: expect.any(String) } })
        }
        expect(rv[1].variables.data).toMatchObject({ hostLocations: { disconnectAll: true, connect: [{ id: 'hl1' }, { id: 'hl2' }] } })
    })
})
