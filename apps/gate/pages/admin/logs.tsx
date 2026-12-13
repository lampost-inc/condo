/**
 * Logs: visits, entries (with "inside now"), deliveries and attendance.
 * Each tab filters on the server and exports every matching row to CSV.
 */
import { Select as SearchSelect, Table } from 'antd'
import React, { useMemo, useState } from 'react'

import { Alert, Button, Checkbox, Input, Select, Space, Tabs, Tag, Typography } from '@open-condo/ui'

import { AdminLayout, AdminSiteContext } from '@gate/domains/gate/components/admin/AdminLayout'
import { CsvColumn } from '@gate/domains/gate/components/admin/csv'
import { dayBoundary, formatCsvDateTime, formatDateTime, humanize, minutesBetween } from '@gate/domains/gate/components/admin/format'
import { Attendance, Delivery, EntryLog, Gate, HostLocation, Visit } from '@gate/domains/gate/hooks/admin/clientSchema'
import { AdminAttendance, AdminDelivery, AdminEntryLog, AdminVisit } from '@gate/domains/gate/hooks/admin/gql'
import { useCsvExport } from '@gate/domains/gate/hooks/admin/useCsvExport'

const PAGE_SIZE = 25
const VISIT_STATUSES = ['pending', 'approved', 'denied', 'leave_at_gate', 'no_response', 'cancelled']
const DELIVERY_STATUSES = ['at_gate', 'collected', 'returned']
const ENTRY_KINDS = ['visit', 'pass', 'regular_visitor', 'delivery']

type Filters = { gateId: string, from: string, to: string, status: string, locationId: string }

const STATUS_COLOURS: Record<string, [string, string]> = {
    approved: ['#d8f5e3', '#1a7a3e'],
    collected: ['#d8f5e3', '#1a7a3e'],
    denied: ['#fde2e1', '#b42318'],
    no_response: ['#fff1d6', '#9a5b00'],
    pending: ['#e6f4ff', '#0958d9'],
    at_gate: ['#e6f4ff', '#0958d9'],
    leave_at_gate: ['#f1e8ff', '#6b2bb8'],
}

function StatusTag ({ value }: { value: string }) {
    const colours = STATUS_COLOURS[value]
    return colours ? <Tag bgColor={colours[0]} textColor={colours[1]}>{humanize(value)}</Tag> : <Tag>{humanize(value)}</Tag>
}

/** Gate, date range, status and location filters shared by the tabs. */
const FilterBar: React.FC<{
    ctx: AdminSiteContext
    filters: Filters
    onChange: (filters: Filters) => void
    statuses?: Array<string>
    statusLabel?: string
    extra?: React.ReactNode
}> = ({ ctx, filters, onChange, statuses, statusLabel = 'Status', extra }) => {
    const { siteId, terms } = ctx
    const { objs: gates } = Gate.useAllObjects({ where: { site: { id: siteId } }, sortBy: ['name_ASC'] })
    const { objs: locations } = HostLocation.useAllObjects({ where: { site: { id: siteId } }, sortBy: ['name_ASC'] })
    const set = (patch: Partial<Filters>) => onChange({ ...filters, ...patch })

    return (
        <Space size={12} align='center' wrap>
            <Select
                value={filters.gateId}
                options={[{ label: 'All gates', value: '' }, ...(gates || []).map(gate => ({ label: gate.name, value: gate.id }))]}
                onChange={(value) => set({ gateId: String(value || '') })}
                displayMode='fit-content'
            />
            <Input type='date' value={filters.from} onChange={(event) => set({ from: event.target.value })} aria-label='From' />
            <Typography.Text type='secondary'>to</Typography.Text>
            <Input type='date' value={filters.to} onChange={(event) => set({ to: event.target.value })} aria-label='To' />
            {statuses ? (
                <Select
                    value={filters.status}
                    options={[{ label: `Any ${statusLabel.toLowerCase()}`, value: '' }, ...statuses.map(status => ({ label: humanize(status), value: status }))]}
                    onChange={(value) => set({ status: String(value || '') })}
                    displayMode='fit-content'
                />
            ) : null}
            <SearchSelect
                showSearch
                allowClear
                optionFilterProp='label'
                placeholder={`Any ${terms.hostLocation.toLowerCase()}`}
                style={{ minWidth: 200 }}
                value={filters.locationId || undefined}
                options={(locations || []).map(location => ({ label: location.name, value: location.id }))}
                onChange={(value: string) => set({ locationId: value || '' })}
            />
            {extra}
        </Space>
    )
}

