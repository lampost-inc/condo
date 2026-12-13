import { checkAgainstCondo, rootFieldOf } from './condoSchema'

export type Call = {
    rootField: string
    query: string
    variables: Record<string, unknown>
    headers: Record<string, string>
    multipart: boolean
    fileCount: number
}

type Handler = (variables: Record<string, unknown>, call: Call) => unknown

/**
 * A fetch stand-in for Condo. Each request is parsed, its document validated and its variables
 * coerced against Condo's real schema (so a wrong input field fails the test), then answered by
 * the handler for its root field.
 */
export function fakeCondo (handlers: Record<string, Handler | unknown>) {
    const calls: Call[] = []
    const fetchFn = async (_url: string, init?: RequestInit): Promise<Response> => {
        const headers = { ...(init?.headers as Record<string, string> || {}) }
        let query: string
        let variables: Record<string, unknown>
        let multipart = false
        let fileCount = 0
        if (typeof FormData !== 'undefined' && init?.body instanceof FormData) {
            multipart = true
            const ops = JSON.parse(String(init.body.get('operations')))
            const map = JSON.parse(String(init.body.get('map'))) as Record<string, string[]>
            query = ops.query
            variables = ops.variables
            fileCount = Object.keys(map).filter(k => init.body instanceof FormData && init.body.get(k) !== null).length
            // the spec sends null in place of each file; Upload-typed inputs accept null when nullable
        } else {
            const body = JSON.parse(String(init?.body))
            query = body.query
            variables = body.variables || {}
        }
        const rootField = rootFieldOf(query)
        const call: Call = { rootField, query, variables, headers, multipart, fileCount }
        calls.push(call)

        const schemaErrors = checkAgainstCondo(query, variables)
        if (schemaErrors.length) {
            return json({ errors: schemaErrors.map(message => ({ message, extensions: { code: 'GRAPHQL_VALIDATION_FAILED' } })) })
        }
        if (!(rootField in handlers)) {
            return json({ errors: [{ message: `fakeCondo: no handler for ${rootField}` }] })
        }
        const h = handlers[rootField]
        try {
            const result = typeof h === 'function' ? (h as Handler)(variables, call) : h
            if (result && typeof result === 'object' && 'errors' in (result as object)) return json(result)
            const alias = aliasOf(query)
            return json({ data: { [alias]: result } })
        } catch (err) {
            return json({ errors: [{ message: (err as Error).message }] })
        }
    }
    return { fetch: fetchFn, calls }
}

function aliasOf (query: string): string {
    const m = /\{\s*(\w+)\s*:\s*\w+/.exec(query)
    return m ? m[1] : rootFieldOf(query)
}

function json (body: unknown, status = 200): Response {
    return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
}
