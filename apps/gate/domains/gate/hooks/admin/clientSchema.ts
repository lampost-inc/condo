/**
 * React hooks for the admin screens, one set per list.
 * Typed loosely until `yarn workspace @app/gate maketypes` generates apps/gate/schema.ts.
 */
import { generateReactHooks } from '@open-condo/codegen/generate.hooks'

import {
    AdminAttendance,
    AdminDelivery,
    AdminEntryLog,
    AdminGate,
    AdminGuardDevice,
    AdminGuardPin,
    AdminHost,
    AdminHostLocation,
    AdminRegularVisitor,
    AdminSite,
    AdminVisit,
} from './gql'

/* eslint-disable @typescript-eslint/no-explicit-any */
type Obj = any
type Input = any
type Vars = any
/* eslint-enable @typescript-eslint/no-explicit-any */

const hooks = (documents) => generateReactHooks<Obj, Input, Input, Vars>(documents)

export const Site = hooks(AdminSite)
export const Gate = hooks(AdminGate)
export const GuardDevice = hooks(AdminGuardDevice)
export const GuardPin = hooks(AdminGuardPin)
export const HostLocation = hooks(AdminHostLocation)
export const Host = hooks(AdminHost)
export const RegularVisitor = hooks(AdminRegularVisitor)
export const Visit = hooks(AdminVisit)
export const EntryLog = hooks(AdminEntryLog)
export const Delivery = hooks(AdminDelivery)
export const Attendance = hooks(AdminAttendance)