function dateFilter (field: string, filters: Filters, tz: string) {
    const where: Record<string, unknown> = {}
    const from = dayBoundary(filters.from, tz, 'start')
    const to = dayBoundary(filters.to, tz, 'end')
    if (from) where[`${field}_gte`] = from
    if (to) where[`${field}_lte`] = to
    return where
}

const EMPTY_FILTERS: Filters = { gateId: '', from: '', to: '', status: '', locationId: '' }

function useTabState () {
    const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS)
    const [page, setPage] = useState(1)
    const change = (next: Filters) => { setPage(1); setFilters(next) }
    return { filters, page, setPage, change }
}

const ExportButton: React.FC<{ onClick: () => void, exporting: boolean }> = ({ onClick, exporting }) => (
    <Button type='secondary' loading={exporting} onClick={onClick}>Export CSV</Button>
)

const VisitsTab: React.FC<{ ctx: AdminSiteContext }> = ({ ctx }) => {
    const { siteId, tz, terms, site } = ctx
    const { filters, page, setPage, change } = useTabState()
    const where = useMemo(() => {
        const filter: Record<string, unknown> = { gate: filters.gateId ? { id: filters.gateId } : { site: { id: siteId } }, ...dateFilter('createdAt', filters, tz) }
        if (filters.status) filter.status = filters.status
        if (filters.locationId) filter.hostLocation = { id: filters.locationId }
        return filter
    }, [filters, siteId, tz])
    const { objs, count, loading } = Visit.useObjects({ where, sortBy: ['createdAt_DESC'], first: PAGE_SIZE, skip: (page - 1) * PAGE_SIZE })
    const { exportCsv, exporting, exportError } = useCsvExport(AdminVisit)
    const columns: Array<CsvColumn<Record<string, any>>> = [ // eslint-disable-line @typescript-eslint/no-explicit-any
        { title: 'Arrived', value: row => formatCsvDateTime(row.createdAt, tz) },
        { title: 'Gate', value: row => row.gate && row.gate.name },
        { title: terms.hostLocation, value: row => row.hostLocation && row.hostLocation.name },
        { title: 'Visitor', value: row => row.visitorName },
        { title: 'Phone', value: row => row.visitorPhone },
        { title: 'Purpose', value: row => row.purpose },
        { title: 'Status', value: row => row.status },
        { title: 'Decided by', value: row => row.decidedBy && row.decidedBy.name },
        { title: 'Decided at', value: row => formatCsvDateTime(row.decidedAt, tz) },
        { title: 'Escalation level', value: row => row.escalationLevel },
    ]

    return (
        <Space direction='vertical' size={16} width='100%'>
            <FilterBar ctx={ctx} filters={filters} onChange={change} statuses={VISIT_STATUSES}
                extra={<ExportButton exporting={exporting} onClick={() => exportCsv(`${site.name} visits.csv`, where, ['createdAt_DESC'], columns)} />} />
            {exportError ? <Alert type='error' showIcon message='Export failed' description={exportError} /> : null}
            <Table
                rowKey='id'
                loading={loading}
                dataSource={objs}
                pagination={{ current: page, pageSize: PAGE_SIZE, total: count || 0, onChange: setPage, showSizeChanger: false }}
                columns={[
                    { title: 'Arrived', key: 'createdAt', render: (_, row) => formatDateTime(row.createdAt, tz) },
                    { title: 'Gate', key: 'gate', render: (_, row) => row.gate ? row.gate.name : '' },
                    { title: terms.hostLocation, key: 'location', render: (_, row) => row.hostLocation ? row.hostLocation.name : '' },
                    { title: terms.visit, dataIndex: 'visitorName', key: 'visitorName' },
                    { title: 'Purpose', key: 'purpose', render: (_, row) => humanize(row.purpose) },
                    { title: 'Status', key: 'status', render: (_, row) => <StatusTag value={row.status} /> },
                    { title: 'Decided by', key: 'decidedBy', render: (_, row) => row.decidedBy ? row.decidedBy.name : '' },
                ]}
            />
        </Space>
    )
}

