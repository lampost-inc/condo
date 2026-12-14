// Resident app: sign-in -> pick a flat (if several) -> tabs. Also wires push
// (registration, taps, Approve/Deny/Leave-at-gate actions) and opens the approval
// sheet when a live event says someone is waiting at this flat.

import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { NavigationContainer } from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import React, { useEffect, useRef, useState } from 'react'
import { AppState } from 'react-native'

import { useLive } from '../core/live'
import { registerForPush, usePushResponses } from '../core/push'
import { useSession } from '../core/session'
import { s } from '../core/strings'
import { useTerms } from '../core/terms'
import { colors } from '../core/theme'
import { Loading } from '../core/ui'
import { navigationRef, openApproval } from './navigation'
import { AddFlatScreen } from './screens/AddFlatScreen'
import { ApprovalScreen } from './screens/ApprovalScreen'
import { DailyHelpAddScreen } from './screens/DailyHelpAddScreen'
import { DailyHelpDetailScreen } from './screens/DailyHelpDetailScreen'
import { DailyHelpScreen } from './screens/DailyHelpScreen'
import { FlatPickerScreen } from './screens/FlatPickerScreen'
import { HomeScreen } from './screens/HomeScreen'
import { HouseholdScreen } from './screens/HouseholdScreen'
import { InviteGuestScreen } from './screens/InviteGuestScreen'
import { LoginScreen } from './screens/LoginScreen'
import { MoreScreen } from './screens/MoreScreen'
import { NoticesScreen } from './screens/NoticesScreen'
import { ParcelsScreen } from './screens/ParcelsScreen'
import { PassShareScreen } from './screens/PassShareScreen'
import { TicketDetailScreen } from './screens/TicketDetailScreen'
import { TicketNewScreen } from './screens/TicketNewScreen'
import { TicketsScreen } from './screens/TicketsScreen'
import { VisitorsScreen } from './screens/VisitorsScreen'

import type { ResidentStack, ResidentTabs } from './navigation'
import type { Visit } from '../core/types'

const Stack = createNativeStackNavigator<ResidentStack>()
const Tabs = createBottomTabNavigator<ResidentTabs>()

function TabsNavigator (): React.JSX.Element {
    const { t } = useTerms()
    return (
        <Tabs.Navigator screenOptions={{ tabBarActiveTintColor: colors.brand, headerTitleStyle: { fontWeight: '700' } }}>
            <Tabs.Screen name='Home' component={HomeScreen} options={{ headerShown: false, tabBarButtonTestID: 'resident.tab.home' }} />
            <Tabs.Screen name='Visitors' component={VisitorsScreen} options={{ title: t('visits'), tabBarButtonTestID: 'resident.tab.visitors' }} />
            <Tabs.Screen name='DailyHelp' component={DailyHelpScreen} options={{ title: t('regularVisitors'), tabBarButtonTestID: 'resident.tab.help' }} />
            <Tabs.Screen name='Parcels' component={ParcelsScreen} options={{ title: t('deliveries'), tabBarButtonTestID: 'resident.tab.parcels' }} />
            <Tabs.Screen name='More' component={MoreScreen} options={{ title: 'More', tabBarButtonTestID: 'resident.tab.more' }} />
        </Tabs.Navigator>
    )
}

