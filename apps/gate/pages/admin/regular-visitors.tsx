/**
 * Regular-visitor registry: daily help (society) or contract workers (factory).
 */
import { Select as MultiSelect, Table } from 'antd'
import React, { useMemo, useState } from 'react'

import { Alert, Button, Checkbox, Input, Modal, Select, Space, Switch, Tag, Typography } from '@open-condo/ui'

import { AdminLayout, AdminSiteContext } from '@gate/domains/gate/components/admin/AdminLayout'
import { errorText, Field } from '@gate/domains/gate/components/admin/Field'
import { humanize } from '@gate/domains/gate/components/admin/format'
import { HostLocation, RegularVisitor } from '@gate/domains/gate/hooks/admin/clientSchema'

const SOCIETY_ROLES = ['maid', 'driver', 'cook', 'cleaner', 'nanny', 'other']
const FACTORY_ROLES = ['contractor', 'supplier', 'driver', 'cleaner', 'other']
const PAGE_SIZE = 20

type Draft = {
    id?: string
    name: string
    phone: string
    role: string
    hostLocationIds: Array<string>
    permitExpiresOn: string
    entryAlertsEnabled: boolean
    isActive: boolean
    photo: File | null
    photoUrl: string | null
}

const EMPTY_DRAFT: Draft = {
    name: '', phone: '', role: '', hostLocationIds: [], permitExpiresOn: '', entryAlertsEnabled: true, isActive: true, photo: null, photoUrl: null,
}

