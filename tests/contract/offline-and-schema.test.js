// Contract 2.0 cross-checks: the offline snapshot hashes (against the running server), and the
// contract as a subset of the real service's schema. The real service disables introspection, so
// the check reads its generated SDL (apps/gate/schema.graphql, `yarn workspace @app/gate maketypes:gate`).
// The mock serves contracts/schema.graphql itself, so it matches by construction.

import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'

import { buildSchema, isEnumType, isInputObjectType, isObjectType } from 'graphql'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { guard, realId, startServer } from './helpers.js'

const sha256 = (s) => createHash('sha256').update(s, 'utf8').digest('hex')
const CONTRACT = readFileSync(new URL('../../contracts/schema.graphql', import.meta.url), 'utf8')
const SERVED = readFileSync(process.env.GATE_SCHEMA || new URL('../../apps/gate/schema.graphql', import.meta.url), 'utf8')

let server, g

beforeAll(async () => {
    server = await startServer()
    g = await guard(server.url)
})
afterAll(() => server.close())

describe('offline snapshot hashes', () => {
    it('match the contract test vector rule: sha256(siteId + ":" + secret), hex', () => {
        // the vector in contracts/CHANGES-2.0.md; the server and the guard app check the same values
        const site = '6f1c2b8e-0000-4000-8000-000000000001'
        expect(sha256(`${site}:482913`)).toBe('ee0fea9b07ca9434cee91ee308a58f1c908f5985491c0308f87c0339b55e9588')
        expect(sha256(`${site}:q_T3stQrToken-0001`)).toBe('a17b6875f8d8d8e262bdce2df4b35530be52560ff1b65fefa4cbb9769561bcb5')
    })

    it('the server hashes a daily-help code exactly that way', async () => {
        const { offlineSnapshot } = await g.gql('query { offlineSnapshot(gateId: "gate-main") { gate { site { id } } regularVisitors { regularVisitorId codeHash } } }')
        const siteId = realId(server.url, offlineSnapshot.gate.site.id)
        const sunita = offlineSnapshot.regularVisitors.find(r => r.regularVisitorId === 'rv-sunita')
        expect(sunita.codeHash).toBe(sha256(`${siteId}:482913`))
    })
})

describe('contract schema', () => {
    it('is a subset of the server\'s schema (types, fields, arguments, enum values)', () => {
        const served = buildSchema(SERVED, { assumeValidSDL: true })
        const contract = buildSchema(CONTRACT)
        const missing = []
        for (const type of Object.values(contract.getTypeMap())) {
            if (type.name.startsWith('__')) continue
            const other = served.getType(type.name)
            if (!other) { missing.push(type.name); continue }
            if (isEnumType(type)) {
                const values = new Set(other.getValues().map(v => v.name))
                for (const v of type.getValues()) if (!values.has(v.name)) missing.push(`${type.name}.${v.name}`)
            }
            if (isObjectType(type) || isInputObjectType(type)) {
                const fields = other.getFields()
                for (const f of Object.values(type.getFields())) {
                    const o = fields[f.name]
                    if (!o) { missing.push(`${type.name}.${f.name}`); continue }
                    if (String(o.type) !== String(f.type)) missing.push(`${type.name}.${f.name}: ${f.type} vs served ${o.type}`)
                    for (const a of f.args || []) {
                        const oa = (o.args || []).find(x => x.name === a.name)
                        if (!oa || String(oa.type) !== String(a.type)) missing.push(`${type.name}.${f.name}(${a.name})`)
                    }
                }
            }
        }
        expect(missing).toEqual([])
    })
})
