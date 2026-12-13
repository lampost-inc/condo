import { useSession } from '../core/session'

import type { Host } from '../core/types'

/** The active flat/department membership. Resident screens only render when one is chosen. */
export function useHostContext (): { host: Host, hostLocationId: string, siteId: string } {
    const { activeHost } = useSession()
    if (!activeHost) throw new Error('No active host: screens must render inside ResidentRoot after the picker')
    return { host: activeHost, hostLocationId: activeHost.hostLocation.id, siteId: activeHost.site.id }
}
