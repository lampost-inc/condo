/**
 * Host locations (flats / departments) and their hosts (residents / employees).
 * Factory sites can import employees from a CSV file.
 */
import { Table } from 'antd'
import React, { useMemo, useState } from 'react'

import { Alert, Button, Checkbox, Input, Modal, Space, Tag, Typography } from '@open-condo/ui'

import { AdminLayout, AdminSiteContext } from '@gate/domains/gate/components/admin/AdminLayout'
import { inBatches, ImportPlan, planEmployeeImport } from '@gate/domains/gate/components/admin/employeeImport'
import { errorText, Field } from '@gate/domains/gate/components/admin/Field'
import { Host, HostLocation } from '@gate/domains/gate/hooks/admin/clientSchema'

const BATCH_SIZE = 25
const PAGE_SIZE = 20
const SAMPLE_CSV = 'name,phone,department,escalationOrder,isLocationHead\nRavi Patel,+919800000001,Quality,1,no\nMeena Shah,+919800000002,Quality,2,yes\n'

type HostDraft = { id?: string, name: string, phone: string, escalationOrder: string, receivesApprovals: boolean, isLocationHead: boolean }

const Hosts: React.FC<{ ctx: AdminSiteContext, location: { id: string, name: string } }> = ({ ctx, location }) => {
    const { siteId, terms, isFactory } = ctx
    const { objs: hosts, loading, refetch } = Host.useAllObjects({ where: { hostLocation: { id: location.id } }, sortBy: ['escalationOrder_ASC', 'name_ASC'] })
    const create = Host.useCreate({ site: { connect: { id: siteId } }, hostLocation: { connect: { id: location.id } } }, () => refetch())
    const update = Host.useUpdate({}, () => refetch())
    const remove = Host.useSoftDelete(() => refetch())
    const [draft, setDraft] = useState<HostDraft | null>(null)
    const [error, setError] = useState<string | null>(null)

    const save = async () => {
        if (!draft) return
        const order = Number(draft.escalationOrder)
        if (!draft.name.trim()) return setError('Name is required')
        if (!Number.isInteger(order) || order < 1) return setError('Escalation order must be a whole number from 1')
        const values = {
            name: draft.name.trim(),
            phone: draft.phone.replace(/[\s()-]/g, '') || null,
            escalationOrder: order,
            receivesApprovals: draft.receivesApprovals,
            isLocationHead: isFactory ? draft.isLocationHead : false,
        }
        try {
            if (draft.id) await update(values, { id: draft.id })
            else await create(values)
            setDraft(null)
        } catch (e) {
            setError(errorText(e))
        }
    }

    return (
        <Space direction='vertical' size={12} width='100%'>
            <Space size={16} align='center'>
                <Typography.Title level={4}>{`${terms.hosts} of ${location.name}`}</Typography.Title>
                <Button type='secondary' compact onClick={() => {
                    setError(null)
                    setDraft({ name: '', phone: '', escalationOrder: String((hosts || []).length + 1), receivesApprovals: true, isLocationHead: false })
                }}>{`Add ${terms.host.toLowerCase()}`}</Button>
            </Space>
            <Table
                rowKey='id'
                size='small'
                loading={loading}
                dataSource={hosts}
                pagination={false}
                columns={[
                    { title: 'Asked', dataIndex: 'escalationOrder', key: 'escalationOrder', width: 70 },
                    { title: 'Name', dataIndex: 'name', key: 'name' },
                    { title: 'Phone', dataIndex: 'phone', key: 'phone' },
                    {
                        title: '',
                        key: 'tags',
                        render: (_, host) => (
                            <Space size={4}>
                                {host.condoUserId ? <Tag>Condo account</Tag> : null}
                                {host.isLocationHead ? <Tag bgColor='#e6f4ff' textColor='#0958d9'>Head</Tag> : null}
                                {host.receivesApprovals ? null : <Tag>No approvals</Tag>}
                            </Space>
                        ),
                    },
                    {
                        title: '',
                        key: 'actions',
                        render: (_, host) => (
                            <Space size={8}>
                                <Button type='secondary' compact onClick={() => {
                                    setError(null)
                                    setDraft({
                                        id: host.id,
                                        name: host.name || '',
                                        phone: host.phone || '',
                                        escalationOrder: String(host.escalationOrder || 1),
                                        receivesApprovals: Boolean(host.receivesApprovals),
                                        isLocationHead: Boolean(host.isLocationHead),
                                    })
                                }}>Edit</Button>
                                <Button type='secondary' compact onClick={() => remove(host)}>Remove</Button>
                            </Space>
                        ),
                    },
                ]}
            />
            <Modal
                open={Boolean(draft)}
                title={draft && draft.id ? `Edit ${terms.host.toLowerCase()}` : `Add ${terms.host.toLowerCase()} to ${location.name}`}
                onCancel={() => setDraft(null)}
                footer={<Button type='primary' onClick={save}>Save</Button>}
            >
                {draft ? (
                    <Space direction='vertical' size={16} width='100%'>
                        <Field label='Name'><Input value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} /></Field>
                        <Field label='Phone'><Input inputMode='tel' value={draft.phone} onChange={(event) => setDraft({ ...draft, phone: event.target.value })} /></Field>
                        <Field label='Order asked' hint={`1 is asked first when a ${terms.visit.toLowerCase()} arrives`}>
                            <Input inputMode='numeric' value={draft.escalationOrder} onChange={(event) => setDraft({ ...draft, escalationOrder: event.target.value })} />
                        </Field>
                        <Checkbox label={`Asked to approve ${terms.visits.toLowerCase()}`} checked={draft.receivesApprovals} onChange={(event) => setDraft({ ...draft, receivesApprovals: event.target.checked })} />
                        {isFactory ? (
                            <Checkbox label={`${terms.hostLocation} head (asked when nobody else answers)`} checked={draft.isLocationHead} onChange={(event) => setDraft({ ...draft, isLocationHead: event.target.checked })} />
                        ) : null}
                        {error ? <Alert type='error' showIcon message={error} /> : null}
                    </Space>
                ) : null}
            </Modal>
        </Space>
    )
}

