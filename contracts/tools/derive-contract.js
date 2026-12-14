// Derives contracts/schema.graphql (contract 2.x) from the real Gate service schema.
//
// The contract is a strict SUBSET of apps/gate/schema.graphql: the same type names,
// argument and field types, keeping only what clients use. Any document that validates
// against the contract therefore validates against the real server too.
//
//   node contracts/tools/derive-contract.js [path/to/real/schema.graphql] > contracts/schema.graphql
//
// Re-run after server schema changes (`yarn workspace @app/gate maketypes:gate` first).
const fs = require('fs')
const path = require('path')

const {
    buildSchema, printType, isObjectType, isInputObjectType, isEnumType, isScalarType,
    getNamedType, GraphQLObjectType, GraphQLInputObjectType, GraphQLSchema, printSchema, isSpecifiedScalarType,
} = require('graphql')

const realPath = process.argv[2] || path.join(__dirname, '../../apps/gate/schema.graphql')
const real = buildSchema(fs.readFileSync(realPath, 'utf8'))

const QUERIES = ['me', 'allVisits', 'Visit', 'allPasses', 'Pass', 'allRegularVisitors', 'allAttendances',
    'attendanceMonth', 'allDeliveries', 'allEntryLogs', 'insideNow', 'allHostLocations', 'hostsForLocation',
    'offlineSnapshot', 'householdMembers', 'allHouseholdInvites', 'pilotMetrics']
const MUTATIONS = ['authenticateWithCondoToken', 'guardDutyLogin', 'registerPushDevice',
    'createVisitRequest', 'cancelVisitRequest', 'verifyPass', 'checkInRegularVisitor', 'checkOutRegularVisitor',
    'logDelivery', 'markExit', 'decideVisitRequest', 'createGuestPass', 'revokeGuestPass',
    'createRegularVisitor', 'updateRegularVisitor', 'collectDelivery',
    'inviteHouseholdMember', 'revokeHouseholdInvite', 'removeHouseholdMember', 'updateHouseholdMember', 'regenerateCollectionOtp']

