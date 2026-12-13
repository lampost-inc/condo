import type { NativeStackScreenProps } from '@react-navigation/native-stack'

export type GuardStackParams = {
    Home: undefined
    PickLocation: { mode: 'visit' | 'parcel', visitId?: string, courier?: string }
    VisitorForm: { hostLocationId: string, hostLocationName: string }
    VerifyPass: undefined
    Regular: undefined
    Parcels: { hostLocationId?: string, hostLocationName?: string, visitId?: string, courier?: string } | undefined
    Inside: undefined
    Queue: undefined
}

export type GuardScreenProps<K extends keyof GuardStackParams> = NativeStackScreenProps<GuardStackParams, K>