const Registry: React.FC<{ ctx: AdminSiteContext }> = ({ ctx }) => {
    const { siteId, terms, isFactory } = ctx
    const [search, setSearch] = useState('')
    const [showInactive, setShowInactive] = useState(false)
    const [page, setPage] = useState(1)
    const [draft, setDraft] = useState<Draft | null>(null)
    const [shown, setShown] = useState<{ name: string, accessCode: string, qrToken: string } | null>(null)
    const [error, setError] = useState<string | null>(null)

    const where = useMemo(() => {
        const filter: Record<string, unknown> = { site: { id: siteId } }
        if (!showInactive) filter.isActive = true
        if (search.trim()) filter.OR = [{ name_contains_i: search.trim() }, { phone_contains: search.trim() }]
        return filter
    }, [siteId, search, showInactive])

    const { objs: visitors, count, loading, refetch } = RegularVisitor.useObjects({
        where, sortBy: ['name_ASC'], first: PAGE_SIZE, skip: (page - 1) * PAGE_SIZE,
    })
    const { objs: locations } = HostLocation.useAllObjects({ where: { site: { id: siteId } }, sortBy: ['name_ASC'] })
    const locationOptions = useMemo(() => (locations || []).map(location => ({ label: location.name, value: location.id })), [locations])

    const create = RegularVisitor.useCreate({ site: { connect: { id: siteId } } }, () => refetch())
    const update = RegularVisitor.useUpdate({}, () => refetch())
    const roles = isFactory ? FACTORY_ROLES : SOCIETY_ROLES

    const save = async () => {
        if (!draft) return
        if (!draft.name.trim()) return setError('Name is required')
        if (!draft.role) return setError('Pick a role')
        if (draft.hostLocationIds.length === 0) return setError(`Link at least one ${terms.hostLocation.toLowerCase()}`)
        if (draft.phone && !/^\+?\d{7,15}$/.test(draft.phone.replace(/[\s()-]/g, ''))) return setError('Phone number looks wrong')
        const values: Record<string, unknown> = {
            name: draft.name.trim(),
            phone: draft.phone ? draft.phone.replace(/[\s()-]/g, '') : null,
            role: draft.role,
            entryAlertsEnabled: draft.entryAlertsEnabled,
            isActive: draft.isActive,
            permitExpiresOn: isFactory && draft.permitExpiresOn ? draft.permitExpiresOn : null,
        }
        if (draft.photo) values.photo = draft.photo
        try {
            if (draft.id) {
                await update({ ...values, hostLocations: { disconnectAll: true, connect: draft.hostLocationIds.map(id => ({ id })) } }, { id: draft.id })
            } else {
                const created = await create({ ...values, hostLocations: { connect: draft.hostLocationIds.map(id => ({ id })) } })
                if (created && created.accessCode) setShown({ name: created.name, accessCode: created.accessCode, qrToken: created.qrToken })
            }
            setDraft(null)
        } catch (e) {
            setError(errorText(e))
        }
    }

    const edit = (visitor) => {
        setError(null)
        setDraft({
            id: visitor.id,
            name: visitor.name || '',
            phone: visitor.phone || '',
            role: visitor.role || '',
            hostLocationIds: (visitor.hostLocations || []).map(location => location.id),
            permitExpiresOn: visitor.permitExpiresOn || '',
            entryAlertsEnabled: Boolean(visitor.entryAlertsEnabled),
            isActive: Boolean(visitor.isActive),
            photo: null,
            photoUrl: visitor.photo ? visitor.photo.publicUrl : null,
        })
    }

    const today = new Date().toISOString().slice(0, 10)

    return (
        <Space direction='vertical' size={16} width='100%'>
            <Space size={12} align='center' wrap>
                <Input
                    placeholder='Search by name or phone'
                    value={search}
                    allowClear
                    onChange={(event) => { setPage(1); setSearch(event.target.value) }}
                />
                <Checkbox label='Show inactive' checked={showInactive} onChange={(event) => { setPage(1); setShowInactive(event.target.checked) }} />
                <Button type='primary' onClick={() => { setError(null); setDraft({ ...EMPTY_DRAFT, role: roles[0] }) }}>
                    {`Add ${terms.regularVisitor.toLowerCase()}`}
                </Button>
            </Space>
            <Table
                rowKey='id'
                loading={loading}
                dataSource={visitors}
                pagination={{ current: page, pageSize: PAGE_SIZE, total: count || 0, onChange: setPage, showSizeChanger: false }}
                columns={[
                    {
                        title: '',
                        key: 'photo',
                        width: 56,
                        render: (_, visitor) => visitor.photo
                            ? <img src={visitor.photo.publicUrl} alt='' width={40} height={40} style={{ objectFit: 'cover', borderRadius: 20 }} />
                            : null,
                    },
                    { title: 'Name', dataIndex: 'name', key: 'name' },
                    { title: 'Role', key: 'role', render: (_, visitor) => humanize(visitor.role) },
                    { title: terms.hostLocations, key: 'locations', render: (_, visitor) => (visitor.hostLocations || []).map(location => location.name).join(', ') },
                    { title: 'Code', dataIndex: 'accessCode', key: 'accessCode' },
                    ...(isFactory ? [{
                        title: 'Permit until',
                        key: 'permit',
                        render: (_, visitor) => {
                            if (!visitor.permitExpiresOn) return ''
                            const expired = visitor.permitExpiresOn < today
                            return expired ? <Tag bgColor='#fde2e1' textColor='#b42318'>{`Expired ${visitor.permitExpiresOn}`}</Tag> : visitor.permitExpiresOn
                        },
                    }] : []),
                    {
                        title: 'Status',
                        key: 'status',
                        render: (_, visitor) => (
                            <Space size={4}>
                                {visitor.isInside ? <Tag bgColor='#d8f5e3' textColor='#1a7a3e'>Inside</Tag> : null}
                                {visitor.isActive ? null : <Tag>Inactive</Tag>}
                            </Space>
                        ),
                    },
                    {
                        title: '',
                        key: 'actions',
                        render: (_, visitor) => (
                            <Space size={8}>
                                <Button type='secondary' compact onClick={() => edit(visitor)}>Edit</Button>
                                <Button type='secondary' compact onClick={() => setShown({ name: visitor.name, accessCode: visitor.accessCode, qrToken: visitor.qrToken })}>Code</Button>
                                <Button type='secondary' compact onClick={() => update({ isActive: !visitor.isActive }, visitor)}>
                                    {visitor.isActive ? 'Deactivate' : 'Activate'}
                                </Button>
                            </Space>
                        ),
                    },
                ]}
            />

            <Modal
                open={Boolean(draft)}
                title={draft && draft.id ? `Edit ${terms.regularVisitor.toLowerCase()}` : `Add ${terms.regularVisitor.toLowerCase()}`}
                onCancel={() => setDraft(null)}
                footer={<Button type='primary' onClick={save}>Save</Button>}
            >
                {draft ? (
                    <Space direction='vertical' size={16} width='100%'>
                        <Field label='Name'><Input value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} /></Field>
                        <Field label='Phone'><Input inputMode='tel' value={draft.phone} onChange={(event) => setDraft({ ...draft, phone: event.target.value })} /></Field>
                        <Field label='Role'>
                            <Select value={draft.role} options={roles.map(role => ({ label: humanize(role), value: role }))} onChange={(value) => setDraft({ ...draft, role: String(value) })} />
                        </Field>
                        <Field label={terms.hostLocations} hint={`Who this person works for. Linked ${terms.hosts.toLowerCase()} get entry alerts`}>
                            <MultiSelect
                                mode='multiple'
                                showSearch
                                optionFilterProp='label'
                                style={{ width: '100%' }}
                                value={draft.hostLocationIds}
                                options={locationOptions}
                                onChange={(ids: Array<string>) => setDraft({ ...draft, hostLocationIds: ids })}
                            />
                        </Field>
                        {isFactory ? (
                            <Field label='Permit valid until' hint='Entry is refused after this date'>
                                <Input type='date' value={draft.permitExpiresOn} onChange={(event) => setDraft({ ...draft, permitExpiresOn: event.target.value })} />
                            </Field>
                        ) : null}
                        <Field label='Photo' hint='Helps the guard recognise them'>
                            <Space size={12} align='center'>
                                {draft.photoUrl && !draft.photo ? <img src={draft.photoUrl} alt='' width={48} height={48} style={{ objectFit: 'cover', borderRadius: 24 }} /> : null}
                                <input
                                    type='file'
                                    accept='image/jpeg,image/png,image/webp'
                                    onChange={(event) => setDraft({ ...draft, photo: event.target.files && event.target.files[0] ? event.target.files[0] : null })}
                                />
                            </Space>
                        </Field>
                        <Space size={8} align='center'>
                            <Switch size='small' checked={draft.entryAlertsEnabled} onChange={(checked) => setDraft({ ...draft, entryAlertsEnabled: checked })} />
                            <Typography.Text>Entry alerts to linked {terms.hosts.toLowerCase()}</Typography.Text>
                        </Space>
                        <Space size={8} align='center'>
                            <Switch size='small' checked={draft.isActive} onChange={(checked) => setDraft({ ...draft, isActive: checked })} />
                            <Typography.Text>Active</Typography.Text>
                        </Space>
                        {error ? <Alert type='error' showIcon message={error} /> : null}
                    </Space>
                ) : null}
            </Modal>

            <Modal open={Boolean(shown)} title={shown ? `${shown.name}: gate code` : ''} onCancel={() => setShown(null)}>
                {shown ? (
                    <Space direction='vertical' size={12} width='100%'>
                        <Typography.Title level={1}>{shown.accessCode}</Typography.Title>
                        <Typography.Text type='secondary'>
                            {`Give this 6-digit code to ${shown.name}. The ${terms.guard.toLowerCase()} types it, or scans the QR from the ${terms.hosts.toLowerCase()}' app.`}
                        </Typography.Text>
                        <Typography.Text type='secondary' size='small'>{`QR token: ${shown.qrToken || ''}`}</Typography.Text>
                    </Space>
                ) : null}
            </Modal>
        </Space>
    )
}

const AdminRegularVisitorsPage = () => (
    <AdminLayout section='regular-visitors' title={terms => terms.regularVisitors}>
        {ctx => <Registry ctx={ctx} />}
    </AdminLayout>
)

export default AdminRegularVisitorsPage
