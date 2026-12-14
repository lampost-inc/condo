/**
 * Test helpers for the gate domain: list utils, fixtures, and wrappers for the custom operations.
 * Please, don't remove `AUTOGENERATE MARKER`s
 */
const { faker } = require('@faker-js/faker')

const { generateGQLTestUtils, throwIfError } = require('@open-condo/codegen/generate.test.utils')
const { makeClient, catchErrorFrom } = require('@open-condo/keystone/test.utils')

const {
    Site: SiteGQL, Gate: GateGQL, GuardDevice: GuardDeviceGQL, HostLocation: HostLocationGQL, Host: HostGQL,
    Visit: VisitGQL, Pass: PassGQL, RegularVisitor: RegularVisitorGQL, Attendance: AttendanceGQL,
    Delivery: DeliveryGQL, EntryLog: EntryLogGQL, PushDevice: PushDeviceGQL, GuardPin: GuardPinGQL, SiteAdmin: SiteAdminGQL,
    AUTHENTICATE_WITH_CONDO_TOKEN_MUTATION, GUARD_DUTY_LOGIN_MUTATION, REGISTER_PUSH_DEVICE_MUTATION, ME_QUERY,
    CREATE_VISIT_REQUEST_MUTATION, DECIDE_VISIT_REQUEST_MUTATION, CANCEL_VISIT_REQUEST_MUTATION, HOSTS_FOR_LOCATION_QUERY,
    CREATE_GUEST_PASS_MUTATION, REVOKE_GUEST_PASS_MUTATION, VERIFY_PASS_MUTATION,
    CHECK_IN_REGULAR_VISITOR_MUTATION, CHECK_OUT_REGULAR_VISITOR_MUTATION, ATTENDANCE_MONTH_QUERY,
    LOG_DELIVERY_MUTATION, COLLECT_DELIVERY_MUTATION, MARK_EXIT_MUTATION, INSIDE_NOW_QUERY, OFFLINE_SNAPSHOT_QUERY,
    HouseholdInvite: HouseholdInviteGQL, HOUSEHOLD_MEMBERS_QUERY, INVITE_HOUSEHOLD_MEMBER_MUTATION, REVOKE_HOUSEHOLD_INVITE_MUTATION,
    REMOVE_HOUSEHOLD_MEMBER_MUTATION, UPDATE_HOUSEHOLD_MEMBER_MUTATION, PILOT_METRICS_QUERY, REGENERATE_COLLECTION_OTP_MUTATION,
} = require('@gate/domains/gate/gql')
const { RESIDENT_USER_TYPE, STAFF_USER_TYPE } = require('@gate/domains/user/constants')
const { makeClientWithNewRegisteredAndLoggedInUser } = require('@gate/domains/user/utils/testSchema')
/* AUTOGENERATE MARKER <IMPORT> */

const Site = generateGQLTestUtils(SiteGQL)
const Gate = generateGQLTestUtils(GateGQL)
const GuardDevice = generateGQLTestUtils(GuardDeviceGQL)
const HostLocation = generateGQLTestUtils(HostLocationGQL)
const Host = generateGQLTestUtils(HostGQL)
const Visit = generateGQLTestUtils(VisitGQL)
const Pass = generateGQLTestUtils(PassGQL)
const RegularVisitor = generateGQLTestUtils(RegularVisitorGQL)
const Attendance = generateGQLTestUtils(AttendanceGQL)
const Delivery = generateGQLTestUtils(DeliveryGQL)
const EntryLog = generateGQLTestUtils(EntryLogGQL)
const PushDevice = generateGQLTestUtils(PushDeviceGQL)
const GuardPin = generateGQLTestUtils(GuardPinGQL)
const SiteAdmin = generateGQLTestUtils(SiteAdminGQL)
const HouseholdInvite = generateGQLTestUtils(HouseholdInviteGQL)
/* AUTOGENERATE MARKER <CONST> */

const sender = () => ({ dv: 1, fingerprint: faker.random.alphaNumeric(8) })
const connect = (obj) => ({ connect: { id: obj.id } })

/* ------------------------------------------------------------------ list fixtures */

async function createTestSite (client, extraAttrs = {}) {
    if (!client) throw new Error('no client')
    const attrs = {
        dv: 1,
        sender: sender(),
        name: `${faker.address.streetName()} ${faker.random.alphaNumeric(4)}`,
        siteType: 'society',
        timezone: 'Asia/Kolkata',
        approvalTimeoutSec: 45,
        maxEscalationLevel: 3,
        visitorDataRetentionDays: 90,
        ...extraAttrs,
    }
    const obj = await Site.create(client, attrs)
    return [obj, attrs]
}

