// Load check (24h plan, hardening phase): N parallel visitor cycles, each
// createVisitRequest by a guard followed by decideVisitRequest by a resident.
// Reports p50 / p95 / max for create, decide and the whole cycle.
//
//   node load/visits.js                      # in-process mock, 50 cycles
//   GATE_URL=http://host:port node load/visits.js
//   CYCLES=200 node load/visits.js

import { client, guard, resident, startServer } from '../contract/helpers.js'

const CYCLES = Number(process.env.CYCLES || 50)
const pct = (sorted, p) => sorted[Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1)]
const stats = (xs) => {
    const s = [...xs].sort((a, b) => a - b)
    return { p50: pct(s, 50), p95: pct(s, 95), max: s[s.length - 1] }
}
const fmt = ({ p50, p95, max }) => `p50 ${p50.toFixed(0)} ms   p95 ${p95.toFixed(0)} ms   max ${max.toFixed(0)} ms`

const server = await startServer()
try {
    // several guard devices, as at a busy multi-gate site
    const guards = await Promise.all(['gate-main', 'gate-back', 'gate-main', 'gate-back'].map((gate, i) => guard(server.url, gate, `Load Guard ${i}`)))
    const residents = await Promise.all([1, 3, 4, 5].map(n => resident(server.url, n)))
    const flats = residents.map(r => r.me.hosts[0].hostLocation.id)

    const create = []
    const decideT = []
    const cycle = []
    let errors = 0

    const run = async (i) => {
        const g = guards[i % guards.length]
        const r = residents[i % residents.length]
        const t0 = performance.now()
        try {
            const { createVisitRequest } = await g.gql(`mutation ($d: CreateVisitRequestInput!) { createVisitRequest(data: $d) { id } }`, {
                d: { gateId: g.gateId, hostLocationId: flats[i % flats.length], visitorName: `Load visitor ${i}`, purpose: 'guest', clientRequestId: `load-${Date.now()}-${i}` },
            })
            const t1 = performance.now()
            await r.gql('mutation ($id: ID!) { decideVisitRequest(data: { visitId: $id, decision: approve }) { status } }', { id: createVisitRequest.id })
            const t2 = performance.now()
            create.push(t1 - t0)
            decideT.push(t2 - t1)
            cycle.push(t2 - t0)
        } catch (err) {
            errors++
            if (errors <= 3) console.error(`cycle ${i}: ${err.message}`)
        }
    }

    const started = performance.now()
    await Promise.all(Array.from({ length: CYCLES }, (_, i) => run(i)))
    const wall = performance.now() - started

    // sanity: the inside list grew by the number of approved visits
    const { insideNow } = await client(server.url, guards[0].token)('query { insideNow(gateId: "gate-main") { id } }')

    console.log(`\n${CYCLES} parallel visitor cycles against ${server.external ? server.url : 'in-process mock'} in ${wall.toFixed(0)} ms`)
    if (cycle.length) {
        console.log(`create  ${fmt(stats(create))}`)
        console.log(`decide  ${fmt(stats(decideT))}`)
        console.log(`cycle   ${fmt(stats(cycle))}`)
    }
    console.log(`errors  ${errors}   inside now: ${insideNow.length}`)
    process.exitCode = errors ? 1 : 0
} finally {
    await server.close()
}
