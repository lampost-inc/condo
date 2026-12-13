/**
 * Transport core: one GraphQL request over fetch, with Condo's error shape mapped to typed errors.
 * No Node-only imports: runs in Node 24, React Native and browsers.
 */

/** Condo's `sender` field: `fingerprint` must match /^[a-zA-Z0-9!#$%()*+-;=,:[\]/.?@^_`{|}~]{5,42}$/ */
export type Sender = { dv: 1, fingerprint: string }

/** A file to upload. A Blob/File (Node 24, browsers) or a React Native file descriptor. */
export type UploadFile = Blob | { uri: string, name: string, type: string }

export type FetchLike = (input: string, init?: RequestInit) => Promise<Response>

export type CondoClientOptions = {
    /** GraphQL endpoint, e.g. https://condo.example.com/admin/api */
    url: string
    /** Returns the current bearer token (resident or staff session). Optional for sign-in calls. */
    getToken?: () => string | null | undefined | Promise<string | null | undefined>
    /** Stable per-device or per-container id used as Condo's sender fingerprint (5–42 safe chars). */
    fingerprint: string
    /** Defaults to globalThis.fetch. */
    fetch?: FetchLike
    /** Extra headers on every request (e.g. Accept-Language). */
    headers?: Record<string, string>
}

/** One GraphQL error as Condo returns it (GQLError extensions are flattened here). */
export type CondoErrorItem = {
    message: string
    /** e.g. BAD_USER_INPUT, FORBIDDEN, UNAUTHENTICATED, INTERNAL_ERROR */
    code?: string
    /** Condo-specific error type, e.g. SMS_CODE_EXPIRED, TOO_MANY_REQUESTS */
    type?: string
    messageForUser?: string
    path?: ReadonlyArray<string | number>
}

export class CondoNetworkError extends Error {
    readonly status?: number
    constructor (message: string, status?: number, readonly cause?: unknown) {
        super(message)
        this.name = 'CondoNetworkError'
        this.status = status
    }
}

export class CondoGraphQLError extends Error {
    readonly errors: CondoErrorItem[]
    /** Partial data, if Condo returned any alongside the errors. */
    readonly data: unknown
    constructor (errors: CondoErrorItem[], data: unknown) {
        super(errors.map(e => e.type ? `${e.type}: ${e.message}` : e.message).join('; ') || 'GraphQL error')
        this.name = 'CondoGraphQLError'
        this.errors = errors
        this.data = data
    }

    /** First error's Condo `type` (e.g. 'SMS_CODE_MISMATCH'), if any. */
    get type (): string | undefined { return this.errors[0]?.type }

    /** First error's `code` (e.g. 'BAD_USER_INPUT', 'UNAUTHENTICATED'). */
    get code (): string | undefined { return this.errors[0]?.code }

    /** A message safe to show to the end user, when Condo gave one. */
    get messageForUser (): string | undefined { return this.errors.find(e => e.messageForUser)?.messageForUser }

    hasType (type: string): boolean { return this.errors.some(e => e.type === type) }
}

export type RequestOptions = {
    /** Overrides getToken(); pass null to send no Authorization header. */
    token?: string | null
    /** Files to send with the graphql-multipart-request spec, keyed by variable path, e.g. { 'data.file': f } */
    files?: Record<string, { file: UploadFile, name?: string }>
}

type RawError = {
    message?: string
    path?: ReadonlyArray<string | number>
    extensions?: { code?: string, type?: string, messageForUser?: string, message?: string }
    // Keystone 5 / older Condo errors sometimes put fields at the top level
    code?: string
    type?: string
    messageForUser?: string
}

function toErrorItem (raw: RawError): CondoErrorItem {
    const ext = raw.extensions || {}
    return {
        message: raw.message || ext.message || 'Unknown error',
        code: ext.code || raw.code,
        type: ext.type || raw.type,
        messageForUser: ext.messageForUser || raw.messageForUser,
        path: raw.path,
    }
}

function setPath (target: Record<string, unknown>, path: string, value: unknown) {
    const keys = path.split('.')
    let node: Record<string, unknown> = target
    for (const key of keys.slice(0, -1)) {
        if (typeof node[key] !== 'object' || node[key] === null) node[key] = {}
        node = node[key] as Record<string, unknown>
    }
    node[keys[keys.length - 1]] = value
}

export type GraphQLTransport = {
    request<T = unknown> (query: string, variables?: Record<string, unknown>, options?: RequestOptions): Promise<T>
    sender: Sender
}

export function createTransport (options: CondoClientOptions): GraphQLTransport {
    const maybeFetch: FetchLike | undefined = options.fetch || (typeof fetch === 'function' ? fetch.bind(globalThis) : undefined)
    if (!maybeFetch) throw new Error('condo-client: no fetch available; pass options.fetch')
    const doFetch: FetchLike = maybeFetch
    if (!/^[a-zA-Z0-9!#$%()*+\-;=,:[\]/.?@^_`{|}~]{5,42}$/.test(options.fingerprint)) {
        throw new Error('condo-client: fingerprint must be 5–42 characters of letters, digits or !#$%()*+-;=,:[]/.?@^_`{|}~')
    }
    const sender: Sender = { dv: 1, fingerprint: options.fingerprint }

    async function request<T> (query: string, variables: Record<string, unknown> = {}, reqOptions: RequestOptions = {}): Promise<T> {
        const token = reqOptions.token !== undefined ? reqOptions.token : (options.getToken ? await options.getToken() : null)
        const headers: Record<string, string> = { ...(options.headers || {}) }
        if (token) headers.Authorization = `Bearer ${token}`

        let body: BodyInit
        const files = reqOptions.files ? Object.entries(reqOptions.files) : []
        if (files.length) {
            // graphql-multipart-request-spec (graphql-upload, used by Keystone 5)
            const vars = JSON.parse(JSON.stringify(variables)) as Record<string, unknown>
            const map: Record<string, string[]> = {}
            files.forEach(([path], i) => {
                setPath(vars, path, null)
                map[String(i)] = [`variables.${path}`]
            })
            const form = new FormData()
            form.append('operations', JSON.stringify({ query, variables: vars }))
            form.append('map', JSON.stringify(map))
            files.forEach(([, { file, name }], i) => {
                if (typeof Blob !== 'undefined' && file instanceof Blob) {
                    form.append(String(i), file, name || 'upload')
                } else {
                    // React Native FormData accepts { uri, name, type }
                    form.append(String(i), file as unknown as Blob)
                }
            })
            headers['apollo-require-preflight'] = 'true'
            body = form
        } else {
            headers['Content-Type'] = 'application/json'
            body = JSON.stringify({ query, variables })
        }

        let response: Response
        try {
            response = await doFetch(options.url, { method: 'POST', headers, body })
        } catch (err) {
            throw new CondoNetworkError(`Condo request failed: ${(err as Error)?.message || err}`, undefined, err)
        }

        let json: { data?: unknown, errors?: RawError[] } | undefined
        try {
            json = await response.json()
        } catch (err) {
            throw new CondoNetworkError(`Condo returned a non-JSON response (HTTP ${response.status})`, response.status, err)
        }

        if (json && Array.isArray(json.errors) && json.errors.length) {
            throw new CondoGraphQLError(json.errors.map(toErrorItem), json.data)
        }
        if (!response.ok) {
            throw new CondoNetworkError(`Condo returned HTTP ${response.status}`, response.status)
        }
        return (json?.data ?? null) as T
    }

    return { request, sender }
}