type ImportState = { plan: ImportPlan, done: number, failed: Array<string>, running: boolean, finished: boolean }

const EmployeeImport: React.FC<{ ctx: AdminSiteContext, onDone: () => void }> = ({ ctx, onDone }) => {
    const { siteId, terms } = ctx
    const [open, setOpen] = useState(false)
    const [state, setState] = useState<ImportState | null>(null)
    const { objs: existingLocations, refetch: refetchLocations } = HostLocation.useAllObjects({ where: { site: { id: siteId } } })
    const createLocation = HostLocation.useCreate({ site: { connect: { id: siteId } } })
    const createHosts = Host.useCreateMany({ site: { connect: { id: siteId } } })

    const readFile = async (file: File) => {
        const text = await file.text()
        setState({ plan: planEmployeeImport(text), done: 0, failed: [], running: false, finished: false })
    }

    const run = async () => {
        if (!state) return
        setState({ ...state, running: true })
        const failed: Array<string> = []
        const locationIds = new Map<string, string>()
        for (const location of existingLocations || []) locationIds.set(String(location.name).toLowerCase(), location.id)
        for (const department of state.plan.departments) {
            if (locationIds.has(department.toLowerCase())) continue
            try {
                const created = await createLocation({ name: department })
                locationIds.set(department.toLowerCase(), created.id)
            } catch (e) {
                failed.push(`${terms.hostLocation} "${department}": ${errorText(e)}`)
            }
        }
        let done = 0
        const ready = state.plan.employees.filter(employee => locationIds.has(employee.department.toLowerCase()))
        for (const batch of inBatches(ready, BATCH_SIZE)) {
            try {
                await createHosts(batch.map(employee => ({
                    hostLocation: { connect: { id: locationIds.get(employee.department.toLowerCase()) } },
                    name: employee.name,
                    phone: employee.phone,
                    escalationOrder: employee.escalationOrder,
                    isLocationHead: employee.isLocationHead,
                    receivesApprovals: true,
                })))
                done += batch.length
            } catch (e) {
                failed.push(`Lines ${batch[0].line}–${batch[batch.length - 1].line}: ${errorText(e)}`)
            }
            const progress = { done, failed: [...failed] }
            setState(prev => prev ? { ...prev, ...progress } : prev)
        }
        setState(prev => prev ? { ...prev, done, failed, running: false, finished: true } : prev)
        await refetchLocations()
        onDone()
    }

    const plan = state ? state.plan : null

    return (
        <>
            <Button type='secondary' onClick={() => { setState(null); setOpen(true) }}>{`Import ${terms.hosts.toLowerCase()} from CSV`}</Button>
            <Modal
                open={open}
                title={`Import ${terms.hosts.toLowerCase()}`}
                width='big'
                onCancel={() => { if (!state || !state.running) setOpen(false) }}
                footer={plan && !state.finished ? (
                    <Button type='primary' disabled={state.running || plan.employees.length === 0} loading={state.running} onClick={run}>
                        {`Import ${plan.employees.length} ${terms.hosts.toLowerCase()}`}
                    </Button>
                ) : null}
            >
                <Space direction='vertical' size={16} width='100%'>
                    <Typography.Text>
                        {`A CSV file with the columns name, phone, department, escalationOrder (optional, 1 = asked first) and isLocationHead (yes or no). Missing ${terms.hostLocations.toLowerCase()} are created.`}
                    </Typography.Text>
                    <Typography.Text type='secondary' size='small'>{`Example:\n${SAMPLE_CSV}`}</Typography.Text>
                    <input type='file' accept='.csv,text/csv' disabled={Boolean(state && state.running)} onChange={(event) => {
                        const file = event.target.files && event.target.files[0]
                        if (file) readFile(file)
                    }} />
                    {plan ? (
                        <Space direction='vertical' size={8} width='100%'>
                            <Typography.Text>
                                {`${plan.employees.length} ${terms.hosts.toLowerCase()} in ${plan.departments.length} ${terms.hostLocations.toLowerCase()}: ${plan.departments.join(', ')}`}
                            </Typography.Text>
                            {plan.issues.length ? (
                                <Alert
                                    type='warning'
                                    showIcon
                                    message={`${plan.issues.length} rows will be skipped`}
                                    description={plan.issues.slice(0, 20).map(issue => `Line ${issue.line}: ${issue.message}`).join('\n')}
                                />
                            ) : null}
                            {state.running || state.finished ? <Typography.Text>{`Imported ${state.done} of ${plan.employees.length}`}</Typography.Text> : null}
                            {state.failed.length ? <Alert type='error' showIcon message='Some rows failed' description={state.failed.join('\n')} /> : null}
                            {state.finished && !state.failed.length ? <Alert type='success' showIcon message='Import finished' /> : null}
                        </Space>
                    ) : null}
                </Space>
            </Modal>
        </>
    )
}

