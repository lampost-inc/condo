import Constants from 'expo-constants'

export type AppVariant = 'resident' | 'guard'

const extra = (Constants.expoConfig?.extra ?? {}) as {
    appVariant?: AppVariant
    notifications?: { approvalChannelId: string, approvalSound: string, approvalCategoryId: string }
}

/** Which store app this build is. Set at build time with APP_VARIANT (see app.config.ts). */
export const APP_VARIANT: AppVariant = extra.appVariant === 'guard' ? 'guard' : 'resident'

/** Gate service GraphQL endpoint. Default: the mock server in contracts/mock-server. */
export const GATE_URL: string = process.env.EXPO_PUBLIC_GATE_URL || 'http://localhost:4100/admin/api'

/** Live events endpoint (contracts/events.md). Derived from GATE_URL unless set. */
export const GATE_WS_URL: string = process.env.EXPO_PUBLIC_GATE_WS_URL
    || GATE_URL.replace(/^http/, 'ws').replace(/\/(graphql|admin\/api)\/?$/, '/ws')

/** Condo's GraphQL API (tickets, notices, real phone sign-in). Empty = use the marked mock data. */
export const CONDO_URL: string = process.env.EXPO_PUBLIC_CONDO_URL || ''

/**
 * Condo's address service (apps/address-service), used by "Add my flat" to suggest society
 * addresses the same way Condo's own apps do (GET <url>/suggest). Empty = the resident types
 * the full address and Condo's registerResident resolves it server-side.
 */
export const ADDRESS_SERVICE_URL: string = (process.env.EXPO_PUBLIC_ADDRESS_SERVICE_URL || '').replace(/\/+$/, '')

/**
 * Demo sign-in: the "demo accounts" shortcuts and the mock SMS flow (code 000000) that match
 * contracts/mock-server. Real Condo sign-in is used whenever CONDO_URL is set and this is off.
 */
export const DEMO_LOGIN: boolean = process.env.EXPO_PUBLIC_DEMO_LOGIN === 'true'

export const NOTIFICATIONS = extra.notifications ?? {
    approvalChannelId: 'gate_approvals',
    approvalSound: 'gate_approval.wav',
    approvalCategoryId: 'VISIT_APPROVAL',
}

/** Poll interval for pending visits (safety net for a dropped socket; events.md). */
export const PENDING_POLL_MS = 5000