/** Push + live wiring; renders nothing. Lives inside the NavigationContainer. */
function GateAlerts (): null {
    const { api, activeHost, token } = useSession()
    const hostLocationId = activeHost?.hostLocation.id
    const hostId = activeHost?.id

    // Register this phone for pushes once per sign-in and on return to the foreground.
    const registeredFor = useRef<string | null>(null)
    useEffect(() => {
        if (!token) return
        const register = () => {
            if (registeredFor.current === token) return
            registeredFor.current = token
            void registerForPush(api, 'resident')
        }
        register()
        const sub = AppState.addEventListener('change', st => { if (st === 'active') register() })
        return () => sub.remove()
    }, [api, token])

    usePushResponses({
        onDecision: (visitId, decision) => openApproval(visitId, { decided: decision }),
        onOpen: data => {
            if (data.visitId) openApproval(data.visitId)
            else if (data.deliveryId && navigationRef.isReady()) navigationRef.navigate('Tabs', { screen: 'Parcels' })
        },
    }, !!token)

    const maybeOpen = (visit: Visit) => {
        if (visit.status === 'pending' && visit.hostLocation.id === hostLocationId && AppState.currentState === 'active') {
            openApproval(visit.id, { visit })
        }
    }
    useLive('visit.created', e => maybeOpen(e.data))
    useLive('visit.escalated', e => { if (hostId && e.data.hostIds.includes(hostId)) maybeOpen(e.data.visit) })
    return null
}

/** Signed in, no flat chosen: add one when there is none, otherwise pick (or add another). */
function NoActiveFlat ({ hasFlats }: { hasFlats: boolean }): React.JSX.Element {
    const [adding, setAdding] = useState(false)
    if (!hasFlats) return <AddFlatScreen />
    if (adding) return <AddFlatScreen onCancel={() => setAdding(false)} onDone={() => setAdding(false)} />
    return <FlatPickerScreen onAddFlat={() => setAdding(true)} />
}

export function ResidentRoot (): React.JSX.Element {
    const { ready, token, me, activeHost } = useSession()
    const { t } = useTerms()

    if (!ready) return <Loading testID='resident.boot' />
    if (!token || !me) return <LoginScreen />
    if (!activeHost) return <NoActiveFlat hasFlats={me.hosts.length > 0} />

    return (
        <NavigationContainer ref={navigationRef}>
            <GateAlerts />
            <Stack.Navigator screenOptions={{ headerTintColor: colors.brand }}>
                <Stack.Screen name='Tabs' component={TabsNavigator} options={{ headerShown: false }} />
                <Stack.Screen name='Approval' component={ApprovalScreen} options={{ presentation: 'fullScreenModal', headerShown: false, gestureEnabled: false }} />
                <Stack.Screen name='InviteGuest' component={InviteGuestScreen} options={{ title: s('invite.title'), presentation: 'modal' }} />
                <Stack.Screen name='PassShare' component={PassShareScreen} options={{ title: t('pass') }} />
                <Stack.Screen name='DailyHelpAdd' component={DailyHelpAddScreen} options={{ title: t('regularVisitor'), presentation: 'modal' }} />
                <Stack.Screen name='DailyHelpDetail' component={DailyHelpDetailScreen} options={{ title: t('regularVisitor') }} />
                <Stack.Screen name='Tickets' component={TicketsScreen} options={{ title: t('tickets') }} />
                <Stack.Screen name='TicketNew' component={TicketNewScreen} options={{ title: s('tickets.new', { ticket: t('ticket') }), presentation: 'modal' }} />
                <Stack.Screen name='TicketDetail' component={TicketDetailScreen} options={{ title: t('ticket') }} />
                <Stack.Screen name='Notices' component={NoticesScreen} options={{ title: t('notices') }} />
                <Stack.Screen name='Household' component={HouseholdScreen} options={{ title: t('household') }} />
                <Stack.Screen name='SwitchLocation' options={{ title: s('more.switchLocation', { hostLocation: t('hostLocation') }) }}>
                    {({ navigation }) => <FlatPickerScreen onDone={() => navigation.goBack()} onAddFlat={() => navigation.navigate('AddFlat')} />}
                </Stack.Screen>
                <Stack.Screen name='AddFlat' options={{ title: s('addFlat.title', { hostLocation: t('hostLocation').toLowerCase() }), presentation: 'modal' }}>
                    {({ navigation }) => <AddFlatScreen onCancel={() => navigation.goBack()} onDone={() => navigation.goBack()} />}
                </Stack.Screen>
            </Stack.Navigator>
        </NavigationContainer>
    )
}