const Locations: React.FC<{ ctx: AdminSiteContext }> = ({ ctx }) => {
    const { siteId, terms, isFactory } = ctx
    const [search, setSearch] = useState('')
    const [page, setPage] = useState(1)
    const [selected, setSelected] = useState<{ id: string, name: string } | null>(null)
    const [newName, setNewName] = useState<string | null>(null)
    const [error, setError] = useState<string | null>(null)
    const where = useMemo(() => {
        const filter: Record<string, unknown> = { site: { id: siteId } }
        if (search.trim()) filter.name_contains_i = search.trim()
        return filter
    }, [siteId, search])
    const { objs: locations, count, loading, refetch } = HostLocation.useObjects({ where, sortBy: ['name_ASC'], first: PAGE_SIZE, skip: (page - 1) * PAGE_SIZE })
    const create = HostLocation.useCreate({ site: { connect: { id: siteId } } }, () => refetch())

    const addLocation = async () => {
        if (!newName || !newName.trim()) return setError('Enter a name')
        try {
            await create({ name: newName.trim() })
            setNewName(null)
        } catch (e) {
            setError(errorText(e))
        }
    }

    return (
        <Space direction='vertical' size={16} width='100%'>
            <Space size={12} align='center' wrap>
                <Input placeholder={`Search ${terms.hostLocations.toLowerCase()}`} value={search} allowClear onChange={(event) => { setPage(1); setSearch(event.target.value) }} />
                <Button type='secondary' onClick={() => { setError(null); setNewName('') }}>{`Add ${terms.hostLocation.toLowerCase()}`}</Button>
                {isFactory ? <EmployeeImport ctx={ctx} onDone={() => refetch()} /> : null}
            </Space>
            {!isFactory ? (
                <Typography.Text type='secondary' size='small'>
                    {`${terms.hostLocations} and ${terms.hosts.toLowerCase()} with a Condo account are added automatically when a ${terms.host.toLowerCase()} signs in to the app.`}
                </Typography.Text>
            ) : null}
            <Table
                rowKey='id'
                loading={loading}
                dataSource={locations}
                pagination={{ current: page, pageSize: PAGE_SIZE, total: count || 0, onChange: setPage, showSizeChanger: false }}
                rowClassName={(location) => selected && selected.id === location.id ? 'ant-table-row-selected' : ''}
                onRow={(location) => ({ onClick: () => setSelected({ id: location.id, name: location.name }), style: { cursor: 'pointer' } })}
                columns={[
                    { title: terms.hostLocation, dataIndex: 'name', key: 'name' },
                    { title: 'Condo unit', key: 'unit', render: (_, location) => location.condoUnitName ? `${location.condoUnitName}${location.condoUnitType ? ` (${location.condoUnitType})` : ''}` : '' },
                ]}
            />
            {selected ? <Hosts ctx={ctx} location={selected} /> : (
                <Typography.Text type='secondary'>{`Pick a ${terms.hostLocation.toLowerCase()} to see its ${terms.hosts.toLowerCase()}.`}</Typography.Text>
            )}
            <Modal open={newName !== null} title={`Add ${terms.hostLocation.toLowerCase()}`} onCancel={() => setNewName(null)} footer={<Button type='primary' onClick={addLocation}>Save</Button>}>
                <Space direction='vertical' size={16} width='100%'>
                    <Field label='Name' hint={isFactory ? 'e.g. Quality, Stores, Reception' : 'e.g. A-101'}>
                        <Input value={newName || ''} onChange={(event) => setNewName(event.target.value)} />
                    </Field>
                    {error ? <Alert type='error' showIcon message={error} /> : null}
                </Space>
            </Modal>
        </Space>
    )
}

const AdminHostsPage = () => (
    <AdminLayout section='hosts' title={terms => `${terms.hosts} and ${terms.hostLocations.toLowerCase()}`}>
        {ctx => <Locations ctx={ctx} />}
    </AdminLayout>
)

export default AdminHostsPage
