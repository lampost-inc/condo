/**
 * Site settings and gates.
 */
import { Table } from 'antd'
import React, { useEffect, useState } from 'react'

import { Alert, Button, Input, Modal, Select, Space, Switch, Tag, Typography } from '@open-condo/ui'

import { AdminLayout, AdminSiteContext } from '@gate/domains/gate/components/admin/AdminLayout'
import { errorText, Field } from '@gate/domains/gate/components/admin/Field'
import { Gate, Site } from '@gate/domains/gate/hooks/admin/clientSchema'

const SETTINGS_LIMITS = {
    approvalTimeoutSec: [15, 600],
    maxEscalationLevel: [1, 5],
    visitorDataRetentionDays: [7, 3650],
}

function toInt (value: string): number | null {
    if (!/^\d+$/.test(value.trim())) return null
    return Number(value)
}

const SiteSettings: React.FC<{ ctx: AdminSiteContext }> = ({ ctx }) => {
    const { site, terms } = ctx
    const [values, setValues] = useState({
        name: '',
        siteType: 'society',
        timezone: '',
        approvalTimeoutSec: '',
        maxEscalationLevel: '',
        visitorDataRetentionDays: '',
    })
    const [saved, setSaved] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const update = Site.useUpdate({}, () => {
        setSaved(true)
        ctx.refetchSites()
    })

    useEffect(() => {
        setValues({
            name: String(site.name || ''),
            siteType: String(site.siteType || 'society'),
            timezone: String(site.timezone || ''),
            approvalTimeoutSec: String(site.approvalTimeoutSec ?? ''),
            maxEscalationLevel: String(site.maxEscalationLevel ?? ''),
            visitorDataRetentionDays: String(site.visitorDataRetentionDays ?? ''),
        })
    }, [site])

    const set = (key: string) => (event: React.ChangeEvent<HTMLInputElement>) => {
        setSaved(false)
        setValues(prev => ({ ...prev, [key]: event.target.value }))
    }

    const save = async () => {
        setError(null)
        const numbers: Record<string, number> = {}
        for (const [key, [min, max]] of Object.entries(SETTINGS_LIMITS)) {
            const parsed = toInt(values[key])
            if (parsed === null || parsed < min || parsed > max) {
                setError(`${key} must be a whole number from ${min} to ${max}`)
                return
            }
            numbers[key] = parsed
        }
        if (!values.name.trim()) {
            setError('Name is required')
            return
        }
        try {
            Intl.DateTimeFormat('en', { timeZone: values.timezone })
        } catch (e) {
            setError(`"${values.timezone}" is not a time zone (use a name like Asia/Kolkata)`)
            return
        }
        try {
            await update({ name: values.name.trim(), siteType: values.siteType, timezone: values.timezone, ...numbers }, site)
        } catch (e) {
            setError(errorText(e))
        }
    }

    return (
        <Space direction='vertical' size={16} width='100%'>
            <Typography.Title level={3}>{terms.site} settings</Typography.Title>
            <Field label='Name'><Input value={values.name} onChange={set('name')} /></Field>
            <Field label='Site type' hint='Changes the words on every screen and turns factory-only behaviour on or off'>
                <Select
                    value={values.siteType}
                    options={[{ label: 'Housing society', value: 'society' }, { label: 'Factory / plant', value: 'factory' }]}
                    onChange={(value) => { setSaved(false); setValues(prev => ({ ...prev, siteType: String(value) })) }}
                />
            </Field>
            <Field label='Time zone' hint='IANA name, e.g. Asia/Kolkata. Used for pass time windows and reports'>
                <Input value={values.timezone} onChange={set('timezone')} />
            </Field>
            <Field label='Seconds to answer before asking the next person' hint='15 to 600'>
                <Input inputMode='numeric' value={values.approvalTimeoutSec} onChange={set('approvalTimeoutSec')} />
            </Field>
            <Field label='People to ask before "no response"' hint={`1 to 5. After that the ${terms.guard.toLowerCase()} calls`}>
                <Input inputMode='numeric' value={values.maxEscalationLevel} onChange={set('maxEscalationLevel')} />
            </Field>
            <Field label='Keep visitor data for (days)' hint='7 to 3650. Older visitor photos and phone numbers are removed'>
                <Input inputMode='numeric' value={values.visitorDataRetentionDays} onChange={set('visitorDataRetentionDays')} />
            </Field>
            {error ? <Alert type='error' showIcon message={error} /> : null}
            {saved ? <Alert type='success' showIcon message='Saved' /> : null}
            <Button type='primary' onClick={save}>Save settings</Button>
        </Space>
    )
}

