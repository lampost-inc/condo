import Link from 'next/link'
import React from 'react'

import { Space, Typography } from '@open-condo/ui'

import { useLaunchParams } from '@gate/domains/common/hooks/useLaunchParams'


const IndexPage: React.FC = () => {
    const { loading, error } = useLaunchParams()

    return (
        <Space direction='vertical' size={16}>
            <Typography.Title level={2}>Gate</Typography.Title>
            <Typography.Text type='secondary'>
                Visitor approvals, guest passes, daily help and parcels for your site.
            </Typography.Text>
            <Link href='/admin'>Open gate administration</Link>
            {loading && <Typography.Text type='secondary'>Connecting to Condo…</Typography.Text>}
            {error && <Typography.Text type='secondary'>Opened outside Condo: sign in on the administration page.</Typography.Text>}
        </Space>
    )
}

export default IndexPage
