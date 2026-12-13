// Shared by the setup scripts: one GraphQL call to the server under test.
function gql (query, variables, token) {
    var headers = { 'Content-Type': 'application/json' }
    if (token) headers.Authorization = 'Bearer ' + token
    var res = http.post(GATE_URL + '/graphql', { headers: headers, body: JSON.stringify({ query: query, variables: variables || {} }) })
    var body = json(res.body)
    if (body.errors) throw new Error(JSON.stringify(body.errors))
    return body.data
}
// Creates a one-time pass for A-101 (resident 1) and exposes its code as output.passCode.
var r = gql('mutation { authenticateWithCondoToken(data: { condoToken: "demo-resident-1" }) { token } }').authenticateWithCondoToken
var now = new Date()
var p = gql('mutation ($d: CreateGuestPassInput!) { createGuestPass(data: $d) { code } }', {
    d: { hostLocationId: 'hl-A-101', visitorName: 'Maestro Guest', kind: 'one_time',
        validFrom: new Date(now.getTime() - 3600000).toISOString(), validTo: new Date(now.getTime() + 6 * 3600000).toISOString() },
}, r.token).createGuestPass
output.passCode = p.code
