// Shared by the setup scripts: one GraphQL call to the server under test.
function gql (query, variables, token) {
    var headers = { 'Content-Type': 'application/json' }
    if (token) headers.Authorization = 'Bearer ' + token
    var res = http.post(GATE_URL + '/graphql', { headers: headers, body: JSON.stringify({ query: query, variables: variables || {} }) })
    var body = json(res.body)
    if (body.errors) throw new Error(JSON.stringify(body.errors))
    return body.data
}
// Creates a pending visit for flat A-101 (resident 1) as a guard, for the resident approval flow.
var g = gql('mutation { guardDutyLogin(data: { gateId: "gate-main", deviceId: "maestro", pin: "1234", guardName: "Maestro" }) { token } }').guardDutyLogin
var v = gql('mutation { createVisitRequest(data: { gateId: "gate-main", hostLocationId: "hl-A-101", visitorName: "Maestro Visitor", purpose: guest }) { id } }', {}, g.token).createVisitRequest
output.visitId = v.id
