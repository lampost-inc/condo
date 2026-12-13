const RESIDENT_USER_TYPE = 'resident'
const STAFF_USER_TYPE = 'staff'
const SERVICE_USER_TYPE = 'service'
// A shared guard phone signed in with a gate PIN (see guardDutyLogin)
const GUARD_USER_TYPE = 'guard'
const USER_TYPES = [STAFF_USER_TYPE, RESIDENT_USER_TYPE, SERVICE_USER_TYPE, GUARD_USER_TYPE]

module.exports = {
    RESIDENT_USER_TYPE,
    STAFF_USER_TYPE,
    SERVICE_USER_TYPE,
    GUARD_USER_TYPE,
    USER_TYPES,
}
