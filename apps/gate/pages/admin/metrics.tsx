/**
 * Pilot numbers for the week-14 decision: how fast hosts answer, how much of the gate's traffic
 * goes through the app, and how many hosts and guard phones are actually in use.
 * Reads pilotMetrics (contracts/CHANGES-2.1.md section 2); site admins only.
 */
import { Col, Row, Table } from 'antd'
import React, { useMemo, useState } from 'react'

import { useQuery } from '@open-condo/next/apollo'
import { Alert, Button, Input, Space, Spin, Typography } from '@open-condo/ui'
import { colors } from '@open-condo/ui/colors'

import { AdminLayout, AdminSiteContext } from '@gate/domains/gate/components/admin/AdminLayout'
import { buildCsv, downloadCsv } from '@gate/domains/gate/components/admin/csv'
import { humanize } from '@gate/domains/gate/components/admin/format'
import {
    dailyCsvColumns,
    dailyRows,
    defaultRange,
    headlineItems,
    outcomeRows,
    PilotMetrics,
    queryWindow,
} from '@gate/domains/gate/components/admin/metrics'
import { MetricsChart } from '@gate/domains/gate/components/admin/metricsChart'
import { PILOT_METRICS_QUERY } from '@gate/domains/gate/components/admin/metricsQuery'

const Figure: React.FC<{ label: string, value: string, hint?: string }> = ({ label, value, hint }) => (
    <div style={{ border: `1px solid ${colors.gray[3]}`, borderRadius: 12, padding: 16, height: '100%' }}>
        <Space direction='vertical' size={4}>
            <Typography.Text type='secondary' size='small'>{label}</Typography.Text>
            <Typography.Title level={3}>{value}</Typography.Title>
            {hint ? <Typography.Text type='secondary' size='small'>{hint}</Typography.Text> : null}
        </Space>
    </div>
)

function errorMessage (error: unknown): string {
    const text = error && typeof error === 'object' && 'message' in error ? String((error as Error).message) : String(error)
    if (/Cannot query field "pilotMetrics"/.test(text)) return 'This Gate server does not have pilot metrics yet. Update it to contract 2.1.'
    return text
}

const Metrics: React.FC<{ ctx: AdminSiteContext }> = ({ ctx }) => {
    const { siteId, terms, tz, site } = ctx
    const [range, setRange] = useState(() => defaultRange(tz))
    const period = useMemo(() => queryWindow(range.from, range.to, tz), [range, tz])
    const { data, loading, error, refetch } = useQuery(PILOT_METRICS_QUERY, {
        variables: { siteId, from: period ? period.from : '', to: period ? period.to : '' },
        skip: !period,
        fetchPolicy: 'network-only',
    })
    const metrics: PilotMetrics | null = data && data.metrics ? data.metrics : null
    const rows = useMemo(() => (metrics ? dailyRows(metrics.entriesByDay) : []), [metrics])
    const headlines = useMemo(() => (metrics ? headlineItems(metrics, terms) : []), [metrics, terms])
    const outcomes = useMemo(() => (metrics ? outcomeRows(metrics) : []), [metrics])

    const exportDaily = () => {
        downloadCsv(`pilot-${site.name}-${range.from}-to-${range.to}.csv`.replace(/[^\w.-]+/g, '-'), buildCsv(rows, dailyCsvColumns(terms)))
    }

    return (
        <Space direction='vertical' size={24} width='100%'>
            <Space size={12} align='center' wrap>
                <Input type='date' value={range.from} onChange={(event) => setRange(prev => ({ ...prev, from: event.target.value }))} aria-label='From' />
                <Typography.Text type='secondary'>to</Typography.Text>
                <Input type='date' value={range.to} onChange={(event) => setRange(prev => ({ ...prev, to: event.target.value }))} aria-label='To' />
                <Button type='secondary' onClick={() => setRange(defaultRange(tz))}>Last 14 days</Button>
                <Button type='secondary' onClick={() => refetch()} disabled={!period || loading}>Refresh</Button>
                <Typography.Text type='secondary' size='small'>Dates in {tz}</Typography.Text>
            </Space>

            {!period ? <Alert type='warning' showIcon message='Choose a start date on or before the end date' /> : null}
            {error ? <Alert type='error' showIcon message='Could not load the pilot numbers' description={errorMessage(error)} /> : null}
            {loading && !metrics ? <Spin /> : null}

            {metrics ? (
                <>
                    <Row gutter={[16, 16]}>
                        {headlines.map(item => (
                            <Col key={item.key} xs={24} sm={12} lg={8} xl={6}>
                                <Figure label={item.label} value={item.value} hint={item.hint} />
                            </Col>
                        ))}
                    </Row>

                    <Space direction='vertical' size={12} width='100%'>
                        <Typography.Title level={4}>Entries per day</Typography.Title>
                        <MetricsChart rows={rows} terms={terms} />
                    </Space>

                    {outcomes.length ? (
                        <Space direction='vertical' size={8} width='100%'>
                            <Typography.Title level={4}>{terms.visits} by outcome</Typography.Title>
                            <Space size={24} wrap>
                                {outcomes.map(row => (
                                    <Typography.Text key={row.outcome}>{humanize(row.outcome)}: <Typography.Text strong>{row.count}</Typography.Text></Typography.Text>
                                ))}
                            </Space>
                        </Space>
                    ) : null}

                    <Space direction='vertical' size={12} width='100%'>
                        <Row justify='space-between' align='middle'>
                            <Col><Typography.Title level={4}>Daily table</Typography.Title></Col>
                            <Col><Button type='secondary' onClick={exportDaily} disabled={!rows.length}>Export CSV</Button></Col>
                        </Row>
                        <Table
                            rowKey='date'
                            size='small'
                            pagination={false}
                            dataSource={rows}
                            columns={[
                                { title: 'Date', dataIndex: 'date', key: 'date' },
                                { title: terms.visits, dataIndex: 'visits', key: 'visits', align: 'right' },
                                { title: terms.passes, dataIndex: 'passes', key: 'passes', align: 'right' },
                                { title: terms.regularVisitors, dataIndex: 'regular', key: 'regular', align: 'right' },
                                { title: terms.deliveries, dataIndex: 'deliveries', key: 'deliveries', align: 'right' },
                                { title: 'Total', dataIndex: 'total', key: 'total', align: 'right' },
                            ]}
                        />
                    </Space>
                </>
            ) : null}
        </Space>
    )
}

const AdminMetricsPage = () => (
    <AdminLayout section='metrics' title={() => 'Pilot numbers'}>
        {ctx => <Metrics ctx={ctx} />}
    </AdminLayout>
)

export default AdminMetricsPage