const EntriesTab: React.FC<{ ctx: AdminSiteContext }> = ({ ctx }) => {
    const { siteId, tz, terms, site } = ctx
    const { filters, page, setPage, change } = useTabState()
    const [insideOnly, setInsideOnly] = useState(false)
    const where = useMemo(() => {
        const filter: Record<string, unknown> = { ...dateFilter('inAt', filters, tz) }
        if (filters.gateId) filter.gate = { id: filters.gateId }
        else filter.site = { id: siteId }
        if (filters.status) filter.kind = filters.status
        if (filters.locationId) filter.hostLocation = { id: filters.locationId }
        if (insideOnly) filter.outAt_is_null = true
        return filter
    }, [filters, siteId, tz, insideOnly])
    const { objs, count, loading } = EntryLog.useObjects({ where, sortBy: ['inAt_DESC'], first: PAGE_SIZE, skip: (page - 1) * PAGE_SIZE })
    const { exportCsv, exporting, exportError } = useCsvExport(AdminEntryLog)
    const kindLabel = (kind: string) => ({
        visit: terms.visit,
        pass: terms.pass,
        regular_visitor: terms.regularVisitor,
        delivery: terms.delivery,
    }[kind] || humanize(kind))
    const columns: Array<CsvColumn<Record<string, any>>> = [ // eslint-disable-line @typescript-eslint/no-explicit-any
        { title: 'In', value: row => formatCsvDateTime(row.inAt, tz) },
        { title: 'Out', value: row => formatCsvDateTime(row.outAt, tz) },
        { title: 'Minutes inside', value: row => minutesBetween(row.inAt, row.outAt) },
        { title: 'Gate', value: row => row.gate && row.gate.name },
        { title: 'Exit gate', value: row => row.exitGate && row.exitGate.name },
        { title: 'Who', value: row => row.personName },
        { title: 'Kind', value: row => kindLabel(row.kind) },
        { title: terms.hostLocation, value: row => row.hostLocation && row.hostLocation.name },
    ]

    return (
        <Space direction='vertical' size={16} width='100%'>
            <FilterBar ctx={ctx} filters={filters} onChange={change} statuses={ENTRY_KINDS} statusLabel='Kind'
                extra={(
                    <Space size={12} align='center'>
                        <Checkbox label='Inside now' checked={insideOnly} onChange={(event) => { setPage(1); setInsideOnly(event.target.checked) }} />
                        <ExportButton exporting={exporting} onClick={() => exportCsv(`${site.name} entries.csv`, where, ['inAt_DESC'], columns)} />
                    </Space>
                )} />
            {exportError ? <Alert type='error' showIcon message='Export failed' description={exportError} /> : null}
            {insideOnly ? <Typography.Text type='secondary'>{`${count || 0} people inside now`}</Typography.Text> : null}
            <Table
                rowKey='id'
                loading={loading}
                dataSource={objs}
                pagination={{ current: page, pageSize: PAGE_SIZE, total: count || 0, onChange: setPage, showSizeChanger: false }}
                columns={[
                    { title: 'In', key: 'inAt', render: (_, row) => formatDateTime(row.inAt, tz) },
                    { title: 'Out', key: 'outAt', render: (_, row) => row.outAt ? formatDateTime(row.outAt, tz) : <Tag bgColor='#d8f5e3' textColor='#1a7a3e'>Inside</Tag> },
                    { title: 'Who', dataIndex: 'personName', key: 'personName' },
                    { title: 'Kind', key: 'kind', render: (_, row) => kindLabel(row.kind) },
                    { title: terms.hostLocation, key: 'location', render: (_, row) => row.hostLocation ? row.hostLocation.name : '' },
                    { title: 'Gate', key: 'gate', render: (_, row) => row.gate ? row.gate.name : '' },
                ]}
            />
        </Space>
    )
}

