import { createApi } from './api'
import { createTransport } from './core'

import type { CondoClientOptions } from './core'

export * from './core'
export * from './api'
export * as operations from './operations'

export type CondoClient = ReturnType<typeof createApi> & {
    /** Raw GraphQL call for anything not wrapped here. */
    request: ReturnType<typeof createTransport>['request']
}

/**
 * Create a Condo client.
 *
 *   const condo = createCondoClient({ url: 'https://condo.example.com/admin/api', fingerprint: deviceId, getToken: () => store.token })
 *   const confirmToken = await condo.startPhoneConfirmation('+919876543210', captcha)
 */
export function createCondoClient (options: CondoClientOptions): CondoClient {
    const transport = createTransport(options)
    return { ...createApi(transport), request: transport.request }
}
