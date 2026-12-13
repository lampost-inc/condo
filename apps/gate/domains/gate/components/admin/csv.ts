/**
 * CSV helpers for the admin screens: build an export from loaded rows, and parse
 * an uploaded file (the factory employee import). RFC 4180 quoting; cells that
 * start with = + - @ are prefixed with a quote so spreadsheets don't run them.
 */

export type CsvColumn<Row> = {
    title: string
    value: (row: Row) => string | number | boolean | null | undefined
}

const FORMULA_START = /^[=+\-@\t\r]/

function escapeCell (raw: unknown): string {
    if (raw === null || raw === undefined) return ''
    let text = String(raw)
    if (FORMULA_START.test(text)) text = `'${text}`
    if (/[",\n\r]/.test(text)) return `"${text.replace(/"/g, '""')}"`
    return text
}

export function buildCsv<Row> (rows: Array<Row>, columns: Array<CsvColumn<Row>>): string {
    const header = columns.map(column => escapeCell(column.title)).join(',')
    const lines = rows.map(row => columns.map(column => escapeCell(column.value(row))).join(','))
    return [header, ...lines].join('\r\n') + '\r\n'
}

/** Parses CSV text into rows of cells. Handles quotes, escaped quotes, CRLF and a BOM. */
export function parseCsv (text: string): Array<Array<string>> {
    const input = text.charCodeAt(0) === 0xFEFF ? text.slice(1) : text
    const rows: Array<Array<string>> = []
    let row: Array<string> = []
    let cell = ''
    let quoted = false

    for (let i = 0; i < input.length; i++) {
        const char = input[i]
        if (quoted) {
            if (char === '"') {
                if (input[i + 1] === '"') {
                    cell += '"'
                    i++
                } else {
                    quoted = false
                }
            } else {
                cell += char
            }
            continue
        }
        if (char === '"') {
            quoted = true
        } else if (char === ',') {
            row.push(cell)
            cell = ''
        } else if (char === '\n' || char === '\r') {
            if (char === '\r' && input[i + 1] === '\n') i++
            row.push(cell)
            rows.push(row)
            row = []
            cell = ''
        } else {
            cell += char
        }
    }
    if (cell !== '' || row.length > 0) {
        row.push(cell)
        rows.push(row)
    }
    return rows.filter(cells => cells.some(value => value.trim() !== ''))
}

/** Parses CSV with a header row into objects keyed by lower-cased, trimmed header names. */
export function parseCsvObjects (text: string): Array<Record<string, string>> {
    const [header, ...rows] = parseCsv(text)
    if (!header) return []
    const keys = header.map(name => name.trim().toLowerCase())
    return rows.map(cells => {
        const record: Record<string, string> = {}
        keys.forEach((key, index) => {
            record[key] = (cells[index] || '').trim()
        })
        return record
    })
}

/** Starts a browser download of the CSV (with a BOM so Excel reads UTF-8). */
export function downloadCsv (fileName: string, csv: string): void {
    const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = fileName
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    setTimeout(() => URL.revokeObjectURL(url), 1000)
}