const META = ['id', 'createdAt', 'updatedAt']
// Output types: fields kept. '*' keeps every field of a custom (non-Keystone) type.
const OUT = {
    Me: '*', AuthResult: '*', VerifyPassResult: '*', CheckInResult: '*', OfflineSnapshot: '*', OfflinePass: '*',
    OfflineRegularVisitor: '*', AttendanceMonth: '*', AttendanceDay: '*', HostContact: '*',
    HouseholdMember: '*', PilotMetrics: '*',
    HouseholdInvite: [...META, 'hostLocation', 'invitedName', 'invitedPhone', 'relation', 'receivesApprovals', 'status', 'invitedBy', 'expiresAt', 'acceptedAt', 'acceptedHost'],
    File: ['id', 'publicUrl', 'mimetype', 'originalFilename'],
    Site: [...META, 'name', 'siteType', 'condoOrganizationId', 'condoPropertyId', 'timezone', 'approvalTimeoutSec', 'maxEscalationLevel', 'visitorDataRetentionDays', 'isAdministeredByMe'],
    Gate: [...META, 'site', 'name', 'isActive'],
    GuardDevice: [...META, 'gate', 'deviceId', 'label', 'onDutyGuardName', 'lastSeenAt'],
    HostLocation: [...META, 'site', 'name', 'condoPropertyId', 'condoUnitName', 'condoUnitType'],
    Host: [...META, 'site', 'hostLocation', 'name', 'phone', 'condoUserId', 'escalationOrder', 'receivesApprovals', 'isLocationHead', 'deletedAt'],
    Visit: [...META, 'gate', 'hostLocation', 'visitorName', 'visitorPhone', 'photo', 'purpose', 'note', 'status', 'escalationLevel', 'nextEscalationAt', 'decidedBy', 'decidedAt', 'createdByDevice', 'pass', 'clientRequestId'],
    Pass: [...META, 'hostLocation', 'issuedBy', 'visitorName', 'visitorPhone', 'kind', 'code', 'qrToken', 'validFrom', 'validTo', 'recurrence', 'maxUses', 'uses', 'isRevoked', 'shareText'],
    RegularVisitor: [...META, 'site', 'name', 'phone', 'photo', 'role', 'hostLocations', 'accessCode', 'qrToken', 'permitExpiresOn', 'entryAlertsEnabled', 'isActive', 'isInside'],
    Attendance: [...META, 'regularVisitor', 'gate', 'inAt', 'outAt'],
    Delivery: [...META, 'hostLocation', 'gate', 'courier', 'note', 'photo', 'status', 'visit', 'receivedAt', 'collectedAt', 'collectionOtp', 'clientRequestId'],
    EntryLog: [...META, 'site', 'gate', 'kind', 'sourceId', 'personName', 'hostLocation', 'inAt', 'outAt', 'exitGate', 'exitClientRequestId'],
    PushDevice: [...META, 'token', 'platform', 'app'],
}
// Input types: fields kept. '*' keeps every field (custom service inputs).
const IN = {
    AuthenticateWithCondoTokenInput: '*', GuardDutyLoginInput: '*', RegisterPushDeviceInput: '*',
    CreateVisitRequestInput: '*', DecideVisitRequestInput: '*', CancelVisitRequestInput: '*',
    CreateGuestPassInput: '*', RevokeGuestPassInput: '*', VerifyPassInput: '*', RegularVisitorCodeInput: '*',
    LogDeliveryInput: '*', CollectDeliveryInput: '*', MarkExitInput: '*', PassRecurrenceInput: '*',
    SenderFieldInput: '*',
    InviteHouseholdMemberInput: '*', RevokeHouseholdInviteInput: '*', RemoveHouseholdMemberInput: '*', UpdateHouseholdMemberInput: '*',
    RegenerateCollectionOtpInput: '*',
    HouseholdInviteWhereInput: ['AND', 'OR', 'id', 'id_in', 'hostLocation', 'status', 'status_in', 'invitedPhone'],
    VisitWhereInput: ['AND', 'OR', 'id', 'id_in', 'gate', 'hostLocation', 'status', 'status_in', 'createdAt_gte', 'createdAt_lte'],
    VisitWhereUniqueInput: ['id'],
    PassWhereInput: ['AND', 'OR', 'id', 'id_in', 'hostLocation', 'isRevoked', 'validTo_gte'],
    PassWhereUniqueInput: ['id'],
    RegularVisitorWhereInput: ['AND', 'OR', 'id', 'id_in', 'site', 'hostLocations_some', 'isActive'],
    AttendanceWhereInput: ['AND', 'OR', 'id', 'regularVisitor', 'gate', 'inAt_gte', 'inAt_lte', 'outAt'],
    DeliveryWhereInput: ['AND', 'OR', 'id', 'id_in', 'hostLocation', 'gate', 'status', 'status_in'],
    EntryLogWhereInput: ['AND', 'OR', 'id', 'site', 'gate', 'hostLocation', 'kind', 'outAt', 'inAt_gte'],
    HostLocationWhereInput: ['AND', 'OR', 'id', 'id_in', 'site', 'name', 'name_contains_i'],
    GateWhereInput: ['id', 'site'],
    SiteWhereInput: ['id'],
    SiteWhereUniqueInput: ['id'],
    HostLocationWhereUniqueInput: ['id'],
    RegularVisitorCreateInput: ['dv', 'sender', 'site', 'name', 'phone', 'photo', 'role', 'hostLocations', 'permitExpiresOn', 'entryAlertsEnabled', 'isActive'],
    RegularVisitorUpdateInput: ['dv', 'sender', 'name', 'phone', 'photo', 'role', 'hostLocations', 'permitExpiresOn', 'entryAlertsEnabled', 'isActive'],
    SiteRelateToOneInput: ['connect'],
    HostLocationRelateToManyInput: ['connect', 'disconnect', 'disconnectAll'],
}

const kept = new Map()      // typeName -> GraphQLNamedType (rebuilt)
const queue = []
const errors = []
const want = (t) => { const n = getNamedType(t); if (!kept.has(n.name) && !queue.includes(n.name)) queue.push(n.name) }

