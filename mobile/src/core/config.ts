import Constants from 'expo-constants'

export type AppVariant = 'resident' | 'guard'

const extra = (Constants.expoConfig?.extra ?? {}) as {
    appVariant?: AppVariant
    notifications?: { approvalChannelId: string, approvalSound: string, approvalCategoryId: string }
}

/** Which store app this build is. Set at build time with APP_VARIANT (see app.config.ts). */
export const APP_VARIANT: AppVariant = extra.appVariant === 'guard' ? 'guard' : 'resident'

/** Gate service GraphQL endpoint. Default: the mock server in contracts/mock-server. */
export const GATE_URL: string = process.env.EXPO_PUBLIC_GATE_URL || 'http://localhost:4100/graphql'

/** Live events endpoint (contracts/events.md). Derived from GATE_URL unless set. */
export const GATE_WS_URL: string = process.env.EXPO_PUBLIC_GATE_WS_URL
    || GATE_URL.replace(/^http/, 'ws').replace(/\/graphql\/?$/, '/ws')

/** Condo's GraphQL API (tickets, notices, real phone sign-in). Empty = use the marked mock data. */
export const CONDO_URL: string = process.env.EXPO_PUBLIC_CONDO_URL || ''

/** Real Condo phone + SMS sign-in instead of demo sign-in. Needs packages/condo-client (W3). */
export const USE_CONDO_AUTH: boolean = process.env.EXPO_PUBLIC_CONDO_AUTH === '1'

export const NOTIFICATIONS = extra.notifications ?? {
    approvalChannelId: 'gate_approvals',
    approvalSound: 'gate_approval.wav',
    approvalCategoryId: 'VISIT_APPROVAL',
}

/** Poll interval for pending visits (safety net for a dropped socket; events.md). */
export const PENDING_POLL_MS = 5000