const DeliveriesTab: React.FC<{ ctx: AdminSiteContext }> = ({ ctx }) => {
    const { siteId, tz, terms, site } = ctx
    const { filters, page, setPage, change } = useTabState()
    const where = useMemo(() => {
        const filter: Record<string, unknown> = { gate: filters.gateId ? { id: filters.gateId } : { site: { id: siteId } }, ...dateFilter('receivedAt', filters, tz) }
        if (filters.status) filter.status = filters.status
        if (filters.locationId) filter.hostLocation = { id: filters.locationId }
        return filter
    }, [filters, siteId, tz])
    const { objs, count, loading } = Delivery.useObjects({ where, sortBy: ['receivedAt_DESC'], first: PAGE_SIZE, skip: (page - 1) * PAGE_SIZE })
    const { exportCsv, exporting, exportError } = useCsvExport(AdminDelivery)
    const columns: Array<CsvColumn<Record<string, any>>> = [ // eslint-disable-line @typescript-eslint/no-explicit-any
        { title: 'Received', value: row => formatCsvDateTime(row.receivedAt, tz) },
        { title: 'Collected', value: row => formatCsvDateTime(row.collectedAt, tz) },
        { title: 'Gate', value: row => row.gate && row.gate.name },
        { title: terms.hostLocation, value: row => row.hostLocation && row.hostLocation.name },
        { title: 'Courier', value: row => row.courier },
        { title: 'Note', value: row => row.note },
        { title: 'Status', value: row => row.status },
    ]

    return (
        <Space direction='vertical' size={16} width='100%'>
            <FilterBar ctx={ctx} filters={filters} onChange={change} statuses={DELIVERY_STATUSES}
                extra={<ExportButton exporting={exporting} onClick={() => exportCsv(`${site.name} ${terms.deliveries.toLowerCase()}.csv`, where, ['receivedAt_DESC'], columns)} />} />
            {exportError ? <Alert type='error' showIcon message='Export failed' description={exportError} /> : null}
            <Table
                rowKey='id'
                loading={loading}
                dataSource={objs}
                pagination={{ current: page, pageSize: PAGE_SIZE, total: count || 0, onChange: setPage, showSizeChanger: false }}
                columns={[
                    { title: 'Received', key: 'receivedAt', render: (_, row) => formatDateTime(row.receivedAt, tz) },
                    { title: terms.hostLocation, key: 'location', render: (_, row) => row.hostLocation ? row.hostLocation.name : '' },
                    { title: 'Courier', dataIndex: 'courier', key: 'courier' },
                    { title: 'Status', key: 'status', render: (_, row) => <StatusTag value={row.status} /> },
                    { title: 'Collected', key: 'collectedAt', render: (_, row) => formatDateTime(row.collectedAt, tz) },
                    { title: 'Gate', key: 'gate', render: (_, row) => row.gate ? row.gate.name : '' },
                ]}
            />
        </Space>
    )
}

