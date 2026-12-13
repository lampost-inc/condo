import { buildCsv, parseCsv, parseCsvObjects } from './csv'
import { inBatches, planEmployeeImport } from './employeeImport'

describe('admin csv', () => {
    it('quotes commas, quotes and newlines and neutralises formulas', () => {
        const csv = buildCsv(
            [{ name: 'Mehta, R', note: 'said "hi"\nthen left', formula: '=SUM(A1)' }],
            [
                { title: 'Name', value: row => row.name },
                { title: 'Note', value: row => row.note },
                { title: 'Formula', value: row => row.formula },
            ],
        )
        expect(csv).toEqual('Name,Note,Formula\r\n"Mehta, R","said ""hi""\nthen left",\'=SUM(A1)\r\n')
    })

    it('writes empty cells for null and undefined', () => {
        const csv = buildCsv([{ a: null, b: undefined, c: 0 }], [
            { title: 'a', value: row => row.a },
            { title: 'b', value: row => row.b },
            { title: 'c', value: row => row.c },
        ])
        expect(csv.split('\r\n')[1]).toEqual(',,0')
    })

    it('parses what it builds', () => {
        const rows = [{ x: 'a,b', y: 'line1\nline2', z: 'plain' }]
        const csv = buildCsv(rows, [
            { title: 'x', value: row => row.x },
            { title: 'y', value: row => row.y },
            { title: 'z', value: row => row.z },
        ])
        expect(parseCsv(csv)).toEqual([['x', 'y', 'z'], ['a,b', 'line1\nline2', 'plain']])
    })

    it('handles a BOM, CRLF and blank lines', () => {
        const text = '﻿Name,Phone\r\n\r\nAsha,+919800000001\r\n'
        expect(parseCsvObjects(text)).toEqual([{ name: 'Asha', phone: '+919800000001' }])
    })
})

describe('employee import plan', () => {
    const header = 'Name,Phone,Department,EscalationOrder,IsLocationHead'

    it('groups employees by department, keeping the first spelling', () => {
        const plan = planEmployeeImport([
            header,
            'Ravi Patel,+91 98000 00001,Quality,1,no',
            'Meena Shah,9800000002,quality,2,yes',
            'Imran Khan,,Stores,,',
        ].join('\n'))
        expect(plan.issues).toEqual([])
        expect(plan.departments).toEqual(['Quality', 'Stores'])
        expect(plan.employees).toEqual([
            { line: 2, name: 'Ravi Patel', phone: '+919800000001', department: 'Quality', escalationOrder: 1, isLocationHead: false },
            { line: 3, name: 'Meena Shah', phone: '9800000002', department: 'Quality', escalationOrder: 2, isLocationHead: true },
            { line: 4, name: 'Imran Khan', phone: null, department: 'Stores', escalationOrder: 1, isLocationHead: false },
        ])
    })

    it('reports bad rows by line and skips them', () => {
        const plan = planEmployeeImport([
            header,
            ',9800000001,Quality,1,no',
            'No Dept,9800000002,,1,no',
            'Bad Phone,abc,Quality,1,no',
            'Bad Order,9800000003,Quality,0,no',
            'Bad Head,9800000004,Quality,1,maybe',
            'Good One,9800000005,Quality,1,no',
        ].join('\n'))
        expect(plan.issues.map(issue => issue.line)).toEqual([2, 3, 4, 5, 6])
        expect(plan.employees.map(employee => employee.name)).toEqual(['Good One'])
    })

    it('splits into batches', () => {
        expect(inBatches([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]])
        expect(inBatches([], 2)).toEqual([])
    })
})
