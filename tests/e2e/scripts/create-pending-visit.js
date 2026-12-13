// Creates a pending visit for flat A-101 (resident 1) as a guard, for the resident approval flow.
var g = gql('mutation { guardDutyLogin(data: { gateId: "gate-main", deviceId: "maestro", pin: "1234", guardName: "Maestro" }) { token } }').guardDutyLogin
var v = gql('mutation { createVisitRequest(data: { gateId: "gate-main", hostLocationId: "hl-A-101", visitorName: "Maestro Visitor", purpose: guest }) { id } }', {}, g.token).createVisitRequest
output.visitId = v.id
