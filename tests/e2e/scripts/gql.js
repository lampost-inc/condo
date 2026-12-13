// Shared by the setup scripts: one GraphQL call to the server under test.
function gql (query, variables, token) {
    var headers = { 'Content-Type': 'application/json' }
    if (token) headers.Authorization = 'Bearer ' + token
    var res = http.post(GATE_URL + '/graphql', { headers: headers, body: JSON.stringify({ query: query, variables: variables || {} }) })
    var body = json(res.body)
    if (body.errors) throw new Error(JSON.stringify(body.errors))
    return body.data
}
