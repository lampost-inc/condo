/**
 * Exports every row matching a filter (not just the loaded page) to CSV.
 * Pages through the list query 100 rows at a time.
 */
import { useCallback, useState } from 'react'

import { useApolloClient } from '@open-condo/next/apollo'

import { buildCsv, CsvColumn, downloadCsv } from '@gate/domains/gate/components/admin/csv'

const PAGE = 100
const MAX_ROWS = 50000

type Documents = { GET_ALL_OBJS_QUERY: unknown }

export function useCsvExport<Row> (documents: Documents) {
    const client = useApolloClient()
    const [exporting, setExporting] = useState(false)
    const [exportError, setExportError] = useState<string | null>(null)

    const exportCsv = useCallback(async (fileName: string, where: Record<string, unknown>, sortBy: Array<string>, columns: Array<CsvColumn<Row>>) => {
        setExporting(true)
        setExportError(null)
        try {
            const rows: Array<Row> = []
            for (let skip = 0; skip < MAX_ROWS; skip += PAGE) {
                const { data } = await client.query({
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    query: documents.GET_ALL_OBJS_QUERY as any,
                    variables: { where, sortBy, first: PAGE, skip },
                    fetchPolicy: 'network-only',
                })
                const page: Array<Row> = (data && data.objs) || []
                rows.push(...page)
                if (page.length < PAGE) break
            }
            downloadCsv(fileName, buildCsv(rows, columns))
            return rows.length
        } catch (error) {
            setExportError(error && error.message ? error.message : String(error))
            return 0
        } finally {
            setExporting(false)
        }
    }, [client, documents])

    return { exportCsv, exporting, exportError }
}
