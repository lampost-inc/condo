/**
 * Guard devices and duty PINs, per gate.
 */
import { Table } from 'antd'
import React, { useMemo, useState } from 'react'

import { Alert, Button, Input, Modal, Select, Space, Typography } from '@open-condo/ui'

import { AdminLayout, AdminSiteContext } from '@gate/domains/gate/components/admin/AdminLayout'
import { errorText, Field } from '@gate/domains/gate/components/admin/Field'
import { formatDateTime } from '@gate/domains/gate/components/admin/format'
import { Gate, GuardDevice, GuardPin } from '@gate/domains/gate/hooks/admin/clientSchema'

const PIN_PATTERN = /^\d{4,8}$/

type DeviceDraft = { id?: string, gateId: string, deviceId: string, label: string }
type PinDraft = { id?: string, gateId: string, label: string, pin: string }

const Devices: React.FC<{ ctx: AdminSiteContext }> = ({ ctx }) => {
    const { siteId, terms, tz } = ctx
    const { objs: gates } = Gate.useAllObjects({ where: { site: { id: siteId } }, sortBy: ['name_ASC'] })
    const [gateFilter, setGateFilter] = useState<string>('')
    const deviceWhere = useMemo(() => gateFilter ? { gate: { id: gateFilter } } : { gate: { site: { id: siteId } } }, [gateFilter, siteId])
    const { objs: devices, loading: devicesLoading, refetch: refetchDevices } = GuardDevice.useAllObjects({ where: deviceWhere, sortBy: ['createdAt_DESC'] })
    const { objs: pins, loading: pinsLoading, refetch: refetchPins } = GuardPin.useAllObjects({ where: deviceWhere, sortBy: ['createdAt_DESC'] })

    const [deviceDraft, setDeviceDraft] = useState<DeviceDraft | null>(null)
    const [pinDraft, setPinDraft] = useState<PinDraft | null>(null)
    const [error, setError] = useState<string | null>(null)

    const createDevice = GuardDevice.useCreate({}, () => refetchDevices())
    const updateDevice = GuardDevice.useUpdate({}, () => refetchDevices())
    const removeDevice = GuardDevice.useSoftDelete(() => refetchDevices())
    const createPin = GuardPin.useCreate({}, () => refetchPins())
    const updatePin = GuardPin.useUpdate({}, () => refetchPins())
    const removePin = GuardPin.useSoftDelete(() => refetchPins())

    const gateOptions = (gates || []).map(gate => ({ label: gate.name, value: gate.id }))
    const firstGate = gateOptions.length ? String(gateOptions[0].value) : ''

    const saveDevice = async () => {
        if (!deviceDraft) return
        if (!deviceDraft.gateId) return setError('Pick a gate')
        if (!deviceDraft.deviceId.trim()) return setError('Enter the device ID shown on the guard phone\'s setup screen')
        try {
            if (deviceDraft.id) {
                await updateDevice({ label: deviceDraft.label.trim() || null, gate: { connect: { id: deviceDraft.gateId } } }, { id: deviceDraft.id })
            } else {
                await createDevice({
                    gate: { connect: { id: deviceDraft.gateId } },
                    deviceId: deviceDraft.deviceId.trim(),
                    label: deviceDraft.label.trim() || null,
                })
            }
            setDeviceDraft(null)
        } catch (e) {
            setError(errorText(e))
        }
    }

    const savePin = async () => {
        if (!pinDraft) return
        if (!pinDraft.gateId) return setError('Pick a gate')
        if (!PIN_PATTERN.test(pinDraft.pin)) return setError('The PIN must be 4 to 8 digits')
        try {
            if (pinDraft.id) {
                await updatePin({ pinHash: pinDraft.pin, label: pinDraft.label.trim() || null }, { id: pinDraft.id })
            } else {
                await createPin({ gate: { connect: { id: pinDraft.gateId } }, pinHash: pinDraft.pin, label: pinDraft.label.trim() || null })
            }
            setPinDraft(null)
        } catch (e) {
            setError(errorText(e))
        }
    }

    return (
        <Space direction='vertical' size={40} width='100%'>
            <Space size={12} align='center' wrap>
                <Typography.Text>Gate</Typography.Text>
                <Select
                    value={gateFilter}
                    options={[{ label: 'All gates', value: '' }, ...gateOptions]}
                    onChange={(value) => setGateFilter(String(value || ''))}
                    displayMode='fit-content'
                />
            </Space>

            <Space direction='vertical' size={12} width='100%'>
                <Space size={16} align='center'>
                    <Typography.Title level={3}>{terms.guard} phones</Typography.Title>
                    <Button type='secondary' disabled={!firstGate} onClick={() => { setError(null); setDeviceDraft({ gateId: gateFilter || firstGate, deviceId: '', label: '' }) }}>
                        Register a phone
                    </Button>
                </Space>
                <Table
                    rowKey='id'
                    loading={devicesLoading}
                    dataSource={devices}
                    pagination={false}
                    columns={[
                        { title: 'Phone', key: 'label', render: (_, device) => device.label || device.deviceId },
                        { title: 'Gate', key: 'gate', render: (_, device) => device.gate ? device.gate.name : '' },
                        { title: 'On duty', dataIndex: 'onDutyGuardName', key: 'onDutyGuardName' },
                        { title: 'Last seen', key: 'lastSeenAt', render: (_, device) => formatDateTime(device.lastSeenAt, tz) || 'Never' },
                        { title: 'Device ID', dataIndex: 'deviceId', key: 'deviceId' },
                        {
                            title: '',
                            key: 'actions',
                            render: (_, device) => (
                                <Space size={8}>
                                    <Button type='secondary' compact onClick={() => {
                                        setError(null)
                                        setDeviceDraft({ id: device.id, gateId: device.gate ? device.gate.id : '', deviceId: device.deviceId, label: device.label || '' })
                                    }}>Edit</Button>
                                    <Button type='secondary' compact onClick={() => removeDevice(device)}>Remove</Button>
                                </Space>
                            ),
                        },
                    ]}
                />
                <Typography.Text type='secondary' size='small'>
                    A removed phone can no longer start duty. The guard app shows its device ID on its first screen.
                </Typography.Text>
            </Space>

            <Space direction='vertical' size={12} width='100%'>
                <Space size={16} align='center'>
                    <Typography.Title level={3}>Duty PINs</Typography.Title>
                    <Button type='secondary' disabled={!firstGate} onClick={() => { setError(null); setPinDraft({ gateId: gateFilter || firstGate, label: '', pin: '' }) }}>
                        Add a PIN
                    </Button>
                </Space>
                <Table
                    rowKey='id'
                    loading={pinsLoading}
                    dataSource={pins}
                    pagination={false}
                    columns={[
                        { title: 'Issued to', key: 'label', render: (_, pin) => pin.label || 'Unlabelled' },
                        { title: 'Gate', key: 'gate', render: (_, pin) => pin.gate ? pin.gate.name : '' },
                        { title: 'Set', key: 'updatedAt', render: (_, pin) => formatDateTime(pin.updatedAt, tz) },
                        {
                            title: '',
                            key: 'actions',
                            render: (_, pin) => (
                                <Space size={8}>
                                    <Button type='secondary' compact onClick={() => {
                                        setError(null)
                                        setPinDraft({ id: pin.id, gateId: pin.gate ? pin.gate.id : '', label: pin.label || '', pin: '' })
                                    }}>Reset PIN</Button>
                                    <Button type='secondary' compact onClick={() => removePin(pin)}>Remove</Button>
                                </Space>
                            ),
                        },
                    ]}
                />
                <Typography.Text type='secondary' size='small'>PINs are stored hashed. Nobody can read one back, so share a new PIN when you reset it.</Typography.Text>
            </Space>

            <Modal
                open={Boolean(deviceDraft)}
                title={deviceDraft && deviceDraft.id ? `Edit ${terms.guard.toLowerCase()} phone` : `Register a ${terms.guard.toLowerCase()} phone`}
                onCancel={() => setDeviceDraft(null)}
                footer={<Button type='primary' onClick={saveDevice}>Save</Button>}
            >
                {deviceDraft ? (
                    <Space direction='vertical' size={16} width='100%'>
                        <Field label='Gate'>
                            <Select value={deviceDraft.gateId} options={gateOptions} onChange={(value) => setDeviceDraft({ ...deviceDraft, gateId: String(value) })} />
                        </Field>
                        <Field label='Device ID' hint='Shown on the guard app setup screen'>
                            <Input value={deviceDraft.deviceId} disabled={Boolean(deviceDraft.id)} onChange={(event) => setDeviceDraft({ ...deviceDraft, deviceId: event.target.value })} />
                        </Field>
                        <Field label='Label' hint='e.g. Main gate phone 1'>
                            <Input value={deviceDraft.label} onChange={(event) => setDeviceDraft({ ...deviceDraft, label: event.target.value })} />
                        </Field>
                        {error ? <Alert type='error' showIcon message={error} /> : null}
                    </Space>
                ) : null}
            </Modal>

            <Modal
                open={Boolean(pinDraft)}
                title={pinDraft && pinDraft.id ? 'Reset duty PIN' : 'Add a duty PIN'}
                onCancel={() => setPinDraft(null)}
                footer={<Button type='primary' onClick={savePin}>Save PIN</Button>}
            >
                {pinDraft ? (
                    <Space direction='vertical' size={16} width='100%'>
                        <Field label='Gate'>
                            <Select value={pinDraft.gateId} disabled={Boolean(pinDraft.id)} options={gateOptions} onChange={(value) => setPinDraft({ ...pinDraft, gateId: String(value) })} />
                        </Field>
                        <Field label='Issued to' hint='e.g. Night shift, Ramesh'>
                            <Input value={pinDraft.label} onChange={(event) => setPinDraft({ ...pinDraft, label: event.target.value })} />
                        </Field>
                        <Field label={pinDraft.id ? 'New PIN' : 'PIN'} hint='4 to 8 digits'>
                            <Input inputMode='numeric' autoComplete='new-password' value={pinDraft.pin} onChange={(event) => setPinDraft({ ...pinDraft, pin: event.target.value.replace(/\D/g, '') })} />
                        </Field>
                        {error ? <Alert type='error' showIcon message={error} /> : null}
                    </Space>
                ) : null}
            </Modal>
        </Space>
    )
}

const AdminDevicesPage = () => (
    <AdminLayout section='devices' title={terms => `${terms.guard} devices`}>
        {ctx => <Devices ctx={ctx} />}
    </AdminLayout>
)

export default AdminDevicesPage
