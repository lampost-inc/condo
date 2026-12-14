// Keystone 5 style `where` filtering for the mock (contract 2.0 list queries).
//
// Rows keep to-one relations as `<field>Id` and to-many as `<singular field>Ids`; `relations` tells the
// matcher which map holds the related rows. Supported operators, as Keystone generates them:
//   field, field_not, field_in, field_not_in, field_lt, field_lte, field_gt, field_gte,
//   field_contains(_i), field_not_contains(_i), field_starts_with(_i), field_ends_with(_i), field_i,
//   relation: { ...where } | null, relation_is_null, many_some / many_every / many_none, AND, OR.

const ISO = /^\d{4}-\d{2}-\d{2}(T|$)/
const OPS = ['not_contains_i', 'not_contains', 'contains_i', 'contains', 'starts_with_i', 'starts_with',
    'ends_with_i', 'ends_with', 'not_in', 'in', 'not', 'lte', 'lt', 'gte', 'gt', 'is_null', 'some', 'every', 'none', 'i']

const norm = (v) => (typeof v === 'string' && ISO.test(v) ? new Date(v).getTime() : v)
const lower = (v) => (v == null ? v : String(v).toLowerCase())

function split (key) {
    for (const op of OPS) {
        const suffix = `_${op}`
        if (key.endsWith(suffix) && key.length > suffix.length) return [key.slice(0, -suffix.length), op]
    }
    return [key, null]
}

/**
 * @param row        the record
 * @param where      a Keystone where input (may be null/undefined)
 * @param relations  { [field]: { map, many?: boolean, relations?: <relations of the related list> } }
 */
export function matchWhere (row, where, relations = {}) {
    if (!where) return true
    for (const [key, value] of Object.entries(where)) {
        if (value === undefined) continue
        if (key === 'AND') { if (!value.every(w => matchWhere(row, w, relations))) return false; continue }
        if (key === 'OR') { if (!value.some(w => matchWhere(row, w, relations))) return false; continue }
        const [field, op] = split(key)
        const rel = relations[field]
        if (rel && rel.many) {
            // to-many ids live in `<singular>Ids` (hostLocations -> hostLocationIds)
            const ids = row[`${field}Ids`] || row[`${field.replace(/s$/, '')}Ids`] || []
            const related = ids.map(id => rel.map.get(id)).filter(Boolean)
            const test = (r) => matchWhere(r, value, rel.relations || {})
            if (op === 'some' && !related.some(test)) return false
            if (op === 'every' && !related.every(test)) return false
            if (op === 'none' && related.some(test)) return false
            continue
        }
        if (rel) {
            const id = row[`${field}Id`] ?? null
            if (op === 'is_null') { if ((id === null) !== value) return false; continue }
            if (value === null) { if (id !== null) return false; continue }
            const related = id ? rel.map.get(id) : null
            if (!related || !matchWhere(related, value, rel.relations || {})) return false
            continue
        }
        if (!matchScalar(row[field], op, value)) return false
    }
    return true
}

function matchScalar (actual, op, expected) {
    const a = norm(actual ?? null)
    const e = Array.isArray(expected) ? expected.map(norm) : norm(expected)
    switch (op) {
        case null: return a === e || (a == null && e == null)
        case 'not': return !(a === e || (a == null && e == null))
        case 'in': return e.includes(a)
        case 'not_in': return !e.includes(a)
        case 'lt': return a != null && a < e
        case 'lte': return a != null && a <= e
        case 'gt': return a != null && a > e
        case 'gte': return a != null && a >= e
        case 'contains': return a != null && String(actual).includes(expected)
        case 'not_contains': return a == null || !String(actual).includes(expected)
        case 'contains_i': return a != null && lower(actual).includes(lower(expected))
        case 'not_contains_i': return a == null || !lower(actual).includes(lower(expected))
        case 'starts_with': return a != null && String(actual).startsWith(expected)
        case 'starts_with_i': return a != null && lower(actual).startsWith(lower(expected))
        case 'ends_with': return a != null && String(actual).endsWith(expected)
        case 'ends_with_i': return a != null && lower(actual).endsWith(lower(expected))
        case 'i': return lower(actual) === lower(expected)
        case 'is_null': return (actual == null) === expected
        default: return true
    }
}

/** Keystone sortBy: ['createdAt_DESC', 'name_ASC']. */
export function sortBy (rows, order, fallback) {
    const keys = (order && order.length ? order : [fallback]).filter(Boolean).map(k => {
        const i = k.lastIndexOf('_')
        return [k.slice(0, i), k.slice(i + 1)]
    })
    return [...rows].sort((x, y) => {
        for (const [field, dir] of keys) {
            const a = norm(x[field] ?? '')
            const b = norm(y[field] ?? '')
            const c = typeof a === 'number' && typeof b === 'number'
                ? a - b
                : String(a).localeCompare(String(b), 'en', { numeric: true })
            if (c !== 0) return dir === 'DESC' ? -c : c
        }
        return 0
    })
}

export function page (rows, { first, skip } = {}) {
    const start = skip || 0
    return first ? rows.slice(start, start + first) : rows.slice(start)
}
