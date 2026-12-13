// Guard app root (APP_VARIANT=guard). Flow:
//   1. Gate assignment for this phone (once, by whoever installs it)  -> SetupScreen
//   2. Duty login with name + PIN                                      -> DutyLoginScreen
//   3. Duty: home, visitors, passes, daily help, parcels, inside list  -> GuardNavigator
// Renders its own NavigationContainer (src/core/README.md).

import { NavigationContainer } from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import React, { useCallback, useEffect, useState } from 'react'
import { ActivityIndicator, View } from 'react-native'

import { registerForPush } from '../core/push'
import { useSession } from '../core/session'
import { colors } from '../core/theme'

import { GuardProvider } from './context'
import { loadDeviceConfig, saveGate } from './device'
import { VisitsProvider } from './hooks/visits'
import { DutyLoginScreen } from './screens/DutyLoginScreen'
import { HomeScreen } from './screens/HomeScreen'
import { InsideScreen } from './screens/InsideScreen'
import { ParcelsScreen } from './screens/ParcelsScreen'
import { PickLocationScreen } from './screens/PickLocationScreen'
import { QueueScreen } from './screens/QueueScreen'
import { RegularScreen } from './screens/RegularScreen'
import { SetupScreen } from './screens/SetupScreen'
import { VerifyPassScreen } from './screens/VerifyPassScreen'
import { VisitorFormScreen } from './screens/VisitorFormScreen'

import type { DeviceConfig } from './device'
import type { GuardStackParams } from './navigation'

const Stack = createNativeStackNavigator<GuardStackParams>()

/** The on-duty screens. Exported for tests (wrap in providers + a container). */
export function GuardNavigator (): React.JSX.Element {
    return (
        <Stack.Navigator screenOptions={{ headerShown: false, animation: 'fade' }}>
            <Stack.Screen name='Home' component={HomeScreen} />
            <Stack.Screen name='PickLocation' component={PickLocationScreen} />
            <Stack.Screen name='VisitorForm' component={VisitorFormScreen} />
            <Stack.Screen name='VerifyPass' component={VerifyPassScreen} />
            <Stack.Screen name='Regular' component={RegularScreen} />
            <Stack.Screen name='Parcels' component={ParcelsScreen} />
            <Stack.Screen name='Inside' component={InsideScreen} />
            <Stack.Screen name='Queue' component={QueueScreen} />
        </Stack.Navigator>
    )
}

function OnDuty (): React.JSX.Element {
    const { api } = useSession()
    useEffect(() => {
        // Guard phones get pushes too (e.g. a resident's decision while the app is backgrounded).
        registerForPush(api, 'guard').catch(() => undefined)
    }, [api])
    return (
        <GuardProvider>
            <VisitsProvider>
                <NavigationContainer>
                    <GuardNavigator />
                </NavigationContainer>
            </VisitsProvider>
        </GuardProvider>
    )
}

export function GuardRoot (): React.JSX.Element {
    const { ready, me, token } = useSession()
    const [device, setDevice] = useState<DeviceConfig | null>(null)
    const [editingGate, setEditingGate] = useState(false)

    useEffect(() => { loadDeviceConfig().then(setDevice).catch(() => setDevice({ gateId: null, deviceId: 'guard-unknown', label: null })) }, [])

    const onSaveGate = useCallback(async (gateId: string, label: string | null) => {
        await saveGate(gateId, label)
        setDevice(d => (d ? { ...d, gateId, label } : d))
        setEditingGate(false)
    }, [])

    if (!ready || !device) {
        return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg }}><ActivityIndicator size='large' color={colors.brand} /></View>
    }

    const onDuty = !!token && me?.role === 'guard' && !!me.guardDevice?.gate?.id
    if (onDuty) return <OnDuty />
    if (!device.gateId || editingGate) return <SetupScreen initialGateId={device.gateId} onSave={(g, l) => { void onSaveGate(g, l) }} />
    return <DutyLoginScreen gateId={device.gateId} deviceId={device.deviceId} onChangeGate={() => setEditingGate(true)} />
}

export default GuardRoot
