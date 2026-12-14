/**
 * Daily entries as stacked columns: visitors, passes, regular visitors and deliveries per day.
 * Plain SVG (the gate app carries no chart library); scales to its container's width.
 */
import React from 'react'

import { Space, Typography } from '@open-condo/ui'
import { colors } from '@open-condo/ui/colors'

import type { DailyRow, MetricsTerms } from './metrics'

const HEIGHT = 220
const PAD = { top: 12, right: 8, bottom: 28, left: 36 }

type Series = { key: keyof Pick<DailyRow, 'visits' | 'passes' | 'regular' | 'deliveries'>, label: string, color: string }

function niceMax (value: number): number {
    if (value <= 5) return 5
    const step = Math.pow(10, Math.floor(Math.log10(value)))
    return Math.ceil(value / step) * step
}

export const MetricsChart: React.FC<{ rows: Array<DailyRow>, terms: MetricsTerms }> = ({ rows, terms }) => {
    const series: Array<Series> = [
        { key: 'visits', label: terms.visits, color: colors.blue[5] },
        { key: 'passes', label: terms.passes, color: colors.green[5] },
        { key: 'regular', label: terms.regularVisitors, color: colors.orange[5] },
        { key: 'deliveries', label: terms.deliveries, color: colors.purple[5] },
    ]
    if (!rows.length) return <Typography.Text type='secondary'>No entries in this period.</Typography.Text>

    const width = Math.max(320, rows.length * 28 + PAD.left + PAD.right)
    const max = niceMax(Math.max(...rows.map(row => row.total), 1))
    const plotW = width - PAD.left - PAD.right
    const plotH = HEIGHT - PAD.top - PAD.bottom
    const slot = plotW / rows.length
    const barW = Math.max(4, Math.min(22, slot * 0.7))
    const y = (value: number) => PAD.top + plotH - (value / max) * plotH
    const labelEvery = Math.ceil(rows.length / 10)
    const ticks = [0, max / 2, max]

    return (
        <Space direction='vertical' size={8} width='100%'>
            <svg
                viewBox={`0 0 ${width} ${HEIGHT}`}
                width='100%'
                role='img'
                aria-label='Entries per day'
                style={{ maxHeight: HEIGHT, overflow: 'visible' }}
            >
                {ticks.map(tick => (
                    <g key={tick}>
                        <line x1={PAD.left} x2={width - PAD.right} y1={y(tick)} y2={y(tick)} stroke={colors.gray[3]} strokeWidth={1} />
                        <text x={PAD.left - 6} y={y(tick) + 4} textAnchor='end' fontSize={11} fill={colors.gray[7]}>{Math.round(tick)}</text>
                    </g>
                ))}
                {rows.map((row, index) => {
                    const x = PAD.left + index * slot + (slot - barW) / 2
                    let stacked = 0
                    return (
                        <g key={row.date}>
                            <title>{`${row.date}: ${series.map(item => `${item.label} ${row[item.key]}`).join(', ')}`}</title>
                            {series.map(item => {
                                const value = row[item.key]
                                if (!value) return null
                                const top = y(stacked + value)
                                const bottom = y(stacked)
                                stacked += value
                                return <rect key={item.key} x={x} y={top} width={barW} height={Math.max(0, bottom - top)} fill={item.color} rx={1} />
                            })}
                            {index % labelEvery === 0 ? (
                                <text x={x + barW / 2} y={HEIGHT - 10} textAnchor='middle' fontSize={11} fill={colors.gray[7]}>
                                    {row.date.slice(8)}/{row.date.slice(5, 7)}
                                </text>
                            ) : null}
                        </g>
                    )
                })}
            </svg>
            <Space size={16} wrap>
                {series.map(item => (
                    <Space key={item.key} size={8} align='center'>
                        <span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 2, background: item.color }} />
                        <Typography.Text size='small'>{item.label}</Typography.Text>
                    </Space>
                ))}
            </Space>
        </Space>
    )
}
