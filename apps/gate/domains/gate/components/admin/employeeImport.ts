/**
 * Factory employee import: turns CSV rows into Host inputs grouped by department.
 * Expected columns (header names, any order, case-insensitive):
 *   name, phone, department, escalationOrder (optional, default 1),
 *   isLocationHead (optional: yes/no/true/false/1/0)
 */
import { parseCsvObjects } from './csv'

export type EmployeeRow = {
    line: number
    name: string
    phone: string | null
    department: string
    escalationOrder: number
    isLocationHead: boolean
}

export type ImportIssue = { line: number, message: string }

export type ImportPlan = {
    employees: Array<EmployeeRow>
    departments: Array<string>
    issues: Array<ImportIssue>
}

const TRUE_WORDS = ['yes', 'y', 'true', '1', 'head']
const FALSE_WORDS = ['', 'no', 'n', 'false', '0']

function pick (record: Record<string, string>, names: Array<string>): string {
    for (const name of names) {
        if (record[name] !== undefined) return record[name]
    }
    return ''
}

function normalisePhone (raw: string): string | null | undefined {
    const compact = raw.replace(/[\s()-]/g, '')
    if (!compact) return null
    return /^\+?\d{7,15}$/.test(compact) ? compact : undefined
}

export function planEmployeeImport (csvText: string): ImportPlan {
    const records = parseCsvObjects(csvText)
    const employees: Array<EmployeeRow> = []
    const issues: Array<ImportIssue> = []
    const departments = new Map<string, string>()

    records.forEach((record, index) => {
        const line = index + 2 // 1-based, after the header
        const name = pick(record, ['name', 'employee', 'full name'])
        const department = pick(record, ['department', 'dept', 'hostlocation'])
        const phoneRaw = pick(record, ['phone', 'mobile', 'phone number'])
        const orderRaw = pick(record, ['escalationorder', 'escalation order', 'order'])
        const headRaw = pick(record, ['islocationhead', 'is location head', 'head', 'department head']).toLowerCase()

        if (!name) {
            issues.push({ line, message: 'Name is missing' })
            return
        }
        if (!department) {
            issues.push({ line, message: `Department is missing for ${name}` })
            return
        }
        const phone = normalisePhone(phoneRaw)
        if (phone === undefined) {
            issues.push({ line, message: `Phone "${phoneRaw}" for ${name} is not a phone number` })
            return
        }
        const escalationOrder = orderRaw ? Number(orderRaw) : 1
        if (!Number.isInteger(escalationOrder) || escalationOrder < 1) {
            issues.push({ line, message: `Escalation order "${orderRaw}" for ${name} must be a whole number from 1` })
            return
        }
        let isLocationHead = false
        if (TRUE_WORDS.includes(headRaw)) isLocationHead = true
        else if (!FALSE_WORDS.includes(headRaw)) {
            issues.push({ line, message: `Department head "${headRaw}" for ${name} must be yes or no` })
            return
        }

        const key = department.toLowerCase()
        if (!departments.has(key)) departments.set(key, department)
        employees.push({ line, name, phone, department: departments.get(key), escalationOrder, isLocationHead })
    })

    return { employees, departments: Array.from(departments.values()), issues }
}

/** Splits a list into batches for createMany calls. */
export function inBatches<T> (items: Array<T>, size: number): Array<Array<T>> {
    const batches: Array<Array<T>> = []
    for (let i = 0; i < items.length; i += size) batches.push(items.slice(i, i + size))
    return batches
}
