import React from 'react'

import { Space, Typography } from '@open-condo/ui'

type FieldProps = {
    label: string
    hint?: string
    error?: string | null
    children: React.ReactNode
}

/** Label + control + optional hint/error, stacked. */
export const Field: React.FC<FieldProps> = ({ label, hint, error, children }) => (
    <Space direction='vertical' size={4} width='100%'>
        <Typography.Text strong size='medium'>{label}</Typography.Text>
        {children}
        {hint && !error ? <Typography.Text type='secondary' size='small'>{hint}</Typography.Text> : null}
        {error ? <Typography.Text type='danger' size='small'>{error}</Typography.Text> : null}
    </Space>
)

/** Reads the message from an Apollo/GraphQL error for display. */
export function errorText (error: unknown): string {
    if (!error) return ''
    const anyError = error as { graphQLErrors?: Array<{ message?: string }>, message?: string }
    const first = anyError.graphQLErrors && anyError.graphQLErrors[0]
    return (first && first.message) || anyError.message || String(error)
}
