import fs from 'fs'
import path from 'path'

import { buildSchema, getOperationAST, parse, validate } from 'graphql'
import { getVariableValues } from 'graphql/execution/values'

import type { GraphQLSchema } from 'graphql'

const SCHEMA_PATH = path.resolve(__dirname, '../../../../apps/condo/schema.graphql')

let schema: GraphQLSchema | null = null

/** Condo's real schema from the monorepo, or null when the package is used outside it. */
export function getCondoSchema (): GraphQLSchema | null {
    if (schema) return schema
    if (!fs.existsSync(SCHEMA_PATH)) return null
    schema = buildSchema(fs.readFileSync(SCHEMA_PATH, 'utf8'), { assumeValidSDL: true })
    return schema
}

/** Validates a document and coerces its variables against Condo's schema; returns error messages. */
/** Without `variables`, only the document is validated. */
export function checkAgainstCondo (query: string, variables?: Record<string, unknown>): string[] {
    const s = getCondoSchema()
    if (!s) return []
    const doc = parse(query)
    const errors = validate(s, doc).map(e => e.message)
    if (errors.length || variables === undefined) return errors
    const op = getOperationAST(doc)
    if (!op) return ['no operation']
    const coerced = getVariableValues(s, op.variableDefinitions || [], variables)
    return (coerced.errors || []).map(e => e.message)
}

/** Name of the root field (the operation alias target) a document calls. */
export function rootFieldOf (query: string): string {
    const op = getOperationAST(parse(query))
    const sel = op?.selectionSet.selections[0]
    return sel && sel.kind === 'Field' ? sel.name.value : ''
}