async function updateTestSite (client, id, extraAttrs = {}) {
    const attrs = { dv: 1, sender: sender(), ...extraAttrs }
    const obj = await Site.update(client, id, attrs)
    return [obj, attrs]
}

async function createTestGate (client, site, extraAttrs = {}) {
    if (!site || !site.id) throw new Error('no site.id')
    const attrs = { dv: 1, sender: sender(), site: connect(site), name: `Gate ${faker.random.alphaNumeric(3)}`, isActive: true, ...extraAttrs }
    const obj = await Gate.create(client, attrs)
    return [obj, attrs]
}

async function createTestHostLocation (client, site, extraAttrs = {}) {
    if (!site || !site.id) throw new Error('no site.id')
    const attrs = { dv: 1, sender: sender(), site: connect(site), name: `A-${faker.datatype.number({ min: 100, max: 999 })}`, ...extraAttrs }
    const obj = await HostLocation.create(client, attrs)
    return [obj, attrs]
}

async function createTestHost (client, site, hostLocation, extraAttrs = {}) {
    if (!site || !site.id) throw new Error('no site.id')
    if (!hostLocation || !hostLocation.id) throw new Error('no hostLocation.id')
    const attrs = {
        dv: 1,
        sender: sender(),
        site: connect(site),
        hostLocation: connect(hostLocation),
        name: faker.name.fullName(),
        phone: `+9198${faker.datatype.number({ min: 10000000, max: 99999999 })}`,
        escalationOrder: 1,
        receivesApprovals: true,
        isLocationHead: false,
        ...extraAttrs,
    }
    const obj = await Host.create(client, attrs)
    return [obj, attrs]
}

async function createTestGuardPin (client, gate, pin = '4321', extraAttrs = {}) {
    if (!gate || !gate.id) throw new Error('no gate.id')
    const attrs = { dv: 1, sender: sender(), gate: connect(gate), pinHash: pin, label: 'Test shift', ...extraAttrs }
    const obj = await GuardPin.create(client, attrs)
    return [obj, attrs]
}

async function createTestSiteAdmin (client, site, user, extraAttrs = {}) {
    const attrs = { dv: 1, sender: sender(), site: connect(site), user: connect(user), ...extraAttrs }
    const obj = await SiteAdmin.create(client, attrs)
    return [obj, attrs]
}

async function createTestRegularVisitor (client, site, hostLocations = [], extraAttrs = {}) {
    if (!site || !site.id) throw new Error('no site.id')
    const attrs = {
        dv: 1,
        sender: sender(),
        site: connect(site),
        name: faker.name.fullName(),
        phone: `+9197${faker.datatype.number({ min: 10000000, max: 99999999 })}`,
        role: 'maid',
        hostLocations: { connect: hostLocations.map(l => ({ id: l.id })) },
        entryAlertsEnabled: true,
        isActive: true,
        ...extraAttrs,
    }
    const obj = await RegularVisitor.create(client, attrs)
    return [obj, attrs]
}

async function updateTestRegularVisitor (client, id, extraAttrs = {}) {
    const attrs = { dv: 1, sender: sender(), ...extraAttrs }
    const obj = await RegularVisitor.update(client, id, attrs)
    return [obj, attrs]
}

/* ------------------------------------------------------------------ custom operations */

async function mutate (client, mutation, data) {
    const { data: result, errors } = await client.mutate(mutation, { data })
    throwIfError(result, errors)
    return [result.result, data]
}

async function query (client, q, variables) {
    const { data: result, errors } = await client.query(q, variables)
    throwIfError(result, errors)
    return result.result
}

const authenticateWithCondoTokenByTestClient = (client, data) => mutate(client, AUTHENTICATE_WITH_CONDO_TOKEN_MUTATION, data)
const guardDutyLoginByTestClient = (client, data) => mutate(client, GUARD_DUTY_LOGIN_MUTATION, data)
const registerPushDeviceByTestClient = (client, data) => mutate(client, REGISTER_PUSH_DEVICE_MUTATION, data)
const meByTestClient = (client) => query(client, ME_QUERY, {})