type GateDraft = { id?: string, name: string, isActive: boolean }

const Gates: React.FC<{ ctx: AdminSiteContext }> = ({ ctx }) => {
    const { siteId, terms } = ctx
    const { objs: gates, loading, refetch } = Gate.useAllObjects({ where: { site: { id: siteId } }, sortBy: ['name_ASC'] })
    const [draft, setDraft] = useState<GateDraft | null>(null)
    const [error, setError] = useState<string | null>(null)
    const create = Gate.useCreate({ site: { connect: { id: siteId } } }, () => refetch())
    const update = Gate.useUpdate({}, () => refetch())

    const save = async () => {
        if (!draft || !draft.name.trim()) {
            setError('Give the gate a name')
            return
        }
        try {
            if (draft.id) await update({ name: draft.name.trim(), isActive: draft.isActive }, { id: draft.id })
            else await create({ name: draft.name.trim(), isActive: draft.isActive })
            setDraft(null)
        } catch (e) {
            setError(errorText(e))
        }
    }

    return (
        <Space direction='vertical' size={16} width='100%'>
            <Space size={16} align='center'>
                <Typography.Title level={3}>Gates</Typography.Title>
                <Button type='secondary' onClick={() => { setError(null); setDraft({ name: '', isActive: true }) }}>Add gate</Button>
            </Space>
            <Table
                rowKey='id'
                loading={loading}
                dataSource={gates}
                pagination={false}
                columns={[
                    { title: 'Gate', dataIndex: 'name', key: 'name' },
                    {
                        title: 'Status',
                        key: 'isActive',
                        render: (_, gate) => gate.isActive ? <Tag bgColor='#d8f5e3' textColor='#1a7a3e'>Active</Tag> : <Tag>Inactive</Tag>,
                    },
                    {
                        title: '',
                        key: 'actions',
                        render: (_, gate) => (
                            <Space size={8}>
                                <Button type='secondary' compact onClick={() => { setError(null); setDraft({ id: gate.id, name: gate.name, isActive: gate.isActive }) }}>Edit</Button>
                                <Button type='secondary' compact onClick={() => update({ isActive: !gate.isActive }, gate)}>
                                    {gate.isActive ? 'Deactivate' : 'Activate'}
                                </Button>
                            </Space>
                        ),
                    },
                ]}
            />
            <Typography.Text type='secondary' size='small'>
                An inactive gate refuses {terms.guard.toLowerCase()} duty logins and new {terms.visits.toLowerCase()}.
            </Typography.Text>
            <Modal
                open={Boolean(draft)}
                title={draft && draft.id ? 'Edit gate' : 'Add gate'}
                onCancel={() => setDraft(null)}
                footer={<Button type='primary' onClick={save}>Save</Button>}
            >
                {draft ? (
                    <Space direction='vertical' size={16} width='100%'>
                        <Field label='Name' hint='e.g. Main gate, Tower B gate, Truck gate'>
                            <Input value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} />
                        </Field>
                        <Space size={8} align='center'>
                            <Switch size='small' checked={draft.isActive} onChange={(checked) => setDraft({ ...draft, isActive: checked })} />
                            <Typography.Text>Active</Typography.Text>
                        </Space>
                        {error ? <Alert type='error' showIcon message={error} /> : null}
                    </Space>
                ) : null}
            </Modal>
        </Space>
    )
}

const AdminSitePage = () => (
    <AdminLayout section='site' title={terms => `${terms.site} and gates`}>
        {ctx => (
            <Space direction='vertical' size={40} width='100%'>
                <Gates ctx={ctx} />
                <SiteSettings ctx={ctx} />
            </Space>
        )}
    </AdminLayout>
)

export default AdminSitePage
