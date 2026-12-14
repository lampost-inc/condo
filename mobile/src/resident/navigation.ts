import { createNavigationContainerRef } from '@react-navigation/native'

import type { ID, Pass, RegularVisitor, Visit } from '../core/types'

export type ResidentTabs = {
    Home: undefined
    Visitors: { segment?: 'inside' | 'history' | 'passes' } | undefined
    DailyHelp: undefined
    Parcels: undefined
    More: undefined
}

export type ResidentStack = {
    Tabs: { screen?: keyof ResidentTabs } | undefined
    Approval: { visitId: ID, visit?: Visit, decided?: 'approve' | 'deny' | 'leave_at_gate' }
    InviteGuest: undefined
    PassShare: { pass: Pass }
    DailyHelpAdd: undefined
    DailyHelpDetail: { regularVisitor: RegularVisitor }
    Tickets: undefined
    TicketNew: undefined
    TicketDetail: { ticketId: string }
    Notices: undefined
    Household: undefined
    AddFlat: undefined
    SwitchLocation: undefined
}

export const navigationRef = createNavigationContainerRef<ResidentStack>()

/** Open the approval sheet from anywhere (push tap, live event). Ignores repeats for the same visit. */
export function openApproval (visitId: ID, extra: Partial<ResidentStack['Approval']> = {}): void {
    if (!navigationRef.isReady()) return
    const route = navigationRef.getCurrentRoute()
    if (route?.name === 'Approval' && (route.params as ResidentStack['Approval'] | undefined)?.visitId === visitId) return
    navigationRef.navigate('Approval', { visitId, ...extra })
}
