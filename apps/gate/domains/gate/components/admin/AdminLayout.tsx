/**
 * Frame for every admin page: site picker, section tabs and a title row.
 * Pages get the selected site, its timezone and its terminology pack.
 */
import { Col, Row } from 'antd'
import { useRouter } from 'next/router'
import React from 'react'

import { Alert, Select, Space, Spin, Tabs, Typography } from '@open-condo/ui'

import { Terms, useAdminSite } from '@gate/domains/gate/hooks/admin/useAdminSite'

export type AdminSiteContext = {
    site: { id: string, name: string, siteType: string, timezone: string } & Record<string, unknown>
    siteId: string
    isFactory: boolean
    terms: Terms
    tz: string
    linkTo: (path: string) => string
    refetchSites: () => unknown
}

type Section = { key: string, path: string, label: (terms: Terms) => string }

const SECTIONS: Array<Section> = [
    { key: 'site', path: '/admin', label: terms => `${terms.site} and gates` },
    { key: 'devices', path: '/admin/devices', label: terms => `${terms.guard} devices` },
    { key: 'regular-visitors', path: '/admin/regular-visitors', label: terms => terms.regularVisitors },
    { key: 'hosts', path: '/admin/hosts', label: terms => `${terms.hosts} and ${terms.hostLocations.toLowerCase()}` },
    { key: 'logs', path: '/admin/logs', label: () => 'Logs' },
    { key: 'metrics', path: '/admin/metrics', label: () => 'Pilot numbers' },
]

type Props = {
    section: string
    title: (terms: Terms) => string
    actions?: (ctx: AdminSiteContext) => React.ReactNode
    children: (ctx: AdminSiteContext) => React.ReactNode
}

export const AdminLayout: React.FC<Props> = ({ section, title, actions, children }) => {
    const router = useRouter()
    const { sites, site, isFactory, terms, loading, error, selectSite, linkTo, refetch } = useAdminSite()

    if (loading && !site) return <Spin />
    if (error) return <Alert type='error' showIcon message='Could not load sites' description={String(error)} />
    if (!site) {
        return (
            <Alert
                type='info'
                showIcon
                message='No sites yet'
                description='You are not an administrator of any site. A support user creates the site and adds you as its administrator.'
            />
        )
    }

    const ctx: AdminSiteContext = {
        site,
        siteId: site.id,
        isFactory,
        terms,
        tz: site.timezone || 'UTC',
        linkTo,
        refetchSites: refetch,
    }

    return (
        <Space direction='vertical' size={24} width='100%'>
            <Row gutter={[16, 16]} align='middle' justify='space-between'>
                <Col>
                    <Typography.Title level={2}>{title(terms)}</Typography.Title>
                    <Typography.Text type='secondary'>{site.name} · {terms.site}</Typography.Text>
                </Col>
                <Col>
                    <Space size={12} wrap>
                        {sites.length > 1 && (
                            <Select
                                id='admin-site-picker'
                                value={site.id}
                                options={sites.map(item => ({ label: item.name, value: item.id }))}
                                onChange={(value) => selectSite(String(value))}
                                displayMode='fit-content'
                            />
                        )}
                        {actions ? actions(ctx) : null}
                    </Space>
                </Col>
            </Row>
            <Tabs
                activeKey={section}
                items={SECTIONS.map(item => ({
                    key: item.key,
                    label: item.label(terms),
                }))}
                onChange={(key) => {
                    const target = SECTIONS.find(item => item.key === key)
                    if (target) router.push(linkTo(target.path))
                }}
            />
            {children(ctx)}
        </Space>
    )
}
