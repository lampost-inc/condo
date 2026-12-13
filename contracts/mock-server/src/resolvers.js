// GraphQL resolvers: thin layer over Store. Relations are resolved from ids,
// and per-viewer visibility (OTP, phone numbers) is applied here.

import { GraphQLScalarType } from 'graphql'

const passthrough = (name) => new GraphQLScalarType({
    name,
    serialize: (v) => v,
    parseValue: (v) => v,
    parseLiteral: (ast) => ast.value,
})

const page = (rows, { first, skip } = {}) => {
    const start = skip || 0
    return first ? rows.slice(start, start + first) : rows.slice(start)
}

const sortRows = (rows, sortBy, fallback = 'createdAt_DESC') => {
    const [field, dir] = ((sortBy && sortBy[0]) || fallback).split('_')
    return [...rows].sort((a, b) => {
        const x = a[field] ?? ''
        const y = b[field] ?? ''
        return dir === 'ASC' ? String(x).localeCompare(String(y)) : String(y).localeCompare(String(x))
    })
}

async function saveUpload (store, upload) {
    if (!upload) return null
    const file = await upload
    if (!file || typeof file.arrayBuffer !== 'function') return null
    const id = `file-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
    store.files.set(id, { id, mimetype: file.type || 'application/octet-stream', bytes: Buffer.from(await file.arrayBuffer()) })
    return id
}

export function makeResolvers (store, baseUrl) {
    const fileOf = (id) => {
        if (!id) return null
        const f = store.files.get(id)
        return f ? { id, publicUrl: `${baseUrl()}/__files/${id}`, mimetype: f.mimetype } : null
    }
    const byId = (map) => (parent, key) => (parent[key] ? map.get(parent[key]) : null)
    const site = byId(store.sites)
    const gate = byId(store.gates)
    const loc = byId(store.hostLocations)
    const host = byId(store.hosts)

    const visibleVisits = (s) => {
        const locs = store.visibleLocationIds(s)
        return [...store.visits.values()].filter(v => locs.has(v.hostLocationId))
    }

    return {
        DateTime: passthrough('DateTime'),
        Date: passthrough('Date'),
        Time: passthrough('Time'),
        JSON: passthrough('JSON'),

        Site: {},
        Gate: { site: (g) => site(g, 'siteId') },
        GuardDevice: { gate: (d) => gate(d, 'gateId') },
        HostLocation: { site: (l) => site(l, 'siteId') },
        Host: {
            site: (h) => site(h, 'siteId'),
            hostLocation: (h) => loc(h, 'hostLocationId'),
            phone: (h, _, ctx) => (ctx.session?.role === 'guard' ? (h.__guardMayCall ? h.phone : null) : h.phone),
        },
        Visit: {
            gate: (v) => gate(v, 'gateId'),
            hostLocation: (v) => loc(v, 'hostLocationId'),
            photo: (v) => fileOf(v.photoId),
            decidedBy: (v) => host(v, 'decidedById'),
            createdByDevice: (v) => (v.createdByDeviceId ? store.guardDevices.get(v.createdByDeviceId) : null),
            pass: (v) => (v.passId ? store.passes.get(v.passId) : null),
        },
        Pass: {
            hostLocation: (p) => loc(p, 'hostLocationId'),
            issuedBy: (p) => host(p, 'issuedById'),
            shareText: (p) => store.shareText(p),
        },
        RegularVisitor: {
            site: (r) => site(r, 'siteId'),
            photo: (r) => fileOf(r.photoId),
            hostLocations: (r) => r.hostLocationIds.map(id => store.hostLocations.get(id)).filter(Boolean),
            isInside: (r) => !!store.openAttendance(r.id),
        },
        Attendance: {
            regularVisitor: (a) => store.regularVisitors.get(a.regularVisitorId),
            gate: (a) => gate(a, 'gateId'),
        },
        Delivery: {
            hostLocation: (d) => loc(d, 'hostLocationId'),
            gate: (d) => gate(d, 'gateId'),
            photo: (d) => fileOf(d.photoId),
            visit: (d) => (d.visitId ? store.visits.get(d.visitId) : null),
            collectionOtp: (d, _, ctx) => (ctx.session && ctx.session.role !== 'guard' ? d.collectionOtp : null),
        },
        EntryLog: {
            gate: (e) => gate(e, 'gateId'),
            hostLocation: (e) => loc(e, 'hostLocationId'),
            exitGate: (e) => gate(e, 'exitGateId'),
        },
        OfflineSnapshot: {},
        AttendanceMonth: {},
        Me: {},

        Query: {
            me: (_, __, ctx) => {
                const s = ctx.session
                if (!s) return null
                const hosts = s.hostIds.map(id => store.hosts.get(id)).filter(Boolean)
                return {
                    role: s.role, name: s.name, phone: hosts[0]?.phone || null, hosts,
                    guardDevice: s.guardDeviceId ? store.guardDevices.get(s.guardDeviceId) : null,
                    site: store.sites.get(s.siteId) || null,
                }
            },

            allVisits: (_, { where = {}, first, skip, sortBy }, ctx) => {
                const s = store.requireSession(ctx)
                let rows = visibleVisits(s)
                if (where.gate) rows = rows.filter(v => v.gateId === where.gate.id)
                if (where.hostLocation) rows = rows.filter(v => v.hostLocationId === where.hostLocation.id)
                if (where.status) rows = rows.filter(v => v.status === where.status)
                if (where.status_in) rows = rows.filter(v => where.status_in.includes(v.status))
                if (where.createdAt_gte) rows = rows.filter(v => v.createdAt >= new Date(where.createdAt_gte).toISOString())
                if (where.createdAt_lte) rows = rows.filter(v => v.createdAt <= new Date(where.createdAt_lte).toISOString())
                return page(sortRows(rows, sortBy), { first, skip })
            },
            Visit: (_, { where }, ctx) => {
                const s = store.requireSession(ctx)
                return visibleVisits(s).find(v => v.id === where.id) || null
            },

            allPasses: (_, { where = {}, first, skip }, ctx) => {
                const s = store.requireSession(ctx)
                const locs = store.visibleLocationIds(s)
                let rows = [...store.passes.values()].filter(p => locs.has(p.hostLocationId))
                if (where.hostLocation) rows = rows.filter(p => p.hostLocationId === where.hostLocation.id)
                if (where.isRevoked !== undefined && where.isRevoked !== null) rows = rows.filter(p => p.isRevoked === where.isRevoked)
                if (where.validTo_gte) rows = rows.filter(p => p.validTo >= new Date(where.validTo_gte).toISOString())
                return page(sortRows(rows), { first, skip })
            },
            Pass: (_, { where }, ctx) => {
                const s = store.requireSession(ctx)
                const p = store.passes.get(where.id)
                return p && store.canSeeLocation(s, p.hostLocationId) ? p : null
            },

            allRegularVisitors: (_, { where = {}, first, skip }, ctx) => {
                const s = store.requireSession(ctx)
                const locs = store.visibleLocationIds(s)
                let rows = [...store.regularVisitors.values()].filter(r => r.siteId === s.siteId && r.hostLocationIds.some(l => locs.has(l)))
                if (where.hostLocations_some) rows = rows.filter(r => r.hostLocationIds.includes(where.hostLocations_some.id))
                if (where.isActive !== undefined && where.isActive !== null) rows = rows.filter(r => r.isActive === where.isActive)
                return page(rows.sort((a, b) => a.name.localeCompare(b.name)), { first, skip })
            },
            allAttendances: (_, { where = {}, first, skip }, ctx) => {
                const s = store.requireSession(ctx)
                const locs = store.visibleLocationIds(s)
                let rows = [...store.attendances.values()].filter(a => store.regularVisitors.get(a.regularVisitorId).hostLocationIds.some(l => locs.has(l)))
                if (where?.regularVisitor?.id) rows = rows.filter(a => a.regularVisitorId === where.regularVisitor.id)
                if (where?.gate?.id) rows = rows.filter(a => a.gateId === where.gate.id)
                return page(rows.sort((a, b) => b.inAt.localeCompare(a.inAt)), { first, skip })
            },
            attendanceMonth: (_, args, ctx) => store.attendanceMonth(ctx, args),

            allDeliveries: (_, { where = {}, first, skip }, ctx) => {
                const s = store.requireSession(ctx)
                const locs = store.visibleLocationIds(s)
                let rows = [...store.deliveries.values()].filter(d => locs.has(d.hostLocationId))
                if (where.hostLocation) rows = rows.filter(d => d.hostLocationId === where.hostLocation.id)
                if (where.gate) rows = rows.filter(d => d.gateId === where.gate.id)
                if (where.status) rows = rows.filter(d => d.status === where.status)
                if (where.status_in) rows = rows.filter(d => where.status_in.includes(d.status))
                return page(rows.sort((a, b) => b.receivedAt.localeCompare(a.receivedAt)), { first, skip })
            },

            allEntryLogs: (_, { where = {}, first, skip }, ctx) => {
                const s = store.requireSession(ctx)
                const locs = store.visibleLocationIds(s)
                let rows = [...store.entryLogs.values()].filter(e => store.gates.get(e.gateId).siteId === s.siteId)
                if (s.role === 'host') rows = rows.filter(e => e.hostLocationId && locs.has(e.hostLocationId))
                if (where.gate) rows = rows.filter(e => e.gateId === where.gate.id)
                if (where.hostLocation) rows = rows.filter(e => e.hostLocationId === where.hostLocation.id)
                if (where.kind) rows = rows.filter(e => e.kind === where.kind)
                if (where.outAt_is_null === true) rows = rows.filter(e => !e.outAt)
                if (where.outAt_is_null === false) rows = rows.filter(e => !!e.outAt)
                if (where.inAt_gte) rows = rows.filter(e => e.inAt >= new Date(where.inAt_gte).toISOString())
                return page(rows.sort((a, b) => b.inAt.localeCompare(a.inAt)), { first, skip })
            },
            insideNow: (_, args, ctx) => store.insideNow(ctx, args),

            allHostLocations: (_, { siteId, search, first }, ctx) => {
                const s = store.requireSession(ctx)
                if (siteId !== s.siteId) return []
                const locs = store.visibleLocationIds(s)
                const q = (search || '').toLowerCase().replace(/[\s-]/g, '')
                let rows = [...store.hostLocations.values()].filter(l => l.siteId === siteId && locs.has(l.id))
                if (q) rows = rows.filter(l => l.name.toLowerCase().replace(/[\s-]/g, '').includes(q))
                rows.sort((a, b) => a.name.localeCompare(b.name, 'en', { numeric: true }))
                return first ? rows.slice(0, first) : rows
            },
            hostsForLocation: (_, args, ctx) => store.hostsForLocation(ctx, args)
                .map(h => (ctx.session?.role === 'guard' && h.phone ? { ...h, __guardMayCall: true } : h)),

            offlineSnapshot: (_, args, ctx) => store.offlineSnapshot(ctx, args),
        },

        Mutation: {
            authenticateWithCondoToken: (_, { data }) => {
                const { token, session } = store.authenticateWithCondoToken(data)
                return { token, me: meOf(store, session) }
            },
            guardDutyLogin: (_, { data }) => {
                const { token, session } = store.guardDutyLogin(data)
                return { token, me: meOf(store, session) }
            },
            registerPushDevice: (_, { data }, ctx) => store.registerPushDevice(ctx, data),

            createVisitRequest: async (_, { data }, ctx) => {
                store.requireGuard(ctx)
                const photoId = await saveUpload(store, data.photo)
                return store.createVisitRequest(ctx, { ...data, photo: undefined, photoId })
            },
            cancelVisitRequest: (_, { data }, ctx) => store.cancelVisitRequest(ctx, data),
            verifyPass: (_, { data }, ctx) => store.verifyPass(ctx, data),
            checkInRegularVisitor: (_, { data }, ctx) => store.checkInRegularVisitor(ctx, data),
            checkOutRegularVisitor: (_, { data }, ctx) => store.checkOutRegularVisitor(ctx, data),
            logDelivery: async (_, { data }, ctx) => {
                store.requireGuard(ctx)
                const photoId = await saveUpload(store, data.photo)
                return store.logDelivery(ctx, { ...data, photo: undefined, photoId })
            },
            markExit: (_, { data }, ctx) => store.markExit(ctx, data),

            decideVisitRequest: (_, { data }, ctx) => store.decideVisitRequest(ctx, data),
            createGuestPass: (_, { data }, ctx) => store.createGuestPass(ctx, data),
            revokeGuestPass: (_, { data }, ctx) => store.revokeGuestPass(ctx, data),
            createRegularVisitor: async (_, { data }, ctx) => {
                store.requireHost(ctx)
                const photoId = await saveUpload(store, data.photo)
                return store.createRegularVisitor(ctx, { ...data, photo: undefined, photoId })
            },
            updateRegularVisitor: async (_, { id, data }, ctx) => {
                store.requireHost(ctx)
                const photoId = await saveUpload(store, data.photo)
                return store.updateRegularVisitor(ctx, id, { ...data, photo: undefined, photoId })
            },
            collectDelivery: (_, { data }, ctx) => store.collectDelivery(ctx, data),
        },
    }
}

function meOf (store, s) {
    const hosts = s.hostIds.map(id => store.hosts.get(id)).filter(Boolean)
    return {
        role: s.role, name: s.name, phone: hosts[0]?.phone || null, hosts,
        guardDevice: s.guardDeviceId ? store.guardDevices.get(s.guardDeviceId) : null,
        site: store.sites.get(s.siteId) || null,
    }
}