const AttendanceTab: React.FC<{ ctx: AdminSiteContext }> = ({ ctx }) => {
    const { siteId, tz, terms, site } = ctx
    const { filters, page, setPage, change } = useTabState()
    const where = useMemo(() => {
        const filter: Record<string, unknown> = { gate: filters.gateId ? { id: filters.gateId } : { site: { id: siteId } }, ...dateFilter('inAt', filters, tz) }
        if (filters.locationId) filter.regularVisitor = { hostLocations_some: { id: filters.locationId } }
        return filter
    }, [filters, siteId, tz])
    const { objs, count, loading } = Attendance.useObjects({ where, sortBy: ['inAt_DESC'], first: PAGE_SIZE, skip: (page - 1) * PAGE_SIZE })
    const { exportCsv, exporting, exportError } = useCsvExport(AdminAttendance)
    const columns: Array<CsvColumn<Record<string, any>>> = [ // eslint-disable-line @typescript-eslint/no-explicit-any
        { title: 'Name', value: row => row.regularVisitor && row.regularVisitor.name },
        { title: 'Role', value: row => row.regularVisitor && row.regularVisitor.role },
        { title: 'In', value: row => formatCsvDateTime(row.inAt, tz) },
        { title: 'Out', value: row => formatCsvDateTime(row.outAt, tz) },
        { title: 'Minutes', value: row => minutesBetween(row.inAt, row.outAt) },
        { title: 'Gate', value: row => row.gate && row.gate.name },
    ]

    return (
        <Space direction='vertical' size={16} width='100%'>
            <FilterBar ctx={ctx} filters={filters} onChange={change}
                extra={<ExportButton exporting={exporting} onClick={() => exportCsv(`${site.name} ${terms.attendance.toLowerCase()}.csv`, where, ['inAt_DESC'], columns)} />} />
            {exportError ? <Alert type='error' showIcon message='Export failed' description={exportError} /> : null}
            <Table
                rowKey='id'
                loading={loading}
                dataSource={objs}
                pagination={{ current: page, pageSize: PAGE_SIZE, total: count || 0, onChange: setPage, showSizeChanger: false }}
                columns={[
                    { title: 'Name', key: 'name', render: (_, row) => row.regularVisitor ? row.regularVisitor.name : '' },
                    { title: 'Role', key: 'role', render: (_, row) => row.regularVisitor ? humanize(row.regularVisitor.role) : '' },
                    { title: 'In', key: 'inAt', render: (_, row) => formatDateTime(row.inAt, tz) },
                    { title: 'Out', key: 'outAt', render: (_, row) => row.outAt ? formatDateTime(row.outAt, tz) : <Tag bgColor='#d8f5e3' textColor='#1a7a3e'>Inside</Tag> },
                    { title: 'Minutes', key: 'minutes', render: (_, row) => minutesBetween(row.inAt, row.outAt) ?? '' },
                    { title: 'Gate', key: 'gate', render: (_, row) => row.gate ? row.gate.name : '' },
                ]}
            />
        </Space>
    )
}

const Logs: React.FC<{ ctx: AdminSiteContext }> = ({ ctx }) => {
    const [tab, setTab] = useState('visits')
    const { terms } = ctx
    return (
        <Space direction='vertical' size={16} width='100%'>
            <Tabs
                activeKey={tab}
                onChange={setTab}
                items={[
                    { key: 'visits', label: terms.visits },
                    { key: 'entries', label: 'Entries' },
                    { key: 'deliveries', label: terms.deliveries },
                    { key: 'attendance', label: terms.attendance },
                ]}
            />
            {tab === 'visits' ? <VisitsTab ctx={ctx} /> : null}
            {tab === 'entries' ? <EntriesTab ctx={ctx} /> : null}
            {tab === 'deliveries' ? <DeliveriesTab ctx={ctx} /> : null}
            {tab === 'attendance' ? <AttendanceTab ctx={ctx} /> : null}
        </Space>
    )
}

const AdminLogsPage = () => (
    <AdminLayout section='logs' title={() => 'Logs'}>
        {ctx => <Logs ctx={ctx} />}
    </AdminLayout>
)

export default AdminLogsPage
