// Chooses the app by build variant. The Guard app is W5's GuardRoot (it handles its
// own duty login); the Resident app is the navigator in src/resident.

import React from 'react'

import { APP_VARIANT } from '../core/config'
import { GuardRoot } from '../guard'
import { ResidentRoot } from '../resident/ResidentRoot'

export function RootNavigator (): React.JSX.Element {
    return APP_VARIANT === 'guard' ? <GuardRoot /> : <ResidentRoot />
}
