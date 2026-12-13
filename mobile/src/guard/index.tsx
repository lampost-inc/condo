// Placeholder created by W4 so the shell compiles. W5 owns this folder and replaces it.
import React from 'react'
import { View } from 'react-native'

import { Text } from '../core/ui'

export function GuardRoot (): React.JSX.Element {
    return (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }} testID='guard.placeholder'>
            <Text variant='heading'>Guard app</Text>
        </View>
    )
}

export default GuardRoot
