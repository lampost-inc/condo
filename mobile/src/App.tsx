import { StatusBar } from 'expo-status-bar'
import React from 'react'
import { SafeAreaProvider } from 'react-native-safe-area-context'

import { LiveProvider } from './core/live'
import { SessionProvider } from './core/session'
import { RootNavigator } from './navigation/RootNavigator'

export default function App (): React.JSX.Element {
    return (
        <SafeAreaProvider>
            <SessionProvider>
                <LiveProvider>
                    <StatusBar style='dark' />
                    <RootNavigator />
                </LiveProvider>
            </SessionProvider>
        </SafeAreaProvider>
    )
}
