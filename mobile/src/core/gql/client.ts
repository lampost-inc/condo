// Minimal GraphQL client for the Gate service (and, through the same class, any
// other GraphQL endpoint such as Condo's). Plain fetch: no cache layer, because
// gate data changes by the second and screens refetch on focus and on live events.
//
// Uploads follow the GraphQL multipart request spec that Keystone 5 accepts:
// any variable value shaped like { uri, name, type } is sent as a file part.

export interface UploadFile { uri: string, name: string, type: string }

export class GraphQLError extends Error {
    readonly errors: Array<{ message: string, extensions?: Record<string, unknown>, path?: Array<string | number> }>
    readonly status?: number

    constructor (message: string, errors: GraphQLError['errors'], status?: number) {
        super(message)
        this.name = 'GraphQLError'
        this.errors = errors
        this.status = status
    }

    /** First error code from extensions, e.g. 'FORBIDDEN', 'UNAUTHENTICATED', 'BAD_USER_INPUT'. */
    get code (): string | undefined {
        const code = this.errors[0]?.extensions?.code
        return typeof code === 'string' ? code : undefined
    }
}

export class NetworkError extends Error {
    constructor (message: string) {
        super(message)
        this.name = 'NetworkError'
    }
}

export interface GraphQLClientOptions {
    url: string
    getToken?: () => string | null | undefined
    onUnauthenticated?: () => void
    fetchImpl?: typeof fetch
    timeoutMs?: number
}

function isUploadFile (value: unknown): value is UploadFile {
    return !!value && typeof value === 'object'
        && typeof (value as UploadFile).uri === 'string'
        && typeof (value as UploadFile).name === 'string'
        && typeof (value as UploadFile).type === 'string'
}

function extractFiles (value: unknown, path: string, files: Map<string, UploadFile>): unknown {
    if (isUploadFile(value)) {
        files.set(path, value)
        return null
    }
    if (Array.isArray(value)) return value.map((v, i) => extractFiles(v, `${path}.${i}`, files))
    if (value && typeof value === 'object') {
        const out: Record<string, unknown> = {}
        for (const [k, v] of Object.entries(value)) out[k] = extractFiles(v, `${path}.${k}`, files)
        return out
    }
    return value
}

export class GraphQLClient {
    private readonly opts: GraphQLClientOptions

    constructor (opts: GraphQLClientOptions) {
        this.opts = opts
    }

    get url (): string { return this.opts.url }

    async request<TData, TVars extends object = Record<string, unknown>> (query: string, variables?: TVars): Promise<TData> {
        const fetchImpl = this.opts.fetchImpl ?? fetch
        const token = this.opts.getToken?.()
        const headers: Record<string, string> = { Accept: 'application/json' }
        if (token) headers.Authorization = `Bearer ${token}`

        const files = new Map<string, UploadFile>()
        const cleanVars = variables ? extractFiles(variables, 'variables', files) : undefined

        let body: string | FormData
        if (files.size > 0) {
            const form = new FormData()
            form.append('operations', JSON.stringify({ query, variables: cleanVars }))
            const map: Record<string, string[]> = {}
            let i = 0
            for (const path of files.keys()) map[String(i++)] = [path]
            form.append('map', JSON.stringify(map))
            i = 0
            for (const file of files.values()) {
                // React Native's FormData accepts { uri, name, type } as a file part.
                form.append(String(i++), file as unknown as Blob)
            }
            body = form
        } else {
            headers['Content-Type'] = 'application/json'
            body = JSON.stringify({ query, variables: cleanVars })
        }

        const controller = typeof AbortController !== 'undefined' ? new AbortController() : undefined
        const timer = controller ? setTimeout(() => controller.abort(), this.opts.timeoutMs ?? 15000) : undefined
        let res: Response
        try {
            res = await fetchImpl(this.opts.url, { method: 'POST', headers, body, signal: controller?.signal })
        } catch (err) {
            throw new NetworkError(err instanceof Error ? err.message : 'Network request failed')
        } finally {
            if (timer) clearTimeout(timer)
        }

        let json: { data?: TData, errors?: GraphQLError['errors'] }
        try {
            json = await res.json()
        } catch {
            throw new GraphQLError(`Bad response (${res.status})`, [{ message: `HTTP ${res.status}` }], res.status)
        }
        if (json.errors?.length) {
            const err = new GraphQLError(json.errors[0].message, json.errors, res.status)
            if (err.code === 'UNAUTHENTICATED' || res.status === 401) this.opts.onUnauthenticated?.()
            throw err
        }
        if (!res.ok) throw new GraphQLError(`HTTP ${res.status}`, [{ message: `HTTP ${res.status}` }], res.status)
        return json.data as TData
    }
}

/** Human-readable message for any error thrown by the client. */
export function errorMessage (err: unknown): string {
    if (err instanceof NetworkError) return 'No connection. Check the internet and try again.'
    if (err instanceof GraphQLError) return err.message
    if (err instanceof Error) return err.message
    return 'Something went wrong.'
}
