// Mock Gate service (contract 2.0): GraphQL at /admin/api (and /graphql), live events at /ws, test controls at /__control.
//
//   PORT=4100 SEED=society|factory AUTO_APPROVE_MS=0 ESCALATION_TIMEOUT_SEC=<override> GUARD_PIN=1234 node src/server.js

import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { makeExecutableSchema } from '@graphql-tools/schema'
import { GraphQLScalarType } from 'graphql'
import { createYoga } from 'graphql-yoga'
import { WebSocketServer } from 'ws'

import { makeResolvers } from './resolvers.js'
import { Store } from './store.js'

const here = dirname(fileURLToPath(import.meta.url))
const contractSdl = readFileSync(join(here, '../../schema.graphql'), 'utf8')
// Contract 2.1 (CHANGES-2.1.md): until the regenerated contract carries the additions, serve them from schema-2.1.graphql.
const has21 = /\bpilotMetrics\s*\(/.test(contractSdl)
const typeDefs = has21 ? contractSdl : [contractSdl, readFileSync(join(here, 'schema-2.1.graphql'), 'utf8')]

/** LIMITS='{"authPerWindow":1000}' overrides contract 2.1's abuse limits (demos, load tests). */
const envLimits = () => { try { return process.env.LIMITS ? JSON.parse(process.env.LIMITS) : undefined } catch { return undefined } }

export function startMockServer ({
    port = Number(process.env.PORT || 4100),
    seed = process.env.SEED || 'society',
    autoApproveMs = Number(process.env.AUTO_APPROVE_MS || 0),
    escalationTimeoutSec = process.env.ESCALATION_TIMEOUT_SEC,
    guardPin = process.env.GUARD_PIN || '1234',
    quiet = !!process.env.QUIET,
    limits = envLimits(),
} = {}) {
    const clients = new Set()
    let baseUrl = `http://localhost:${port}`

    const bus = (event) => {
        for (const c of clients) {
            if (!c.session || c.ws.readyState !== 1) continue
            if (!deliverTo(store, c.session, event)) continue
            c.ws.send(JSON.stringify({ type: event.type, at: event.at, data: eventJson(store, event.type, event.data, c.session.role) }))
        }
    }
    const push = (entry) => {
        if (!quiet) console.log(`[push] ${entry.kind} -> ${entry.condoUserIds.join(',') || '(nobody)'}: ${entry.title}`)
    }
    const store = new Store({ preset: seed, autoApproveMs, escalationTimeoutSec, guardPin, bus, push, limits })

    const resolvers = makeResolvers(store, () => baseUrl)
    resolvers.Upload = new GraphQLScalarType({ name: 'Upload', serialize: v => v, parseValue: v => v, parseLiteral: () => null })
    const schema = makeExecutableSchema({ typeDefs, resolvers })

    const yoga = createYoga({
        schema,
        graphqlEndpoint: '/graphql',
        maskedErrors: false,
        logging: quiet ? false : 'info',
        context: ({ request, req }) => {
            const auth = request.headers.get('authorization') || ''
            const token = auth.replace(/^Bearer\s+/i, '').trim()
            const forwarded = (request.headers.get('x-forwarded-for') || '').split(',')[0].trim()
            return { session: store.session(token), ip: forwarded || req?.socket?.remoteAddress || 'local' }
        },
    })

    const json = (res, status, body) => {
        res.writeHead(status, { 'content-type': 'application/json', 'access-control-allow-origin': '*' })
        res.end(JSON.stringify(body))
    }

    const server = createServer((req, res) => {
        const url = new URL(req.url, baseUrl)
        if (url.pathname === '/health') return json(res, 200, { ok: true, seed, contractVersion: 2.1 })
        if (url.pathname.startsWith('/__files/')) {
            const f = store.files.get(url.pathname.slice('/__files/'.length))
            if (!f) return json(res, 404, { error: 'not found' })
            res.writeHead(200, { 'content-type': f.mimetype })
            return res.end(f.bytes)
        }
        if (url.pathname.startsWith('/__control/')) {
            if (req.method === 'OPTIONS') { res.writeHead(204, { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'GET,POST' }); return res.end() }
            try {
                if (url.pathname === '/__control/reset' && req.method === 'POST') { store.reset(); return json(res, 200, { ok: true }) }
                const m = /^\/__control\/escalate\/(.+)$/.exec(url.pathname)
                if (m && req.method === 'POST') {
                    const v = store.escalate(decodeURIComponent(m[1]))
                    return json(res, 200, { ok: true, status: v.status, escalationLevel: v.escalationLevel })
                }
                if (url.pathname === '/__control/pushes') return json(res, 200, store.pushLog)
                // contract 2.1 controls
                if (url.pathname === '/__control/limits/reset' && req.method === 'POST') { store.resetLimits(); return json(res, 200, { ok: true }) }
                if (url.pathname === '/__control/housekeeping' && req.method === 'POST') {
                    const days = Number(url.searchParams.get('aheadDays') || 0)
                    return json(res, 200, { ok: true, purged: store.housekeeping(Date.now() + days * 24 * 3600 * 1000) })
                }
                const exp = /^\/__control\/expire-invite\/(.+)$/.exec(url.pathname)
                if (exp && req.method === 'POST') {
                    const inv = store.invites.get(decodeURIComponent(exp[1]))
                    if (!inv) return json(res, 404, { error: 'no such invite' })
                    inv.expiresAt = new Date(Date.now() - 1000).toISOString()
                    return json(res, 200, { ok: true, status: store.refreshInvite(inv).status })
                }
                if (url.pathname === '/__control/state') {
                    return json(res, 200, {
                        seed, visits: store.visits.size, passes: store.passes.size, deliveries: store.deliveries.size,
                        entryLogs: store.entryLogs.size, attendances: store.attendances.size, sockets: clients.size,
                    })
                }
                return json(res, 404, { error: 'unknown control' })
            } catch (err) {
                return json(res, 400, { error: err.message })
            }
        }
        // contract 2.0: the real service serves GraphQL at /admin/api; /graphql stays for 1.x clients
        if (url.pathname === '/admin/api') req.url = `/graphql${url.search}`
        return yoga(req, res)
    })

    const wss = new WebSocketServer({ noServer: true })
    server.on('upgrade', (req, socket, head) => {
        if (new URL(req.url, baseUrl).pathname !== '/ws') return socket.destroy()
        wss.handleUpgrade(req, socket, head, (ws) => {
            const client = { ws, session: null }
            clients.add(client)
            const authTimer = setTimeout(() => { if (!client.session) ws.close(4401, 'auth timeout') }, 10000)
            ws.on('message', (raw) => {
                let msg
                try { msg = JSON.parse(raw.toString()) } catch { return }
                if (msg.type === 'auth') {
                    const s = store.session(msg.token)
                    if (!s) return ws.close(4401, 'bad token')
                    client.session = s
                    clearTimeout(authTimer)
                    ws.send(JSON.stringify({ type: 'ready', role: s.role === 'guard' ? 'guard' : 'host' }))
                } else if (msg.type === 'ping') {
                    ws.send(JSON.stringify({ type: 'pong', at: new Date().toISOString() }))
                }
            })
            ws.on('close', () => { clearTimeout(authTimer); clients.delete(client) })
        })
    })

    return new Promise((resolve) => {
        server.listen(port, () => {
            const actual = server.address().port
            baseUrl = `http://localhost:${actual}`
            if (!quiet) console.log(`Mock Gate service (${seed}) on ${baseUrl}/admin/api  ws://localhost:${actual}/ws`)
            resolve({
                url: baseUrl, port: actual, store,
                close: () => new Promise(r => { for (const c of clients) c.ws.terminate(); wss.close(); server.close(() => r()) }),
            })
        })
    })
}

function deliverTo (store, s, e) {
    if (s.siteId !== e.siteId) return false
    if (s.role === 'site_admin') return true
    if (s.role === 'guard') return e.toGuards
    if (!e.toHosts) return false
    // hosts get events for their own locations only (escalations included: the whole household sees the state)
    return s.hostIds.some(id => e.hostLocationIds.includes(store.hosts.get(id)?.hostLocationId))
}

const ref = (row) => (row ? { id: row.id, name: row.name ?? row.visitorName } : null)

function visitJson (store, v) {
    return {
        id: v.id, gate: ref(store.gates.get(v.gateId)), hostLocation: ref(store.hostLocations.get(v.hostLocationId)),
        visitorName: v.visitorName, visitorPhone: v.visitorPhone, purpose: v.purpose, note: v.note, status: v.status,
        escalationLevel: v.escalationLevel, nextEscalationAt: v.nextEscalationAt,
        decidedBy: ref(store.hosts.get(v.decidedById)), decidedAt: v.decidedAt, pass: v.passId ? { id: v.passId } : null,
        clientRequestId: v.clientRequestId, createdAt: v.createdAt, updatedAt: v.updatedAt,
    }
}

function eventJson (store, type, d, role) {
    switch (type) {
    case 'visit.created':
    case 'visit.updated':
        return visitJson(store, d)
    case 'visit.escalated':
        return { visit: visitJson(store, d.visit), level: d.level, hostIds: d.hostIds }
    case 'delivery.updated':
        return {
            id: d.id, hostLocation: ref(store.hostLocations.get(d.hostLocationId)), gate: ref(store.gates.get(d.gateId)),
            courier: d.courier, note: d.note, status: d.status, visit: d.visitId ? { id: d.visitId } : null,
            receivedAt: d.receivedAt, collectedAt: d.collectedAt, collectionOtp: role === 'guard' ? null : d.collectionOtp,
        }
    case 'entry.created':
    case 'entry.exited':
        return {
            id: d.id, gate: ref(store.gates.get(d.gateId)), kind: d.kind, sourceId: d.sourceId, personName: d.personName,
            hostLocation: ref(store.hostLocations.get(d.hostLocationId)), inAt: d.inAt, outAt: d.outAt, exitGate: ref(store.gates.get(d.exitGateId)),
        }
    case 'attendance.updated':
        return { id: d.id, regularVisitor: d.regularVisitor, gate: ref(store.gates.get(d.gateId)), inAt: d.inAt, outAt: d.outAt }
    default:
        return d
    }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
    startMockServer()
}
