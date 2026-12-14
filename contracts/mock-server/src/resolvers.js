// GraphQL resolvers: thin layer over Store. Relations are resolved from ids,
// and per-viewer visibility (OTP, phone numbers) is applied here.

import { GraphQLScalarType } from 'graphql'

import { accessDenied, fail } from './store.js'
import { matchWhere, page, sortBy } from './where.js'

const passthrough = (name) => new GraphQLScalarType({
    name,
    serialize: (v) => v,
    parseValue: (v) => v,
    parseLiteral: (ast) => ast.value,
})

async function saveUpload (store, upload) {
    if (!upload) return null
    const file = await upload
    if (!file || typeof file.arrayBuffer !== 'function') return null
    const id = `file-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
    store.files.set(id, { id, mimetype: file.type || 'application/octet-stream', bytes: Buffer.from(await file.arrayBuffer()) })
    return id
}

/** Keystone's generated mutations need dv and sender (contract 2.0). */
function requireDvSender (data) {
    if (!data || data.dv !== 1 || !data.sender || data.sender.dv !== 1 || !data.sender.fingerprint) {
        fail('BAD_USER_INPUT', 'dv: 1 and sender: { dv: 1, fingerprint } are required')
    }
}

/** Fields a guard must not select (contract 2.0, "Field access"): Keystone refuses them. */
const guardDenied = (resolve) => (parent, args, ctx) => {
    if (ctx.session?.role === 'guard') accessDenied()
    return resolve(parent, args, ctx)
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

    // relations for Keystone where inputs (see where.js)
    const R = {}
    R.site = {}
    R.gate = { site: { map: store.sites, relations: R.site } }
    R.hostLocation = { site: { map: store.sites, relations: R.site } }
    R.regularVisitor = { site: { map: store.sites }, hostLocations: { map: store.hostLocations, many: true, relations: R.hostLocation } }
    R.visit = { gate: { map: store.gates, relations: R.gate }, hostLocation: { map: store.hostLocations, relations: R.hostLocation }, decidedBy: { map: store.hosts }, pass: { map: store.passes } }
    R.pass = { hostLocation: { map: store.hostLocations, relations: R.hostLocation }, issuedBy: { map: store.hosts } }
    R.attendance = { regularVisitor: { map: store.regularVisitors, relations: R.regularVisitor }, gate: { map: store.gates, relations: R.gate } }
    R.delivery = { hostLocation: { map: store.hostLocations, relations: R.hostLocation }, gate: { map: store.gates, relations: R.gate }, visit: { map: store.visits } }
    R.householdInvite = { hostLocation: { map: store.hostLocations, relations: R.hostLocation } }
    R.entryLog = { gate: { map: store.gates, relations: R.gate }, hostLocation: { map: store.hostLocations, relations: R.hostLocation }, exitGate: { map: store.gates, relations: R.gate } }

    const list = (rows, relations, { where, search, sortBy: order, first, skip } = {}, fallbackOrder) => {
        let out = rows.filter(r => matchWhere(r, where, relations))
        if (search) out = out.filter(r => JSON.stringify([r.name, r.visitorName, r.courier, r.personName]).toLowerCase().includes(search.toLowerCase()))
        return page(sortBy(out, order, fallbackOrder), { first, skip })
    }

    /** Store refusals inside generated mutations come back as Keystone access errors. */
    const asKeystone = (fn) => {
        try {
            return fn()
        } catch (err) {
            if (['FORBIDDEN', 'NOT_FOUND'].includes(err.extensions?.code)) accessDenied()
            throw err
        }
    }

    return {
        JSON: passthrough('JSON'),
        FileMeta: passthrough('FileMeta'),

        Site: {},
        Gate: { site: (g) => site(g, 'siteId') },
        GuardDevice: { gate: (d) => gate(d, 'gateId') },
        HostLocation: { site: (l) => site(l, 'siteId') },
        Host: {
            site: (h) => site(h, 'siteId'),
            hostLocation: (h) => loc(h, 'hostLocationId'),
            // guards reach phone numbers only through hostsForLocation (HostContact)
            phone: guardDenied((h) => h.phone),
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
            code: guardDenied((p) => p.code),
            qrToken: guardDenied((p) => p.qrToken),
        },
        RegularVisitor: {
            site: (r) => site(r, 'siteId'),
            photo: (r) => fileOf(r.photoId),
            hostLocations: (r) => r.hostLocationIds.map(id => store.hostLocations.get(id)).filter(Boolean),
            isInside: (r) => !!store.openAttendance(r.id),
            accessCode: guardDenied((r) => r.accessCode),
            qrToken: guardDenied((r) => r.qrToken),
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
            collectionOtp: guardDenied((d) => d.collectionOtp),
        },
        EntryLog: {
            gate: (e) => gate(e, 'gateId'),
            hostLocation: (e) => loc(e, 'hostLocationId'),
            exitGate: (e) => gate(e, 'exitGateId'),
        },
        HouseholdInvite: {
            hostLocation: (i) => loc(i, 'hostLocationId'),
            invitedBy: (i) => (i.invitedById ? (store.hosts.get(i.invitedById) || store.removedHosts.get(i.invitedById)) : null),
            status: (i) => store.refreshInvite(i).status,
            acceptedHost: (i) => (i.acceptedHostId ? (store.hosts.get(i.acceptedHostId) || store.removedHosts.get(i.acceptedHostId)) : null),
        },
        HouseholdMember: {},
        PilotMetrics: {},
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

            allVisits: (_, args, ctx) => list(visibleVisits(store.requireSession(ctx)), R.visit, args, 'createdAt_DESC'),
            Visit: (_, { where }, ctx) => {
                const v = visibleVisits(store.requireSession(ctx)).find(x => x.id === where.id)
                return v || accessDenied() // Keystone: a record you can't see is an access error
            },

            allPasses: (_, args, ctx) => {
                const locs = store.visibleLocationIds(store.requireSession(ctx))
                return list([...store.passes.values()].filter(p => locs.has(p.hostLocationId)), R.pass, args, 'createdAt_DESC')
            },
            Pass: (_, { where }, ctx) => {
                const s = store.requireSession(ctx)
                const p = store.passes.get(where.id)
                return p && store.canSeeLocation(s, p.hostLocationId) ? p : accessDenied()
            },

            allRegularVisitors: (_, args, ctx) => {
                const s = store.requireSession(ctx)
                const locs = store.visibleLocationIds(s)
                const rows = [...store.regularVisitors.values()].filter(r => r.siteId === s.siteId && r.hostLocationIds.some(l => locs.has(l)))
                return list(rows, R.regularVisitor, args, 'name_ASC')
            },
            allAttendances: (_, args, ctx) => {
                const locs = store.visibleLocationIds(store.requireSession(ctx))
                const rows = [...store.attendances.values()].filter(a => store.regularVisitors.get(a.regularVisitorId).hostLocationIds.some(l => locs.has(l)))
                return list(rows, R.attendance, args, 'inAt_DESC')
            },
            attendanceMonth: (_, args, ctx) => store.attendanceMonth(ctx, args),

            allDeliveries: (_, args, ctx) => {
                const locs = store.visibleLocationIds(store.requireSession(ctx))
                return list([...store.deliveries.values()].filter(d => locs.has(d.hostLocationId)), R.delivery, args, 'receivedAt_DESC')
            },

            allEntryLogs: (_, args, ctx) => {
                const s = store.requireSession(ctx)
                const locs = store.visibleLocationIds(s)
                let rows = [...store.entryLogs.values()].filter(e => store.gates.get(e.gateId).siteId === s.siteId)
                if (s.role === 'host') rows = rows.filter(e => e.hostLocationId && locs.has(e.hostLocationId))
                return list(rows, R.entryLog, args, 'inAt_DESC')
            },
            insideNow: (_, args, ctx) => store.insideNow(ctx, args),

            allHostLocations: (_, args, ctx) => {
                const locs = store.visibleLocationIds(store.requireSession(ctx))
                return list([...store.hostLocations.values()].filter(l => locs.has(l.id)), R.hostLocation, args, 'name_ASC')
            },
            // HostContact: only the fields the guard's call button needs
            hostsForLocation: (_, args, ctx) => store.hostsForLocation(ctx, args).map(h => ({
                id: h.id, name: h.name, phone: h.phone ?? null, escalationOrder: h.escalationOrder,
                receivesApprovals: h.receivesApprovals, isLocationHead: h.isLocationHead,
            })),

            offlineSnapshot: (_, args, ctx) => store.offlineSnapshot(ctx, args),

            // contract 2.1
            householdMembers: (_, args, ctx) => store.householdMembers(ctx, args),
            allHouseholdInvites: (_, args, ctx) => list(store.householdInvitesFor(ctx), R.householdInvite, args, 'createdAt_DESC'),
            pilotMetrics: (_, args, ctx) => store.pilotMetrics(ctx, args),
        },

        Mutation: {
            authenticateWithCondoToken: (_, { data }, ctx) => {
                const { token, session } = store.authenticateWithCondoToken(data, ctx.ip)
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
            // Keystone's generated mutations (contract 2.0): connect syntax, dv + sender, access errors
            createRegularVisitor: async (_, { data }, ctx) => {
                store.requireHost(ctx)
                requireDvSender(data)
                const photoId = await saveUpload(store, data.photo)
                const input = {
                    siteId: data.site?.connect?.id,
                    hostLocationIds: (data.hostLocations?.connect || []).map(c => c.id),
                    name: data.name, phone: data.phone, role: data.role, permitExpiresOn: data.permitExpiresOn, photoId,
                }
                const rv = asKeystone(() => store.createRegularVisitor(ctx, input))
                for (const k of ['entryAlertsEnabled', 'isActive']) if (data[k] !== undefined && data[k] !== null) rv[k] = data[k]
                return rv
            },
            updateRegularVisitor: async (_, { id, data }, ctx) => {
                store.requireHost(ctx)
                requireDvSender(data)
                const photoId = await saveUpload(store, data.photo)
                const input = { ...data, dv: undefined, sender: undefined, photo: undefined, site: undefined, hostLocations: undefined, photoId }
                if (data.hostLocations) {
                    const current = store.regularVisitors.get(id)?.hostLocationIds || []
                    const kept = data.hostLocations.disconnectAll ? [] : current.filter(l => !(data.hostLocations.disconnect || []).some(d => d.id === l))
                    input.hostLocationIds = [...new Set([...kept, ...(data.hostLocations.connect || []).map(c => c.id)])]
                }
                return asKeystone(() => store.updateRegularVisitor(ctx, id, input))
            },
            collectDelivery: (_, { data }, ctx) => store.collectDelivery(ctx, data),

            // contract 2.1
            inviteHouseholdMember: (_, { data }, ctx) => store.inviteHouseholdMember(ctx, data),
            revokeHouseholdInvite: (_, { data }, ctx) => store.revokeHouseholdInvite(ctx, data),
            removeHouseholdMember: (_, { data }, ctx) => store.removeHouseholdMember(ctx, data),
            updateHouseholdMember: (_, { data }, ctx) => store.updateHouseholdMember(ctx, data),
            regenerateCollectionOtp: (_, { data }, ctx) => store.regenerateCollectionOtp(ctx, data),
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
