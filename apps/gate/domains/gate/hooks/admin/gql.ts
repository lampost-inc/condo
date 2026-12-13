/**
 * GraphQL documents for the staff admin screens. Field lists are the admin's
 * view of each list (relations expanded to { id name }, files to { publicUrl }).
 * Secrets the admin never needs (pin hashes, delivery OTPs) are left out.
 */
import { generateGqlQueries } from '@open-condo/codegen/generate.gql'

const COMMON = 'id dv sender { dv fingerprint } v deletedAt createdAt updatedAt'

export const AdminSite = generateGqlQueries('Site', `{ name siteType condoOrganizationId condoPropertyId timezone approvalTimeoutSec maxEscalationLevel visitorDataRetentionDays ${COMMON} }`)
export const AdminGate = generateGqlQueries('Gate', `{ site { id name } name isActive ${COMMON} }`)
export const AdminGuardDevice = generateGqlQueries('GuardDevice', `{ gate { id name } deviceId label onDutyGuardName lastSeenAt ${COMMON} }`)
export const AdminGuardPin = generateGqlQueries('GuardPin', `{ gate { id name } label ${COMMON} }`)
export const AdminHostLocation = generateGqlQueries('HostLocation', `{ site { id } name condoPropertyId condoUnitName condoUnitType ${COMMON} }`)
export const AdminHost = generateGqlQueries('Host', `{ site { id } hostLocation { id name } name phone condoUserId escalationOrder receivesApprovals isLocationHead ${COMMON} }`)
export const AdminRegularVisitor = generateGqlQueries('RegularVisitor', `{ site { id } name phone photo { id publicUrl } role hostLocations { id name } accessCode qrToken permitExpiresOn entryAlertsEnabled isActive isInside ${COMMON} }`)
export const AdminVisit = generateGqlQueries('Visit', `{ gate { id name } hostLocation { id name } visitorName visitorPhone purpose note status escalationLevel decidedBy { id name } decidedAt ${COMMON} }`)
export const AdminEntryLog = generateGqlQueries('EntryLog', `{ site { id } gate { id name } kind sourceId personName hostLocation { id name } inAt outAt exitGate { id name } ${COMMON} }`)
export const AdminDelivery = generateGqlQueries('Delivery', `{ hostLocation { id name } gate { id name } courier note status receivedAt collectedAt ${COMMON} }`)
export const AdminAttendance = generateGqlQueries('Attendance', `{ regularVisitor { id name role } gate { id name } inAt outAt ${COMMON} }`)