function visitRequestData (gate, hostLocation, extra = {}) {
    return { gateId: gate.id, hostLocationId: hostLocation.id, visitorName: faker.name.fullName(), visitorPhone: '+919800000000', purpose: 'guest', ...extra }
}
const createVisitRequestByTestClient = (client, gate, hostLocation, extra = {}) => mutate(client, CREATE_VISIT_REQUEST_MUTATION, visitRequestData(gate, hostLocation, extra))
const decideVisitRequestByTestClient = (client, visit, decision = 'approve') => mutate(client, DECIDE_VISIT_REQUEST_MUTATION, { visitId: visit.id, decision })
const cancelVisitRequestByTestClient = (client, visit) => mutate(client, CANCEL_VISIT_REQUEST_MUTATION, { visitId: visit.id })
const hostsForLocationByTestClient = (client, hostLocation) => query(client, HOSTS_FOR_LOCATION_QUERY, { hostLocationId: hostLocation.id })

function guestPassData (hostLocation, extra = {}) {
    const now = Date.now()
    return {
        hostLocationId: hostLocation.id,
        visitorName: faker.name.fullName(),
        kind: 'one_time',
        validFrom: new Date(now - 60 * 1000).toISOString(),
        validTo: new Date(now + 6 * 3600 * 1000).toISOString(),
        ...extra,
    }
}
const createGuestPassByTestClient = (client, hostLocation, extra = {}) => mutate(client, CREATE_GUEST_PASS_MUTATION, guestPassData(hostLocation, extra))
const revokeGuestPassByTestClient = (client, pass) => mutate(client, REVOKE_GUEST_PASS_MUTATION, { passId: pass.id })
const verifyPassByTestClient = (client, gate, extra) => mutate(client, VERIFY_PASS_MUTATION, { gateId: gate.id, ...extra })

const checkInRegularVisitorByTestClient = (client, gate, extra) => mutate(client, CHECK_IN_REGULAR_VISITOR_MUTATION, { gateId: gate.id, ...extra })
const checkOutRegularVisitorByTestClient = (client, gate, extra) => mutate(client, CHECK_OUT_REGULAR_VISITOR_MUTATION, { gateId: gate.id, ...extra })
const attendanceMonthByTestClient = (client, regularVisitor, month) => query(client, ATTENDANCE_MONTH_QUERY, { regularVisitorId: regularVisitor.id, month })

const logDeliveryByTestClient = (client, gate, hostLocation, extra = {}) => mutate(client, LOG_DELIVERY_MUTATION, { gateId: gate.id, hostLocationId: hostLocation.id, courier: 'Delhivery', ...extra })
const collectDeliveryByTestClient = (client, delivery, otp) => mutate(client, COLLECT_DELIVERY_MUTATION, { deliveryId: delivery.id, otp })

const markExitByTestClient = (client, gate, entry, extra = {}) => mutate(client, MARK_EXIT_MUTATION, { gateId: gate.id, entryLogId: entry.id, ...extra })
const insideNowByTestClient = (client, gate) => query(client, INSIDE_NOW_QUERY, { gateId: gate.id })
const offlineSnapshotByTestClient = (client, gate) => query(client, OFFLINE_SNAPSHOT_QUERY, { gateId: gate.id })

const householdMembersByTestClient = (client, hostLocation) => query(client, HOUSEHOLD_MEMBERS_QUERY, { hostLocationId: hostLocation.id })
const inviteHouseholdMemberByTestClient = (client, hostLocation, extra = {}) => mutate(client, INVITE_HOUSEHOLD_MEMBER_MUTATION, {
    hostLocationId: hostLocation.id, name: faker.name.fullName(), phone: `98${faker.datatype.number({ min: 10000000, max: 99999999 })}`, relation: 'family', ...extra,
})
const revokeHouseholdInviteByTestClient = (client, invite) => mutate(client, REVOKE_HOUSEHOLD_INVITE_MUTATION, { inviteId: invite.id })
const removeHouseholdMemberByTestClient = (client, host) => mutate(client, REMOVE_HOUSEHOLD_MEMBER_MUTATION, { hostId: host.id })
const updateHouseholdMemberByTestClient = (client, host, extra = {}) => mutate(client, UPDATE_HOUSEHOLD_MEMBER_MUTATION, { hostId: host.id, ...extra })
const pilotMetricsByTestClient = (client, site, from, to) => query(client, PILOT_METRICS_QUERY, { siteId: site.id, from, to })
const regenerateCollectionOtpByTestClient = (client, delivery) => mutate(client, REGENERATE_COLLECTION_OTP_MUTATION, { deliveryId: delivery.id })

/* ------------------------------------------------------------------ actors */

