// The session's bearer token and sign-out hook, kept outside React state so the
// framework-free clients (GraphQLClient, LiveClient) read the newest token on the
// very next request, without re-rendering. Methods are arrow fields so they can be
// handed to a client as plain callbacks.

export class AuthHolder {
    private token: string | null
    private unauthenticated: () => void = () => undefined

    constructor (token: string | null) {
        this.token = token
    }

    getToken = (): string | null => this.token

    setToken = (token: string | null): void => {
        this.token = token
    }

    /** Called by a client when the server rejects the token. */
    onUnauthenticated = (): void => {
        this.unauthenticated()
    }

    setOnUnauthenticated = (fn: () => void): void => {
        this.unauthenticated = fn
    }
}
