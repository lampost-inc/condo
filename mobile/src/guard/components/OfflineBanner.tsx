import React from 'react'

import { useTerms } from '../../core/terms'
import { useGuard } from '../context'
import { gs } from '../strings'

import { Banner } from './ui'

/** Shown at the top of every guard screen while offline or while saved actions wait. */
export function OfflineBanner ({ onPress }: { onPress?: () => void }): React.JSX.Element | null {
    const { state } = useGuard()
    const { terms } = useTerms()
    if (state.failedCount > 0) {
        return <Banner testID='guard.offline.failed' tone='danger' onPress={onPress} text={gs('offline.failed', terms, { count: state.failedCount })} />
    }
    if (!state.online) {
        const text = state.snapshotAt
            ? (state.pendingCount > 0 ? gs('offline.banner', terms, { count: state.pendingCount }) : gs('offline.bannerNone', terms))
            : gs('offline.noSnapshot', terms)
        return <Banner testID='guard.offline.banner' tone='warning' onPress={onPress} text={text} />
    }
    if (state.pendingCount > 0) {
        return <Banner testID='guard.offline.sending' tone='info' onPress={onPress} text={gs('offline.sending', terms, { count: state.pendingCount })} />
    }
    return null
}