function pick (allFields, spec, typeName) {
    const names = spec === '*' ? Object.keys(allFields) : spec
    const out = {}
    for (const f of names) {
        if (!allFields[f]) { errors.push(`${typeName}.${f} is not in the real schema`); continue }
        out[f] = allFields[f]
    }
    return out
}

function objConfig (type, fieldMap) {
    const fields = {}
    for (const [name, f] of Object.entries(fieldMap)) {
        want(f.type); f.args.forEach(a => want(a.type))
        fields[name] = { type: f.type, description: f.description, args: Object.fromEntries(f.args.map(a => [a.name, { type: a.type, description: a.description }])) }
    }
    return fields
}

function root (type, names) {
    const all = type.getFields()
    return pick(all, names, type.name)
}

// Walk
const qFields = root(real.getQueryType(), QUERIES)
const mFields = root(real.getMutationType(), MUTATIONS)
Object.values(qFields).concat(Object.values(mFields)).forEach(f => { want(f.type); f.args.forEach(a => want(a.type)) })

const specs = {}
while (queue.length) {
    const name = queue.shift()
    const t = real.getType(name)
    if (isScalarType(t) || isEnumType(t)) { kept.set(name, t); continue }
    if (isObjectType(t)) {
        if (!OUT[name]) { errors.push(`no OUT spec for reached object type ${name}`); kept.set(name, null); continue }
        const fm = pick(t.getFields(), OUT[name], name)
        Object.values(fm).forEach(f => { want(f.type); f.args.forEach(a => want(a.type)) })
        specs[name] = fm; kept.set(name, 'obj'); continue
    }
    if (isInputObjectType(t)) {
        if (!IN[name]) { errors.push(`no IN spec for reached input type ${name}`); kept.set(name, null); continue }
        const fm = pick(t.getFields(), IN[name], name)
        Object.values(fm).forEach(f => want(f.type))
        specs[name] = fm; kept.set(name, 'in'); continue
    }
    errors.push(`unsupported kind for ${name}`)
}
if (errors.length) { console.error(errors.join('\n')); process.exit(1) }

// Print: rebuild as SDL text by printing each real type and dropping fields not kept.
function printObj (name, kind) {
    const t = real.getType(name)
    const fm = specs[name]
    const lines = []
    if (t.description) lines.push(`"""${t.description}"""`)
    lines.push(`${kind} ${name} {`)
    for (const [fname, f] of Object.entries(fm)) {
        if (f.description && !/This virtual field/.test(f.description)) lines.push(`  """${f.description.replace(/"""/g, '\'\'\'')}"""`)
        const args = kind === 'type' && f.args.length ? `(${f.args.map(a => `${a.name}: ${a.type}`).join(', ')})` : ''
        lines.push(`  ${fname}${args}: ${f.type}`)
    }
    lines.push('}')
    return lines.join('\n')
}

const out = []
out.push(fs.readFileSync(path.join(__dirname, 'header.graphql'), 'utf8').trimEnd())
const order = [...kept.keys()].sort()
for (const n of order.filter(n => isScalarType(real.getType(n)) && !isSpecifiedScalarType(real.getType(n)))) out.push(`scalar ${n}`)
for (const n of order.filter(n => isEnumType(real.getType(n)))) out.push(printType(real.getType(n)))
for (const n of order.filter(n => kept.get(n) === 'obj')) out.push(printObj(n, 'type'))
for (const n of order.filter(n => kept.get(n) === 'in')) out.push(printObj(n, 'input'))
const printRoot = (name, fm) => [`type ${name} {`, ...Object.entries(fm).map(([n, f]) => `  ${n}${f.args.length ? `(${f.args.map(a => `${a.name}: ${a.type}`).join(', ')})` : ''}: ${f.type}`), '}'].join('\n')
out.push(printRoot('Query', qFields))
out.push(printRoot('Mutation', mFields))
const sdl = out.join('\n\n') + '\n'
buildSchema(sdl)   // must be valid on its own
process.stdout.write(sdl)