/** A signed-in user with a Host row at the location. */
async function makeHostClient (admin, site, hostLocation, hostAttrs = {}) {
    const client = await makeClientWithNewRegisteredAndLoggedInUser({ type: RESIDENT_USER_TYPE })
    const [host] = await createTestHost(admin, site, hostLocation, { user: { connect: { id: client.user.id } }, ...hostAttrs })
    client.host = host
    return client
}

/** A shared guard phone on duty at the gate, authenticated with the gate token (JWT). */
async function makeGuardClient (gate, pin, extra = {}) {
    const client = await makeClient()
    const [result] = await guardDutyLoginByTestClient(client, {
        gateId: gate.id, deviceId: `device-${faker.random.alphaNumeric(10)}`, pin, guardName: faker.name.firstName(), ...extra,
    })
    client.setHeaders({ Authorization: `Bearer ${result.token}` })
    client.token = result.token
    client.me = result.me
    return client
}

/** A staff user managing the site. */
async function makeSiteAdminClient (admin, site) {
    const client = await makeClientWithNewRegisteredAndLoggedInUser({ type: STAFF_USER_TYPE })
    await createTestSiteAdmin(admin, site, client.user)
    return client
}

/**
 * A society with one gate (PIN 4321), flats A and B, a guard on duty,
 * two residents in flat A (levels 1 and 2) and one in flat B.
 */
async function makeSocietyFixture (admin, siteAttrs = {}) {
    const [site] = await createTestSite(admin, siteAttrs)
    const [gate] = await createTestGate(admin, site)
    const pin = String(faker.datatype.number({ min: 1000, max: 9999 }))
    await createTestGuardPin(admin, gate, pin)
    const [flatA] = await createTestHostLocation(admin, site, { name: 'A-101' })
    const [flatB] = await createTestHostLocation(admin, site, { name: 'B-202' })
    const hostA1 = await makeHostClient(admin, site, flatA, { escalationOrder: 1 })
    const hostA2 = await makeHostClient(admin, site, flatA, { escalationOrder: 2 })
    const hostB = await makeHostClient(admin, site, flatB, { escalationOrder: 1 })
    const guard = await makeGuardClient(gate, pin)
    return { site, gate, pin, flatA, flatB, hostA1, hostA2, hostB, guard }
}

/**
 * Expects a GQLError from a gate service. The services return non-null types, so `data` is null;
 * Condo's expectToThrowGQLError expects `data.<path>: null`, hence this helper.
 */
async function expectGateError (testFunc, { code, type, message }) {
    await catchErrorFrom(testFunc, (caught) => {
        expect(caught && caught.name).toEqual('TestClientResponseError')
        const [error] = caught.errors || []
        expect(error).toBeTruthy()
        expect(error.extensions).toEqual(expect.objectContaining({ ...(code ? { code } : {}), ...(type ? { type } : {}) }))
        if (message) expect(error.message).toEqual(message)
    })
}

/* AUTOGENERATE MARKER <FACTORY> */

module.exports = {
    Site, Gate, GuardDevice, HostLocation, Host, Visit, Pass, RegularVisitor, Attendance, Delivery, EntryLog, PushDevice, GuardPin, SiteAdmin,
    createTestSite, updateTestSite, createTestGate, createTestHostLocation, createTestHost, createTestGuardPin, createTestSiteAdmin,
    createTestRegularVisitor, updateTestRegularVisitor,
    authenticateWithCondoTokenByTestClient, guardDutyLoginByTestClient, registerPushDeviceByTestClient, meByTestClient,
    createVisitRequestByTestClient, decideVisitRequestByTestClient, cancelVisitRequestByTestClient, hostsForLocationByTestClient,
    createGuestPassByTestClient, revokeGuestPassByTestClient, verifyPassByTestClient,
    checkInRegularVisitorByTestClient, checkOutRegularVisitorByTestClient, attendanceMonthByTestClient,
    logDeliveryByTestClient, collectDeliveryByTestClient,
    markExitByTestClient, insideNowByTestClient, offlineSnapshotByTestClient,
    makeHostClient, makeGuardClient, makeSiteAdminClient, makeSocietyFixture, expectGateError,
    HouseholdInvite,
    householdMembersByTestClient, inviteHouseholdMemberByTestClient, revokeHouseholdInviteByTestClient,
    removeHouseholdMemberByTestClient, updateHouseholdMemberByTestClient,
    pilotMetricsByTestClient, regenerateCollectionOtpByTestClient,
/* AUTOGENERATE MARKER <EXPORTS> */
}
