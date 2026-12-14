export type Maybe<T> = T | null;
export type InputMaybe<T> = Maybe<T>;
export type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
export type MakeOptional<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]?: Maybe<T[SubKey]> };
export type MakeMaybe<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]: Maybe<T[SubKey]> };
export type MakeEmpty<T extends { [key: string]: unknown }, K extends keyof T> = { [_ in K]?: never };
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string; }
  String: { input: string; output: string; }
  Boolean: { input: boolean; output: boolean; }
  Int: { input: number; output: number; }
  Float: { input: number; output: number; }
  /** File, that could be loaded through new file server or by legacy way */
  FileMeta: { input: any; output: any; }
  /** The `JSON` scalar type represents JSON values as specified by [ECMA-404](http://www.ecma-international.org/publications/files/ECMA-ST/ECMA-404.pdf). */
  JSON: { input: any; output: any; }
  /** The `Upload` scalar type represents a file upload. */
  Upload: { input: any; output: any; }
};

/**  One check-in (and later check-out) of a regular visitor. Written by checkInRegularVisitor / checkOutRegularVisitor  */
export type Attendance = {
  __typename?: 'Attendance';
  /**
   * This virtual field will be resolved in one of the following ways (in this order):
   *  1. Execution of 'labelResolver' set on the Attendance List config, or
   *  2. As an alias to the field set on 'labelField' in the Attendance List config, or
   *  3. As an alias to a 'name' field on the Attendance List (if one exists), or
   *  4. As an alias to the 'id' field on the Attendance List.
   */
  _label_?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  /**  Identifies a user, which has created this record. It is a technical connection, that can represent real users, as well as automated systems (bots, scripts). This field should not participate in business logic.  */
  createdBy?: Maybe<User>;
  deletedAt?: Maybe<Scalars['String']['output']>;
  /**  Data structure Version  */
  dv?: Maybe<Scalars['Int']['output']>;
  /**  Gate of the check-in  */
  gate?: Maybe<Gate>;
  id: Scalars['ID']['output'];
  /**  Check-in time  */
  inAt?: Maybe<Scalars['String']['output']>;
  newId?: Maybe<Scalars['String']['output']>;
  /**  Check-out time  */
  outAt?: Maybe<Scalars['String']['output']>;
  /**  Who came in  */
  regularVisitor?: Maybe<RegularVisitor>;
  /**  Client-side device identification used for the anti-fraud detection. Example `{ "dv":1, "fingerprint":"VaxSw2aXZa"}`. Where the `fingerprint` should be the same for the same devices and it's not linked to the user ID. It's the device ID like browser / mobile application / remote system  */
  sender?: Maybe<SenderField>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  /**  Identifies a user, which has updated this record. It is a technical connection, that can represent real users, as well as automated systems (bots, scripts). This field should not participate in business logic.  */
  updatedBy?: Maybe<User>;
  v?: Maybe<Scalars['Int']['output']>;
};

export type AttendanceCreateInput = {
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdBy?: InputMaybe<UserRelateToOneInput>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  gate?: InputMaybe<GateRelateToOneInput>;
  inAt?: InputMaybe<Scalars['String']['input']>;
  newId?: InputMaybe<Scalars['String']['input']>;
  outAt?: InputMaybe<Scalars['String']['input']>;
  regularVisitor?: InputMaybe<RegularVisitorRelateToOneInput>;
  sender?: InputMaybe<SenderFieldInput>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<UserRelateToOneInput>;
  v?: InputMaybe<Scalars['Int']['input']>;
};

export type AttendanceDay = {
  __typename?: 'AttendanceDay';
  date: Scalars['String']['output'];
  inAt?: Maybe<Scalars['String']['output']>;
  minutes?: Maybe<Scalars['Int']['output']>;
  outAt?: Maybe<Scalars['String']['output']>;
};

/**  A keystone list  */
export type AttendanceHistoryRecord = {
  __typename?: 'AttendanceHistoryRecord';
  /**
   * This virtual field will be resolved in one of the following ways (in this order):
   *  1. Execution of 'labelResolver' set on the AttendanceHistoryRecord List config, or
   *  2. As an alias to the field set on 'labelField' in the AttendanceHistoryRecord List config, or
   *  3. As an alias to a 'name' field on the AttendanceHistoryRecord List (if one exists), or
   *  4. As an alias to the 'id' field on the AttendanceHistoryRecord List.
   */
  _label_?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  deletedAt?: Maybe<Scalars['String']['output']>;
  dv?: Maybe<Scalars['Int']['output']>;
  gate?: Maybe<Scalars['String']['output']>;
  history_action?: Maybe<AttendanceHistoryRecordHistoryActionType>;
  history_date?: Maybe<Scalars['String']['output']>;
  history_id?: Maybe<Scalars['String']['output']>;
  id: Scalars['ID']['output'];
  inAt?: Maybe<Scalars['String']['output']>;
  newId?: Maybe<Scalars['JSON']['output']>;
  outAt?: Maybe<Scalars['String']['output']>;
  regularVisitor?: Maybe<Scalars['String']['output']>;
  sender?: Maybe<Scalars['JSON']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  v?: Maybe<Scalars['Int']['output']>;
};

export type AttendanceHistoryRecordCreateInput = {
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdBy?: InputMaybe<Scalars['String']['input']>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  gate?: InputMaybe<Scalars['String']['input']>;
  history_action?: InputMaybe<AttendanceHistoryRecordHistoryActionType>;
  history_date?: InputMaybe<Scalars['String']['input']>;
  history_id?: InputMaybe<Scalars['String']['input']>;
  inAt?: InputMaybe<Scalars['String']['input']>;
  newId?: InputMaybe<Scalars['JSON']['input']>;
  outAt?: InputMaybe<Scalars['String']['input']>;
  regularVisitor?: InputMaybe<Scalars['String']['input']>;
  sender?: InputMaybe<Scalars['JSON']['input']>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<Scalars['String']['input']>;
  v?: InputMaybe<Scalars['Int']['input']>;
};

export enum AttendanceHistoryRecordHistoryActionType {
  C = 'c',
  D = 'd',
  U = 'u'
}

export type AttendanceHistoryRecordUpdateInput = {
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdBy?: InputMaybe<Scalars['String']['input']>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  gate?: InputMaybe<Scalars['String']['input']>;
  history_action?: InputMaybe<AttendanceHistoryRecordHistoryActionType>;
  history_date?: InputMaybe<Scalars['String']['input']>;
  history_id?: InputMaybe<Scalars['String']['input']>;
  inAt?: InputMaybe<Scalars['String']['input']>;
  newId?: InputMaybe<Scalars['JSON']['input']>;
  outAt?: InputMaybe<Scalars['String']['input']>;
  regularVisitor?: InputMaybe<Scalars['String']['input']>;
  sender?: InputMaybe<Scalars['JSON']['input']>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<Scalars['String']['input']>;
  v?: InputMaybe<Scalars['Int']['input']>;
};

export type AttendanceHistoryRecordWhereInput = {
  AND?: InputMaybe<Array<InputMaybe<AttendanceHistoryRecordWhereInput>>>;
  OR?: InputMaybe<Array<InputMaybe<AttendanceHistoryRecordWhereInput>>>;
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdAt_gt?: InputMaybe<Scalars['String']['input']>;
  createdAt_gte?: InputMaybe<Scalars['String']['input']>;
  createdAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdAt_lt?: InputMaybe<Scalars['String']['input']>;
  createdAt_lte?: InputMaybe<Scalars['String']['input']>;
  createdAt_not?: InputMaybe<Scalars['String']['input']>;
  createdAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdBy?: InputMaybe<Scalars['String']['input']>;
  createdBy_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdBy_not?: InputMaybe<Scalars['String']['input']>;
  createdBy_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_gt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_gte?: InputMaybe<Scalars['String']['input']>;
  deletedAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  deletedAt_lt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_lte?: InputMaybe<Scalars['String']['input']>;
  deletedAt_not?: InputMaybe<Scalars['String']['input']>;
  deletedAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  dv_gt?: InputMaybe<Scalars['Int']['input']>;
  dv_gte?: InputMaybe<Scalars['Int']['input']>;
  dv_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  dv_lt?: InputMaybe<Scalars['Int']['input']>;
  dv_lte?: InputMaybe<Scalars['Int']['input']>;
  dv_not?: InputMaybe<Scalars['Int']['input']>;
  dv_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  gate?: InputMaybe<Scalars['String']['input']>;
  gate_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  gate_not?: InputMaybe<Scalars['String']['input']>;
  gate_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  history_action?: InputMaybe<AttendanceHistoryRecordHistoryActionType>;
  history_action_in?: InputMaybe<Array<InputMaybe<AttendanceHistoryRecordHistoryActionType>>>;
  history_action_not?: InputMaybe<AttendanceHistoryRecordHistoryActionType>;
  history_action_not_in?: InputMaybe<Array<InputMaybe<AttendanceHistoryRecordHistoryActionType>>>;
  history_date?: InputMaybe<Scalars['String']['input']>;
  history_date_gt?: InputMaybe<Scalars['String']['input']>;
  history_date_gte?: InputMaybe<Scalars['String']['input']>;
  history_date_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  history_date_lt?: InputMaybe<Scalars['String']['input']>;
  history_date_lte?: InputMaybe<Scalars['String']['input']>;
  history_date_not?: InputMaybe<Scalars['String']['input']>;
  history_date_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  history_id?: InputMaybe<Scalars['String']['input']>;
  history_id_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  history_id_not?: InputMaybe<Scalars['String']['input']>;
  history_id_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  id?: InputMaybe<Scalars['ID']['input']>;
  id_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  id_not?: InputMaybe<Scalars['ID']['input']>;
  id_not_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  inAt?: InputMaybe<Scalars['String']['input']>;
  inAt_gt?: InputMaybe<Scalars['String']['input']>;
  inAt_gte?: InputMaybe<Scalars['String']['input']>;
  inAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  inAt_lt?: InputMaybe<Scalars['String']['input']>;
  inAt_lte?: InputMaybe<Scalars['String']['input']>;
  inAt_not?: InputMaybe<Scalars['String']['input']>;
  inAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  newId?: InputMaybe<Scalars['JSON']['input']>;
  newId_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  newId_not?: InputMaybe<Scalars['JSON']['input']>;
  newId_not_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  outAt?: InputMaybe<Scalars['String']['input']>;
  outAt_gt?: InputMaybe<Scalars['String']['input']>;
  outAt_gte?: InputMaybe<Scalars['String']['input']>;
  outAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  outAt_lt?: InputMaybe<Scalars['String']['input']>;
  outAt_lte?: InputMaybe<Scalars['String']['input']>;
  outAt_not?: InputMaybe<Scalars['String']['input']>;
  outAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  regularVisitor?: InputMaybe<Scalars['String']['input']>;
  regularVisitor_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  regularVisitor_not?: InputMaybe<Scalars['String']['input']>;
  regularVisitor_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  sender?: InputMaybe<Scalars['JSON']['input']>;
  sender_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  sender_not?: InputMaybe<Scalars['JSON']['input']>;
  sender_not_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_gt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_gte?: InputMaybe<Scalars['String']['input']>;
  updatedAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedAt_lt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_lte?: InputMaybe<Scalars['String']['input']>;
  updatedAt_not?: InputMaybe<Scalars['String']['input']>;
  updatedAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedBy?: InputMaybe<Scalars['String']['input']>;
  updatedBy_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedBy_not?: InputMaybe<Scalars['String']['input']>;
  updatedBy_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  v?: InputMaybe<Scalars['Int']['input']>;
  v_gt?: InputMaybe<Scalars['Int']['input']>;
  v_gte?: InputMaybe<Scalars['Int']['input']>;
  v_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  v_lt?: InputMaybe<Scalars['Int']['input']>;
  v_lte?: InputMaybe<Scalars['Int']['input']>;
  v_not?: InputMaybe<Scalars['Int']['input']>;
  v_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
};

export type AttendanceHistoryRecordWhereUniqueInput = {
  id: Scalars['ID']['input'];
};

export type AttendanceHistoryRecordsCreateInput = {
  data?: InputMaybe<AttendanceHistoryRecordCreateInput>;
};

export type AttendanceHistoryRecordsUpdateInput = {
  data?: InputMaybe<AttendanceHistoryRecordUpdateInput>;
  id: Scalars['ID']['input'];
};

export type AttendanceMonth = {
  __typename?: 'AttendanceMonth';
  days: Array<AttendanceDay>;
  daysPresent: Scalars['Int']['output'];
  month: Scalars['String']['output'];
  regularVisitor: RegularVisitor;
};

export type AttendanceUpdateInput = {
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdBy?: InputMaybe<UserRelateToOneInput>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  gate?: InputMaybe<GateRelateToOneInput>;
  inAt?: InputMaybe<Scalars['String']['input']>;
  newId?: InputMaybe<Scalars['String']['input']>;
  outAt?: InputMaybe<Scalars['String']['input']>;
  regularVisitor?: InputMaybe<RegularVisitorRelateToOneInput>;
  sender?: InputMaybe<SenderFieldInput>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<UserRelateToOneInput>;
  v?: InputMaybe<Scalars['Int']['input']>;
};

export type AttendanceWhereInput = {
  AND?: InputMaybe<Array<InputMaybe<AttendanceWhereInput>>>;
  OR?: InputMaybe<Array<InputMaybe<AttendanceWhereInput>>>;
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdAt_gt?: InputMaybe<Scalars['String']['input']>;
  createdAt_gte?: InputMaybe<Scalars['String']['input']>;
  createdAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdAt_lt?: InputMaybe<Scalars['String']['input']>;
  createdAt_lte?: InputMaybe<Scalars['String']['input']>;
  createdAt_not?: InputMaybe<Scalars['String']['input']>;
  createdAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdBy?: InputMaybe<UserWhereInput>;
  createdBy_is_null?: InputMaybe<Scalars['Boolean']['input']>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_gt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_gte?: InputMaybe<Scalars['String']['input']>;
  deletedAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  deletedAt_lt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_lte?: InputMaybe<Scalars['String']['input']>;
  deletedAt_not?: InputMaybe<Scalars['String']['input']>;
  deletedAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  dv_gt?: InputMaybe<Scalars['Int']['input']>;
  dv_gte?: InputMaybe<Scalars['Int']['input']>;
  dv_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  dv_lt?: InputMaybe<Scalars['Int']['input']>;
  dv_lte?: InputMaybe<Scalars['Int']['input']>;
  dv_not?: InputMaybe<Scalars['Int']['input']>;
  dv_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  gate?: InputMaybe<GateWhereInput>;
  gate_is_null?: InputMaybe<Scalars['Boolean']['input']>;
  id?: InputMaybe<Scalars['ID']['input']>;
  id_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  id_not?: InputMaybe<Scalars['ID']['input']>;
  id_not_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  inAt?: InputMaybe<Scalars['String']['input']>;
  inAt_gt?: InputMaybe<Scalars['String']['input']>;
  inAt_gte?: InputMaybe<Scalars['String']['input']>;
  inAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  inAt_lt?: InputMaybe<Scalars['String']['input']>;
  inAt_lte?: InputMaybe<Scalars['String']['input']>;
  inAt_not?: InputMaybe<Scalars['String']['input']>;
  inAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  newId?: InputMaybe<Scalars['String']['input']>;
  newId_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  newId_not?: InputMaybe<Scalars['String']['input']>;
  newId_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  outAt?: InputMaybe<Scalars['String']['input']>;
  outAt_gt?: InputMaybe<Scalars['String']['input']>;
  outAt_gte?: InputMaybe<Scalars['String']['input']>;
  outAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  outAt_lt?: InputMaybe<Scalars['String']['input']>;
  outAt_lte?: InputMaybe<Scalars['String']['input']>;
  outAt_not?: InputMaybe<Scalars['String']['input']>;
  outAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  regularVisitor?: InputMaybe<RegularVisitorWhereInput>;
  regularVisitor_is_null?: InputMaybe<Scalars['Boolean']['input']>;
  sender?: InputMaybe<SenderFieldInput>;
  sender_in?: InputMaybe<Array<InputMaybe<SenderFieldInput>>>;
  sender_not?: InputMaybe<SenderFieldInput>;
  sender_not_in?: InputMaybe<Array<InputMaybe<SenderFieldInput>>>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_gt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_gte?: InputMaybe<Scalars['String']['input']>;
  updatedAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedAt_lt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_lte?: InputMaybe<Scalars['String']['input']>;
  updatedAt_not?: InputMaybe<Scalars['String']['input']>;
  updatedAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedBy?: InputMaybe<UserWhereInput>;
  updatedBy_is_null?: InputMaybe<Scalars['Boolean']['input']>;
  v?: InputMaybe<Scalars['Int']['input']>;
  v_gt?: InputMaybe<Scalars['Int']['input']>;
  v_gte?: InputMaybe<Scalars['Int']['input']>;
  v_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  v_lt?: InputMaybe<Scalars['Int']['input']>;
  v_lte?: InputMaybe<Scalars['Int']['input']>;
  v_not?: InputMaybe<Scalars['Int']['input']>;
  v_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
};

export type AttendanceWhereUniqueInput = {
  id: Scalars['ID']['input'];
};

export type AttendancesCreateInput = {
  data?: InputMaybe<AttendanceCreateInput>;
};

export type AttendancesUpdateInput = {
  data?: InputMaybe<AttendanceUpdateInput>;
  id: Scalars['ID']['input'];
};

export type AuthResult = {
  __typename?: 'AuthResult';
  me: Me;
  token: Scalars['String']['output'];
};

export type AuthenticateWithCondoTokenInput = {
  condoToken: Scalars['String']['input'];
};

export type CancelVisitRequestInput = {
  visitId: Scalars['ID']['input'];
};

export type CheckInResult = {
  __typename?: 'CheckInResult';
  attendance?: Maybe<Attendance>;
  ok: Scalars['Boolean']['output'];
  reason?: Maybe<Scalars['String']['output']>;
  regularVisitor?: Maybe<RegularVisitor>;
};

export type CollectDeliveryInput = {
  deliveryId: Scalars['ID']['input'];
  otp: Scalars['String']['input'];
};

export type CreateGuestPassInput = {
  hostLocationId: Scalars['ID']['input'];
  kind: PassKindType;
  maxUses?: InputMaybe<Scalars['Int']['input']>;
  recurrence?: InputMaybe<PassRecurrenceInput>;
  validFrom: Scalars['String']['input'];
  validTo: Scalars['String']['input'];
  visitorName: Scalars['String']['input'];
  visitorPhone?: InputMaybe<Scalars['String']['input']>;
};

export type CreateVisitRequestInput = {
  clientRequestId?: InputMaybe<Scalars['String']['input']>;
  gateId: Scalars['ID']['input'];
  hostLocationId: Scalars['ID']['input'];
  note?: InputMaybe<Scalars['String']['input']>;
  photo?: InputMaybe<Scalars['Upload']['input']>;
  purpose: VisitPurposeType;
  visitorName: Scalars['String']['input'];
  visitorPhone?: InputMaybe<Scalars['String']['input']>;
};

export type DecideVisitRequestInput = {
  decision: VisitDecision;
  visitId: Scalars['ID']['input'];
};

export type DeliveriesCreateInput = {
  data?: InputMaybe<DeliveryCreateInput>;
};

export type DeliveriesUpdateInput = {
  data?: InputMaybe<DeliveryUpdateInput>;
  id: Scalars['ID']['input'];
};

/**  A parcel (society) or inbound delivery (factory) left at the gate. Written by logDelivery, closed by collectDelivery  */
export type Delivery = {
  __typename?: 'Delivery';
  /**
   * This virtual field will be resolved in one of the following ways (in this order):
   *  1. Execution of 'labelResolver' set on the Delivery List config, or
   *  2. As an alias to the field set on 'labelField' in the Delivery List config, or
   *  3. As an alias to a 'name' field on the Delivery List (if one exists), or
   *  4. As an alias to the 'id' field on the Delivery List.
   */
  _label_?: Maybe<Scalars['String']['output']>;
  /**  Idempotency key from the guard app offline queue  */
  clientRequestId?: Maybe<Scalars['String']['output']>;
  /**  When it was collected  */
  collectedAt?: Maybe<Scalars['String']['output']>;
  /**  One-time code the host shows to collect it. Never returned to guards  */
  collectionOtp?: Maybe<Scalars['String']['output']>;
  /**  Courier company  */
  courier?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  /**  Identifies a user, which has created this record. It is a technical connection, that can represent real users, as well as automated systems (bots, scripts). This field should not participate in business logic.  */
  createdBy?: Maybe<User>;
  deletedAt?: Maybe<Scalars['String']['output']>;
  /**  Data structure Version  */
  dv?: Maybe<Scalars['Int']['output']>;
  /**  Gate holding it  */
  gate?: Maybe<Gate>;
  /**  Flat or department it is for  */
  hostLocation?: Maybe<HostLocation>;
  id: Scalars['ID']['output'];
  newId?: Maybe<Scalars['String']['output']>;
  /**  Free text  */
  note?: Maybe<Scalars['String']['output']>;
  /**  Photo of the parcel  */
  photo?: Maybe<File>;
  /**  When the guard logged it  */
  receivedAt?: Maybe<Scalars['String']['output']>;
  /**  Client-side device identification used for the anti-fraud detection. Example `{ "dv":1, "fingerprint":"VaxSw2aXZa"}`. Where the `fingerprint` should be the same for the same devices and it's not linked to the user ID. It's the device ID like browser / mobile application / remote system  */
  sender?: Maybe<SenderField>;
  /**  at_gate, collected or returned  */
  status?: Maybe<DeliveryStatusType>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  /**  Identifies a user, which has updated this record. It is a technical connection, that can represent real users, as well as automated systems (bots, scripts). This field should not participate in business logic.  */
  updatedBy?: Maybe<User>;
  v?: Maybe<Scalars['Int']['output']>;
  /**  Visit (purpose delivery, status leave_at_gate) this came from  */
  visit?: Maybe<Visit>;
};

export type DeliveryCreateInput = {
  clientRequestId?: InputMaybe<Scalars['String']['input']>;
  collectedAt?: InputMaybe<Scalars['String']['input']>;
  collectionOtp?: InputMaybe<Scalars['String']['input']>;
  courier?: InputMaybe<Scalars['String']['input']>;
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdBy?: InputMaybe<UserRelateToOneInput>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  gate?: InputMaybe<GateRelateToOneInput>;
  hostLocation?: InputMaybe<HostLocationRelateToOneInput>;
  newId?: InputMaybe<Scalars['String']['input']>;
  note?: InputMaybe<Scalars['String']['input']>;
  photo?: InputMaybe<Scalars['FileMeta']['input']>;
  receivedAt?: InputMaybe<Scalars['String']['input']>;
  sender?: InputMaybe<SenderFieldInput>;
  status?: InputMaybe<DeliveryStatusType>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<UserRelateToOneInput>;
  v?: InputMaybe<Scalars['Int']['input']>;
  visit?: InputMaybe<VisitRelateToOneInput>;
};

/**  A keystone list  */
export type DeliveryHistoryRecord = {
  __typename?: 'DeliveryHistoryRecord';
  /**
   * This virtual field will be resolved in one of the following ways (in this order):
   *  1. Execution of 'labelResolver' set on the DeliveryHistoryRecord List config, or
   *  2. As an alias to the field set on 'labelField' in the DeliveryHistoryRecord List config, or
   *  3. As an alias to a 'name' field on the DeliveryHistoryRecord List (if one exists), or
   *  4. As an alias to the 'id' field on the DeliveryHistoryRecord List.
   */
  _label_?: Maybe<Scalars['String']['output']>;
  clientRequestId?: Maybe<Scalars['String']['output']>;
  collectedAt?: Maybe<Scalars['String']['output']>;
  collectionOtp?: Maybe<Scalars['String']['output']>;
  courier?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  deletedAt?: Maybe<Scalars['String']['output']>;
  dv?: Maybe<Scalars['Int']['output']>;
  gate?: Maybe<Scalars['String']['output']>;
  history_action?: Maybe<DeliveryHistoryRecordHistoryActionType>;
  history_date?: Maybe<Scalars['String']['output']>;
  history_id?: Maybe<Scalars['String']['output']>;
  hostLocation?: Maybe<Scalars['String']['output']>;
  id: Scalars['ID']['output'];
  newId?: Maybe<Scalars['JSON']['output']>;
  note?: Maybe<Scalars['String']['output']>;
  photo?: Maybe<Scalars['JSON']['output']>;
  receivedAt?: Maybe<Scalars['String']['output']>;
  sender?: Maybe<Scalars['JSON']['output']>;
  status?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  v?: Maybe<Scalars['Int']['output']>;
  visit?: Maybe<Scalars['String']['output']>;
};

export type DeliveryHistoryRecordCreateInput = {
  clientRequestId?: InputMaybe<Scalars['String']['input']>;
  collectedAt?: InputMaybe<Scalars['String']['input']>;
  collectionOtp?: InputMaybe<Scalars['String']['input']>;
  courier?: InputMaybe<Scalars['String']['input']>;
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdBy?: InputMaybe<Scalars['String']['input']>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  gate?: InputMaybe<Scalars['String']['input']>;
  history_action?: InputMaybe<DeliveryHistoryRecordHistoryActionType>;
  history_date?: InputMaybe<Scalars['String']['input']>;
  history_id?: InputMaybe<Scalars['String']['input']>;
  hostLocation?: InputMaybe<Scalars['String']['input']>;
  newId?: InputMaybe<Scalars['JSON']['input']>;
  note?: InputMaybe<Scalars['String']['input']>;
  photo?: InputMaybe<Scalars['JSON']['input']>;
  receivedAt?: InputMaybe<Scalars['String']['input']>;
  sender?: InputMaybe<Scalars['JSON']['input']>;
  status?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<Scalars['String']['input']>;
  v?: InputMaybe<Scalars['Int']['input']>;
  visit?: InputMaybe<Scalars['String']['input']>;
};

export enum DeliveryHistoryRecordHistoryActionType {
  C = 'c',
  D = 'd',
  U = 'u'
}

export type DeliveryHistoryRecordUpdateInput = {
  clientRequestId?: InputMaybe<Scalars['String']['input']>;
  collectedAt?: InputMaybe<Scalars['String']['input']>;
  collectionOtp?: InputMaybe<Scalars['String']['input']>;
  courier?: InputMaybe<Scalars['String']['input']>;
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdBy?: InputMaybe<Scalars['String']['input']>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  gate?: InputMaybe<Scalars['String']['input']>;
  history_action?: InputMaybe<DeliveryHistoryRecordHistoryActionType>;
  history_date?: InputMaybe<Scalars['String']['input']>;
  history_id?: InputMaybe<Scalars['String']['input']>;
  hostLocation?: InputMaybe<Scalars['String']['input']>;
  newId?: InputMaybe<Scalars['JSON']['input']>;
  note?: InputMaybe<Scalars['String']['input']>;
  photo?: InputMaybe<Scalars['JSON']['input']>;
  receivedAt?: InputMaybe<Scalars['String']['input']>;
  sender?: InputMaybe<Scalars['JSON']['input']>;
  status?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<Scalars['String']['input']>;
  v?: InputMaybe<Scalars['Int']['input']>;
  visit?: InputMaybe<Scalars['String']['input']>;
};

export type DeliveryHistoryRecordWhereInput = {
  AND?: InputMaybe<Array<InputMaybe<DeliveryHistoryRecordWhereInput>>>;
  OR?: InputMaybe<Array<InputMaybe<DeliveryHistoryRecordWhereInput>>>;
  clientRequestId?: InputMaybe<Scalars['String']['input']>;
  clientRequestId_contains?: InputMaybe<Scalars['String']['input']>;
  clientRequestId_contains_i?: InputMaybe<Scalars['String']['input']>;
  clientRequestId_ends_with?: InputMaybe<Scalars['String']['input']>;
  clientRequestId_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  clientRequestId_i?: InputMaybe<Scalars['String']['input']>;
  clientRequestId_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  clientRequestId_not?: InputMaybe<Scalars['String']['input']>;
  clientRequestId_not_contains?: InputMaybe<Scalars['String']['input']>;
  clientRequestId_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  clientRequestId_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  clientRequestId_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  clientRequestId_not_i?: InputMaybe<Scalars['String']['input']>;
  clientRequestId_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  clientRequestId_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  clientRequestId_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  clientRequestId_starts_with?: InputMaybe<Scalars['String']['input']>;
  clientRequestId_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  collectedAt?: InputMaybe<Scalars['String']['input']>;
  collectedAt_gt?: InputMaybe<Scalars['String']['input']>;
  collectedAt_gte?: InputMaybe<Scalars['String']['input']>;
  collectedAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  collectedAt_lt?: InputMaybe<Scalars['String']['input']>;
  collectedAt_lte?: InputMaybe<Scalars['String']['input']>;
  collectedAt_not?: InputMaybe<Scalars['String']['input']>;
  collectedAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  collectionOtp?: InputMaybe<Scalars['String']['input']>;
  collectionOtp_contains?: InputMaybe<Scalars['String']['input']>;
  collectionOtp_contains_i?: InputMaybe<Scalars['String']['input']>;
  collectionOtp_ends_with?: InputMaybe<Scalars['String']['input']>;
  collectionOtp_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  collectionOtp_i?: InputMaybe<Scalars['String']['input']>;
  collectionOtp_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  collectionOtp_not?: InputMaybe<Scalars['String']['input']>;
  collectionOtp_not_contains?: InputMaybe<Scalars['String']['input']>;
  collectionOtp_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  collectionOtp_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  collectionOtp_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  collectionOtp_not_i?: InputMaybe<Scalars['String']['input']>;
  collectionOtp_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  collectionOtp_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  collectionOtp_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  collectionOtp_starts_with?: InputMaybe<Scalars['String']['input']>;
  collectionOtp_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  courier?: InputMaybe<Scalars['String']['input']>;
  courier_contains?: InputMaybe<Scalars['String']['input']>;
  courier_contains_i?: InputMaybe<Scalars['String']['input']>;
  courier_ends_with?: InputMaybe<Scalars['String']['input']>;
  courier_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  courier_i?: InputMaybe<Scalars['String']['input']>;
  courier_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  courier_not?: InputMaybe<Scalars['String']['input']>;
  courier_not_contains?: InputMaybe<Scalars['String']['input']>;
  courier_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  courier_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  courier_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  courier_not_i?: InputMaybe<Scalars['String']['input']>;
  courier_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  courier_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  courier_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  courier_starts_with?: InputMaybe<Scalars['String']['input']>;
  courier_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdAt_gt?: InputMaybe<Scalars['String']['input']>;
  createdAt_gte?: InputMaybe<Scalars['String']['input']>;
  createdAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdAt_lt?: InputMaybe<Scalars['String']['input']>;
  createdAt_lte?: InputMaybe<Scalars['String']['input']>;
  createdAt_not?: InputMaybe<Scalars['String']['input']>;
  createdAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdBy?: InputMaybe<Scalars['String']['input']>;
  createdBy_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdBy_not?: InputMaybe<Scalars['String']['input']>;
  createdBy_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_gt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_gte?: InputMaybe<Scalars['String']['input']>;
  deletedAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  deletedAt_lt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_lte?: InputMaybe<Scalars['String']['input']>;
  deletedAt_not?: InputMaybe<Scalars['String']['input']>;
  deletedAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  dv_gt?: InputMaybe<Scalars['Int']['input']>;
  dv_gte?: InputMaybe<Scalars['Int']['input']>;
  dv_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  dv_lt?: InputMaybe<Scalars['Int']['input']>;
  dv_lte?: InputMaybe<Scalars['Int']['input']>;
  dv_not?: InputMaybe<Scalars['Int']['input']>;
  dv_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  gate?: InputMaybe<Scalars['String']['input']>;
  gate_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  gate_not?: InputMaybe<Scalars['String']['input']>;
  gate_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  history_action?: InputMaybe<DeliveryHistoryRecordHistoryActionType>;
  history_action_in?: InputMaybe<Array<InputMaybe<DeliveryHistoryRecordHistoryActionType>>>;
  history_action_not?: InputMaybe<DeliveryHistoryRecordHistoryActionType>;
  history_action_not_in?: InputMaybe<Array<InputMaybe<DeliveryHistoryRecordHistoryActionType>>>;
  history_date?: InputMaybe<Scalars['String']['input']>;
  history_date_gt?: InputMaybe<Scalars['String']['input']>;
  history_date_gte?: InputMaybe<Scalars['String']['input']>;
  history_date_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  history_date_lt?: InputMaybe<Scalars['String']['input']>;
  history_date_lte?: InputMaybe<Scalars['String']['input']>;
  history_date_not?: InputMaybe<Scalars['String']['input']>;
  history_date_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  history_id?: InputMaybe<Scalars['String']['input']>;
  history_id_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  history_id_not?: InputMaybe<Scalars['String']['input']>;
  history_id_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  hostLocation?: InputMaybe<Scalars['String']['input']>;
  hostLocation_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  hostLocation_not?: InputMaybe<Scalars['String']['input']>;
  hostLocation_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  id?: InputMaybe<Scalars['ID']['input']>;
  id_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  id_not?: InputMaybe<Scalars['ID']['input']>;
  id_not_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  newId?: InputMaybe<Scalars['JSON']['input']>;
  newId_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  newId_not?: InputMaybe<Scalars['JSON']['input']>;
  newId_not_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  note?: InputMaybe<Scalars['String']['input']>;
  note_contains?: InputMaybe<Scalars['String']['input']>;
  note_contains_i?: InputMaybe<Scalars['String']['input']>;
  note_ends_with?: InputMaybe<Scalars['String']['input']>;
  note_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  note_i?: InputMaybe<Scalars['String']['input']>;
  note_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  note_not?: InputMaybe<Scalars['String']['input']>;
  note_not_contains?: InputMaybe<Scalars['String']['input']>;
  note_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  note_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  note_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  note_not_i?: InputMaybe<Scalars['String']['input']>;
  note_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  note_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  note_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  note_starts_with?: InputMaybe<Scalars['String']['input']>;
  note_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  photo?: InputMaybe<Scalars['JSON']['input']>;
  photo_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  photo_not?: InputMaybe<Scalars['JSON']['input']>;
  photo_not_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  receivedAt?: InputMaybe<Scalars['String']['input']>;
  receivedAt_gt?: InputMaybe<Scalars['String']['input']>;
  receivedAt_gte?: InputMaybe<Scalars['String']['input']>;
  receivedAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  receivedAt_lt?: InputMaybe<Scalars['String']['input']>;
  receivedAt_lte?: InputMaybe<Scalars['String']['input']>;
  receivedAt_not?: InputMaybe<Scalars['String']['input']>;
  receivedAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  sender?: InputMaybe<Scalars['JSON']['input']>;
  sender_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  sender_not?: InputMaybe<Scalars['JSON']['input']>;
  sender_not_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  status?: InputMaybe<Scalars['String']['input']>;
  status_contains?: InputMaybe<Scalars['String']['input']>;
  status_contains_i?: InputMaybe<Scalars['String']['input']>;
  status_ends_with?: InputMaybe<Scalars['String']['input']>;
  status_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  status_i?: InputMaybe<Scalars['String']['input']>;
  status_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  status_not?: InputMaybe<Scalars['String']['input']>;
  status_not_contains?: InputMaybe<Scalars['String']['input']>;
  status_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  status_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  status_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  status_not_i?: InputMaybe<Scalars['String']['input']>;
  status_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  status_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  status_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  status_starts_with?: InputMaybe<Scalars['String']['input']>;
  status_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_gt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_gte?: InputMaybe<Scalars['String']['input']>;
  updatedAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedAt_lt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_lte?: InputMaybe<Scalars['String']['input']>;
  updatedAt_not?: InputMaybe<Scalars['String']['input']>;
  updatedAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedBy?: InputMaybe<Scalars['String']['input']>;
  updatedBy_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedBy_not?: InputMaybe<Scalars['String']['input']>;
  updatedBy_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  v?: InputMaybe<Scalars['Int']['input']>;
  v_gt?: InputMaybe<Scalars['Int']['input']>;
  v_gte?: InputMaybe<Scalars['Int']['input']>;
  v_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  v_lt?: InputMaybe<Scalars['Int']['input']>;
  v_lte?: InputMaybe<Scalars['Int']['input']>;
  v_not?: InputMaybe<Scalars['Int']['input']>;
  v_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  visit?: InputMaybe<Scalars['String']['input']>;
  visit_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  visit_not?: InputMaybe<Scalars['String']['input']>;
  visit_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
};

export type DeliveryHistoryRecordWhereUniqueInput = {
  id: Scalars['ID']['input'];
};

export type DeliveryHistoryRecordsCreateInput = {
  data?: InputMaybe<DeliveryHistoryRecordCreateInput>;
};

export type DeliveryHistoryRecordsUpdateInput = {
  data?: InputMaybe<DeliveryHistoryRecordUpdateInput>;
  id: Scalars['ID']['input'];
};

export enum DeliveryStatusType {
  AtGate = 'at_gate',
  Collected = 'collected',
  Returned = 'returned'
}

export type DeliveryUpdateInput = {
  clientRequestId?: InputMaybe<Scalars['String']['input']>;
  collectedAt?: InputMaybe<Scalars['String']['input']>;
  collectionOtp?: InputMaybe<Scalars['String']['input']>;
  courier?: InputMaybe<Scalars['String']['input']>;
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdBy?: InputMaybe<UserRelateToOneInput>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  gate?: InputMaybe<GateRelateToOneInput>;
  hostLocation?: InputMaybe<HostLocationRelateToOneInput>;
  newId?: InputMaybe<Scalars['String']['input']>;
  note?: InputMaybe<Scalars['String']['input']>;
  photo?: InputMaybe<Scalars['FileMeta']['input']>;
  receivedAt?: InputMaybe<Scalars['String']['input']>;
  sender?: InputMaybe<SenderFieldInput>;
  status?: InputMaybe<DeliveryStatusType>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<UserRelateToOneInput>;
  v?: InputMaybe<Scalars['Int']['input']>;
  visit?: InputMaybe<VisitRelateToOneInput>;
};

export type DeliveryWhereInput = {
  AND?: InputMaybe<Array<InputMaybe<DeliveryWhereInput>>>;
  OR?: InputMaybe<Array<InputMaybe<DeliveryWhereInput>>>;
  clientRequestId?: InputMaybe<Scalars['String']['input']>;
  clientRequestId_contains?: InputMaybe<Scalars['String']['input']>;
  clientRequestId_contains_i?: InputMaybe<Scalars['String']['input']>;
  clientRequestId_ends_with?: InputMaybe<Scalars['String']['input']>;
  clientRequestId_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  clientRequestId_i?: InputMaybe<Scalars['String']['input']>;
  clientRequestId_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  clientRequestId_not?: InputMaybe<Scalars['String']['input']>;
  clientRequestId_not_contains?: InputMaybe<Scalars['String']['input']>;
  clientRequestId_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  clientRequestId_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  clientRequestId_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  clientRequestId_not_i?: InputMaybe<Scalars['String']['input']>;
  clientRequestId_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  clientRequestId_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  clientRequestId_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  clientRequestId_starts_with?: InputMaybe<Scalars['String']['input']>;
  clientRequestId_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  collectedAt?: InputMaybe<Scalars['String']['input']>;
  collectedAt_gt?: InputMaybe<Scalars['String']['input']>;
  collectedAt_gte?: InputMaybe<Scalars['String']['input']>;
  collectedAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  collectedAt_lt?: InputMaybe<Scalars['String']['input']>;
  collectedAt_lte?: InputMaybe<Scalars['String']['input']>;
  collectedAt_not?: InputMaybe<Scalars['String']['input']>;
  collectedAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  collectionOtp?: InputMaybe<Scalars['String']['input']>;
  collectionOtp_contains?: InputMaybe<Scalars['String']['input']>;
  collectionOtp_contains_i?: InputMaybe<Scalars['String']['input']>;
  collectionOtp_ends_with?: InputMaybe<Scalars['String']['input']>;
  collectionOtp_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  collectionOtp_i?: InputMaybe<Scalars['String']['input']>;
  collectionOtp_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  collectionOtp_not?: InputMaybe<Scalars['String']['input']>;
  collectionOtp_not_contains?: InputMaybe<Scalars['String']['input']>;
  collectionOtp_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  collectionOtp_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  collectionOtp_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  collectionOtp_not_i?: InputMaybe<Scalars['String']['input']>;
  collectionOtp_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  collectionOtp_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  collectionOtp_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  collectionOtp_starts_with?: InputMaybe<Scalars['String']['input']>;
  collectionOtp_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  courier?: InputMaybe<Scalars['String']['input']>;
  courier_contains?: InputMaybe<Scalars['String']['input']>;
  courier_contains_i?: InputMaybe<Scalars['String']['input']>;
  courier_ends_with?: InputMaybe<Scalars['String']['input']>;
  courier_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  courier_i?: InputMaybe<Scalars['String']['input']>;
  courier_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  courier_not?: InputMaybe<Scalars['String']['input']>;
  courier_not_contains?: InputMaybe<Scalars['String']['input']>;
  courier_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  courier_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  courier_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  courier_not_i?: InputMaybe<Scalars['String']['input']>;
  courier_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  courier_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  courier_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  courier_starts_with?: InputMaybe<Scalars['String']['input']>;
  courier_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdAt_gt?: InputMaybe<Scalars['String']['input']>;
  createdAt_gte?: InputMaybe<Scalars['String']['input']>;
  createdAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdAt_lt?: InputMaybe<Scalars['String']['input']>;
  createdAt_lte?: InputMaybe<Scalars['String']['input']>;
  createdAt_not?: InputMaybe<Scalars['String']['input']>;
  createdAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdBy?: InputMaybe<UserWhereInput>;
  createdBy_is_null?: InputMaybe<Scalars['Boolean']['input']>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_gt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_gte?: InputMaybe<Scalars['String']['input']>;
  deletedAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  deletedAt_lt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_lte?: InputMaybe<Scalars['String']['input']>;
  deletedAt_not?: InputMaybe<Scalars['String']['input']>;
  deletedAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  dv_gt?: InputMaybe<Scalars['Int']['input']>;
  dv_gte?: InputMaybe<Scalars['Int']['input']>;
  dv_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  dv_lt?: InputMaybe<Scalars['Int']['input']>;
  dv_lte?: InputMaybe<Scalars['Int']['input']>;
  dv_not?: InputMaybe<Scalars['Int']['input']>;
  dv_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  gate?: InputMaybe<GateWhereInput>;
  gate_is_null?: InputMaybe<Scalars['Boolean']['input']>;
  hostLocation?: InputMaybe<HostLocationWhereInput>;
  hostLocation_is_null?: InputMaybe<Scalars['Boolean']['input']>;
  id?: InputMaybe<Scalars['ID']['input']>;
  id_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  id_not?: InputMaybe<Scalars['ID']['input']>;
  id_not_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  newId?: InputMaybe<Scalars['String']['input']>;
  newId_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  newId_not?: InputMaybe<Scalars['String']['input']>;
  newId_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  note?: InputMaybe<Scalars['String']['input']>;
  note_contains?: InputMaybe<Scalars['String']['input']>;
  note_contains_i?: InputMaybe<Scalars['String']['input']>;
  note_ends_with?: InputMaybe<Scalars['String']['input']>;
  note_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  note_i?: InputMaybe<Scalars['String']['input']>;
  note_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  note_not?: InputMaybe<Scalars['String']['input']>;
  note_not_contains?: InputMaybe<Scalars['String']['input']>;
  note_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  note_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  note_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  note_not_i?: InputMaybe<Scalars['String']['input']>;
  note_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  note_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  note_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  note_starts_with?: InputMaybe<Scalars['String']['input']>;
  note_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  photo?: InputMaybe<Scalars['String']['input']>;
  photo_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  photo_not?: InputMaybe<Scalars['String']['input']>;
  photo_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  receivedAt?: InputMaybe<Scalars['String']['input']>;
  receivedAt_gt?: InputMaybe<Scalars['String']['input']>;
  receivedAt_gte?: InputMaybe<Scalars['String']['input']>;
  receivedAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  receivedAt_lt?: InputMaybe<Scalars['String']['input']>;
  receivedAt_lte?: InputMaybe<Scalars['String']['input']>;
  receivedAt_not?: InputMaybe<Scalars['String']['input']>;
  receivedAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  sender?: InputMaybe<SenderFieldInput>;
  sender_in?: InputMaybe<Array<InputMaybe<SenderFieldInput>>>;
  sender_not?: InputMaybe<SenderFieldInput>;
  sender_not_in?: InputMaybe<Array<InputMaybe<SenderFieldInput>>>;
  status?: InputMaybe<DeliveryStatusType>;
  status_in?: InputMaybe<Array<InputMaybe<DeliveryStatusType>>>;
  status_not?: InputMaybe<DeliveryStatusType>;
  status_not_in?: InputMaybe<Array<InputMaybe<DeliveryStatusType>>>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_gt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_gte?: InputMaybe<Scalars['String']['input']>;
  updatedAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedAt_lt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_lte?: InputMaybe<Scalars['String']['input']>;
  updatedAt_not?: InputMaybe<Scalars['String']['input']>;
  updatedAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedBy?: InputMaybe<UserWhereInput>;
  updatedBy_is_null?: InputMaybe<Scalars['Boolean']['input']>;
  v?: InputMaybe<Scalars['Int']['input']>;
  v_gt?: InputMaybe<Scalars['Int']['input']>;
  v_gte?: InputMaybe<Scalars['Int']['input']>;
  v_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  v_lt?: InputMaybe<Scalars['Int']['input']>;
  v_lte?: InputMaybe<Scalars['Int']['input']>;
  v_not?: InputMaybe<Scalars['Int']['input']>;
  v_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  visit?: InputMaybe<VisitWhereInput>;
  visit_is_null?: InputMaybe<Scalars['Boolean']['input']>;
};

export type DeliveryWhereUniqueInput = {
  id: Scalars['ID']['input'];
};

/**  One audit row per entry through a gate. Open rows (no outAt) are the "inside now" list  */
export type EntryLog = {
  __typename?: 'EntryLog';
  /**
   * This virtual field will be resolved in one of the following ways (in this order):
   *  1. Execution of 'labelResolver' set on the EntryLog List config, or
   *  2. As an alias to the field set on 'labelField' in the EntryLog List config, or
   *  3. As an alias to a 'name' field on the EntryLog List (if one exists), or
   *  4. As an alias to the 'id' field on the EntryLog List.
   */
  _label_?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  /**  Identifies a user, which has created this record. It is a technical connection, that can represent real users, as well as automated systems (bots, scripts). This field should not participate in business logic.  */
  createdBy?: Maybe<User>;
  deletedAt?: Maybe<Scalars['String']['output']>;
  /**  Data structure Version  */
  dv?: Maybe<Scalars['Int']['output']>;
  /**  Idempotency key of the markExit call that closed this row  */
  exitClientRequestId?: Maybe<Scalars['String']['output']>;
  /**  Gate of exit  */
  exitGate?: Maybe<Gate>;
  /**  Gate of entry  */
  gate?: Maybe<Gate>;
  /**  Flat or department visited  */
  hostLocation?: Maybe<HostLocation>;
  id: Scalars['ID']['output'];
  /**  Entry time  */
  inAt?: Maybe<Scalars['String']['output']>;
  /**  visit, pass, regular_visitor or delivery  */
  kind?: Maybe<EntryLogKindType>;
  newId?: Maybe<Scalars['String']['output']>;
  /**  Exit time  */
  outAt?: Maybe<Scalars['String']['output']>;
  /**  Who came in  */
  personName?: Maybe<Scalars['String']['output']>;
  /**  Client-side device identification used for the anti-fraud detection. Example `{ "dv":1, "fingerprint":"VaxSw2aXZa"}`. Where the `fingerprint` should be the same for the same devices and it's not linked to the user ID. It's the device ID like browser / mobile application / remote system  */
  sender?: Maybe<SenderField>;
  /**  Site of the entry  */
  site?: Maybe<Site>;
  /**  Id of the Visit, Pass, Attendance or Delivery behind this row  */
  sourceId?: Maybe<Scalars['ID']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  /**  Identifies a user, which has updated this record. It is a technical connection, that can represent real users, as well as automated systems (bots, scripts). This field should not participate in business logic.  */
  updatedBy?: Maybe<User>;
  v?: Maybe<Scalars['Int']['output']>;
};

export type EntryLogCreateInput = {
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdBy?: InputMaybe<UserRelateToOneInput>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  exitClientRequestId?: InputMaybe<Scalars['String']['input']>;
  exitGate?: InputMaybe<GateRelateToOneInput>;
  gate?: InputMaybe<GateRelateToOneInput>;
  hostLocation?: InputMaybe<HostLocationRelateToOneInput>;
  inAt?: InputMaybe<Scalars['String']['input']>;
  kind?: InputMaybe<EntryLogKindType>;
  newId?: InputMaybe<Scalars['String']['input']>;
  outAt?: InputMaybe<Scalars['String']['input']>;
  personName?: InputMaybe<Scalars['String']['input']>;
  sender?: InputMaybe<SenderFieldInput>;
  site?: InputMaybe<SiteRelateToOneInput>;
  sourceId?: InputMaybe<Scalars['ID']['input']>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<UserRelateToOneInput>;
  v?: InputMaybe<Scalars['Int']['input']>;
};

/**  A keystone list  */
export type EntryLogHistoryRecord = {
  __typename?: 'EntryLogHistoryRecord';
  /**
   * This virtual field will be resolved in one of the following ways (in this order):
   *  1. Execution of 'labelResolver' set on the EntryLogHistoryRecord List config, or
   *  2. As an alias to the field set on 'labelField' in the EntryLogHistoryRecord List config, or
   *  3. As an alias to a 'name' field on the EntryLogHistoryRecord List (if one exists), or
   *  4. As an alias to the 'id' field on the EntryLogHistoryRecord List.
   */
  _label_?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  deletedAt?: Maybe<Scalars['String']['output']>;
  dv?: Maybe<Scalars['Int']['output']>;
  exitClientRequestId?: Maybe<Scalars['String']['output']>;
  exitGate?: Maybe<Scalars['String']['output']>;
  gate?: Maybe<Scalars['String']['output']>;
  history_action?: Maybe<EntryLogHistoryRecordHistoryActionType>;
  history_date?: Maybe<Scalars['String']['output']>;
  history_id?: Maybe<Scalars['String']['output']>;
  hostLocation?: Maybe<Scalars['String']['output']>;
  id: Scalars['ID']['output'];
  inAt?: Maybe<Scalars['String']['output']>;
  kind?: Maybe<Scalars['String']['output']>;
  newId?: Maybe<Scalars['JSON']['output']>;
  outAt?: Maybe<Scalars['String']['output']>;
  personName?: Maybe<Scalars['String']['output']>;
  sender?: Maybe<Scalars['JSON']['output']>;
  site?: Maybe<Scalars['String']['output']>;
  sourceId?: Maybe<Scalars['ID']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  v?: Maybe<Scalars['Int']['output']>;
};

export type EntryLogHistoryRecordCreateInput = {
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdBy?: InputMaybe<Scalars['String']['input']>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  exitClientRequestId?: InputMaybe<Scalars['String']['input']>;
  exitGate?: InputMaybe<Scalars['String']['input']>;
  gate?: InputMaybe<Scalars['String']['input']>;
  history_action?: InputMaybe<EntryLogHistoryRecordHistoryActionType>;
  history_date?: InputMaybe<Scalars['String']['input']>;
  history_id?: InputMaybe<Scalars['String']['input']>;
  hostLocation?: InputMaybe<Scalars['String']['input']>;
  inAt?: InputMaybe<Scalars['String']['input']>;
  kind?: InputMaybe<Scalars['String']['input']>;
  newId?: InputMaybe<Scalars['JSON']['input']>;
  outAt?: InputMaybe<Scalars['String']['input']>;
  personName?: InputMaybe<Scalars['String']['input']>;
  sender?: InputMaybe<Scalars['JSON']['input']>;
  site?: InputMaybe<Scalars['String']['input']>;
  sourceId?: InputMaybe<Scalars['ID']['input']>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<Scalars['String']['input']>;
  v?: InputMaybe<Scalars['Int']['input']>;
};

export enum EntryLogHistoryRecordHistoryActionType {
  C = 'c',
  D = 'd',
  U = 'u'
}

export type EntryLogHistoryRecordUpdateInput = {
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdBy?: InputMaybe<Scalars['String']['input']>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  exitClientRequestId?: InputMaybe<Scalars['String']['input']>;
  exitGate?: InputMaybe<Scalars['String']['input']>;
  gate?: InputMaybe<Scalars['String']['input']>;
  history_action?: InputMaybe<EntryLogHistoryRecordHistoryActionType>;
  history_date?: InputMaybe<Scalars['String']['input']>;
  history_id?: InputMaybe<Scalars['String']['input']>;
  hostLocation?: InputMaybe<Scalars['String']['input']>;
  inAt?: InputMaybe<Scalars['String']['input']>;
  kind?: InputMaybe<Scalars['String']['input']>;
  newId?: InputMaybe<Scalars['JSON']['input']>;
  outAt?: InputMaybe<Scalars['String']['input']>;
  personName?: InputMaybe<Scalars['String']['input']>;
  sender?: InputMaybe<Scalars['JSON']['input']>;
  site?: InputMaybe<Scalars['String']['input']>;
  sourceId?: InputMaybe<Scalars['ID']['input']>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<Scalars['String']['input']>;
  v?: InputMaybe<Scalars['Int']['input']>;
};

export type EntryLogHistoryRecordWhereInput = {
  AND?: InputMaybe<Array<InputMaybe<EntryLogHistoryRecordWhereInput>>>;
  OR?: InputMaybe<Array<InputMaybe<EntryLogHistoryRecordWhereInput>>>;
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdAt_gt?: InputMaybe<Scalars['String']['input']>;
  createdAt_gte?: InputMaybe<Scalars['String']['input']>;
  createdAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdAt_lt?: InputMaybe<Scalars['String']['input']>;
  createdAt_lte?: InputMaybe<Scalars['String']['input']>;
  createdAt_not?: InputMaybe<Scalars['String']['input']>;
  createdAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdBy?: InputMaybe<Scalars['String']['input']>;
  createdBy_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdBy_not?: InputMaybe<Scalars['String']['input']>;
  createdBy_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_gt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_gte?: InputMaybe<Scalars['String']['input']>;
  deletedAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  deletedAt_lt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_lte?: InputMaybe<Scalars['String']['input']>;
  deletedAt_not?: InputMaybe<Scalars['String']['input']>;
  deletedAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  dv_gt?: InputMaybe<Scalars['Int']['input']>;
  dv_gte?: InputMaybe<Scalars['Int']['input']>;
  dv_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  dv_lt?: InputMaybe<Scalars['Int']['input']>;
  dv_lte?: InputMaybe<Scalars['Int']['input']>;
  dv_not?: InputMaybe<Scalars['Int']['input']>;
  dv_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  exitClientRequestId?: InputMaybe<Scalars['String']['input']>;
  exitClientRequestId_contains?: InputMaybe<Scalars['String']['input']>;
  exitClientRequestId_contains_i?: InputMaybe<Scalars['String']['input']>;
  exitClientRequestId_ends_with?: InputMaybe<Scalars['String']['input']>;
  exitClientRequestId_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  exitClientRequestId_i?: InputMaybe<Scalars['String']['input']>;
  exitClientRequestId_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  exitClientRequestId_not?: InputMaybe<Scalars['String']['input']>;
  exitClientRequestId_not_contains?: InputMaybe<Scalars['String']['input']>;
  exitClientRequestId_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  exitClientRequestId_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  exitClientRequestId_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  exitClientRequestId_not_i?: InputMaybe<Scalars['String']['input']>;
  exitClientRequestId_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  exitClientRequestId_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  exitClientRequestId_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  exitClientRequestId_starts_with?: InputMaybe<Scalars['String']['input']>;
  exitClientRequestId_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  exitGate?: InputMaybe<Scalars['String']['input']>;
  exitGate_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  exitGate_not?: InputMaybe<Scalars['String']['input']>;
  exitGate_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  gate?: InputMaybe<Scalars['String']['input']>;
  gate_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  gate_not?: InputMaybe<Scalars['String']['input']>;
  gate_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  history_action?: InputMaybe<EntryLogHistoryRecordHistoryActionType>;
  history_action_in?: InputMaybe<Array<InputMaybe<EntryLogHistoryRecordHistoryActionType>>>;
  history_action_not?: InputMaybe<EntryLogHistoryRecordHistoryActionType>;
  history_action_not_in?: InputMaybe<Array<InputMaybe<EntryLogHistoryRecordHistoryActionType>>>;
  history_date?: InputMaybe<Scalars['String']['input']>;
  history_date_gt?: InputMaybe<Scalars['String']['input']>;
  history_date_gte?: InputMaybe<Scalars['String']['input']>;
  history_date_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  history_date_lt?: InputMaybe<Scalars['String']['input']>;
  history_date_lte?: InputMaybe<Scalars['String']['input']>;
  history_date_not?: InputMaybe<Scalars['String']['input']>;
  history_date_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  history_id?: InputMaybe<Scalars['String']['input']>;
  history_id_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  history_id_not?: InputMaybe<Scalars['String']['input']>;
  history_id_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  hostLocation?: InputMaybe<Scalars['String']['input']>;
  hostLocation_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  hostLocation_not?: InputMaybe<Scalars['String']['input']>;
  hostLocation_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  id?: InputMaybe<Scalars['ID']['input']>;
  id_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  id_not?: InputMaybe<Scalars['ID']['input']>;
  id_not_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  inAt?: InputMaybe<Scalars['String']['input']>;
  inAt_gt?: InputMaybe<Scalars['String']['input']>;
  inAt_gte?: InputMaybe<Scalars['String']['input']>;
  inAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  inAt_lt?: InputMaybe<Scalars['String']['input']>;
  inAt_lte?: InputMaybe<Scalars['String']['input']>;
  inAt_not?: InputMaybe<Scalars['String']['input']>;
  inAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  kind?: InputMaybe<Scalars['String']['input']>;
  kind_contains?: InputMaybe<Scalars['String']['input']>;
  kind_contains_i?: InputMaybe<Scalars['String']['input']>;
  kind_ends_with?: InputMaybe<Scalars['String']['input']>;
  kind_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  kind_i?: InputMaybe<Scalars['String']['input']>;
  kind_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  kind_not?: InputMaybe<Scalars['String']['input']>;
  kind_not_contains?: InputMaybe<Scalars['String']['input']>;
  kind_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  kind_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  kind_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  kind_not_i?: InputMaybe<Scalars['String']['input']>;
  kind_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  kind_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  kind_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  kind_starts_with?: InputMaybe<Scalars['String']['input']>;
  kind_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  newId?: InputMaybe<Scalars['JSON']['input']>;
  newId_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  newId_not?: InputMaybe<Scalars['JSON']['input']>;
  newId_not_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  outAt?: InputMaybe<Scalars['String']['input']>;
  outAt_gt?: InputMaybe<Scalars['String']['input']>;
  outAt_gte?: InputMaybe<Scalars['String']['input']>;
  outAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  outAt_lt?: InputMaybe<Scalars['String']['input']>;
  outAt_lte?: InputMaybe<Scalars['String']['input']>;
  outAt_not?: InputMaybe<Scalars['String']['input']>;
  outAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  personName?: InputMaybe<Scalars['String']['input']>;
  personName_contains?: InputMaybe<Scalars['String']['input']>;
  personName_contains_i?: InputMaybe<Scalars['String']['input']>;
  personName_ends_with?: InputMaybe<Scalars['String']['input']>;
  personName_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  personName_i?: InputMaybe<Scalars['String']['input']>;
  personName_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  personName_not?: InputMaybe<Scalars['String']['input']>;
  personName_not_contains?: InputMaybe<Scalars['String']['input']>;
  personName_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  personName_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  personName_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  personName_not_i?: InputMaybe<Scalars['String']['input']>;
  personName_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  personName_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  personName_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  personName_starts_with?: InputMaybe<Scalars['String']['input']>;
  personName_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  sender?: InputMaybe<Scalars['JSON']['input']>;
  sender_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  sender_not?: InputMaybe<Scalars['JSON']['input']>;
  sender_not_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  site?: InputMaybe<Scalars['String']['input']>;
  site_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  site_not?: InputMaybe<Scalars['String']['input']>;
  site_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  sourceId?: InputMaybe<Scalars['ID']['input']>;
  sourceId_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  sourceId_not?: InputMaybe<Scalars['ID']['input']>;
  sourceId_not_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_gt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_gte?: InputMaybe<Scalars['String']['input']>;
  updatedAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedAt_lt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_lte?: InputMaybe<Scalars['String']['input']>;
  updatedAt_not?: InputMaybe<Scalars['String']['input']>;
  updatedAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedBy?: InputMaybe<Scalars['String']['input']>;
  updatedBy_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedBy_not?: InputMaybe<Scalars['String']['input']>;
  updatedBy_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  v?: InputMaybe<Scalars['Int']['input']>;
  v_gt?: InputMaybe<Scalars['Int']['input']>;
  v_gte?: InputMaybe<Scalars['Int']['input']>;
  v_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  v_lt?: InputMaybe<Scalars['Int']['input']>;
  v_lte?: InputMaybe<Scalars['Int']['input']>;
  v_not?: InputMaybe<Scalars['Int']['input']>;
  v_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
};

export type EntryLogHistoryRecordWhereUniqueInput = {
  id: Scalars['ID']['input'];
};

export type EntryLogHistoryRecordsCreateInput = {
  data?: InputMaybe<EntryLogHistoryRecordCreateInput>;
};

export type EntryLogHistoryRecordsUpdateInput = {
  data?: InputMaybe<EntryLogHistoryRecordUpdateInput>;
  id: Scalars['ID']['input'];
};

export enum EntryLogKindType {
  Delivery = 'delivery',
  Pass = 'pass',
  RegularVisitor = 'regular_visitor',
  Visit = 'visit'
}

export type EntryLogUpdateInput = {
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdBy?: InputMaybe<UserRelateToOneInput>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  exitClientRequestId?: InputMaybe<Scalars['String']['input']>;
  exitGate?: InputMaybe<GateRelateToOneInput>;
  gate?: InputMaybe<GateRelateToOneInput>;
  hostLocation?: InputMaybe<HostLocationRelateToOneInput>;
  inAt?: InputMaybe<Scalars['String']['input']>;
  kind?: InputMaybe<EntryLogKindType>;
  newId?: InputMaybe<Scalars['String']['input']>;
  outAt?: InputMaybe<Scalars['String']['input']>;
  personName?: InputMaybe<Scalars['String']['input']>;
  sender?: InputMaybe<SenderFieldInput>;
  site?: InputMaybe<SiteRelateToOneInput>;
  sourceId?: InputMaybe<Scalars['ID']['input']>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<UserRelateToOneInput>;
  v?: InputMaybe<Scalars['Int']['input']>;
};

export type EntryLogWhereInput = {
  AND?: InputMaybe<Array<InputMaybe<EntryLogWhereInput>>>;
  OR?: InputMaybe<Array<InputMaybe<EntryLogWhereInput>>>;
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdAt_gt?: InputMaybe<Scalars['String']['input']>;
  createdAt_gte?: InputMaybe<Scalars['String']['input']>;
  createdAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdAt_lt?: InputMaybe<Scalars['String']['input']>;
  createdAt_lte?: InputMaybe<Scalars['String']['input']>;
  createdAt_not?: InputMaybe<Scalars['String']['input']>;
  createdAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdBy?: InputMaybe<UserWhereInput>;
  createdBy_is_null?: InputMaybe<Scalars['Boolean']['input']>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_gt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_gte?: InputMaybe<Scalars['String']['input']>;
  deletedAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  deletedAt_lt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_lte?: InputMaybe<Scalars['String']['input']>;
  deletedAt_not?: InputMaybe<Scalars['String']['input']>;
  deletedAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  dv_gt?: InputMaybe<Scalars['Int']['input']>;
  dv_gte?: InputMaybe<Scalars['Int']['input']>;
  dv_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  dv_lt?: InputMaybe<Scalars['Int']['input']>;
  dv_lte?: InputMaybe<Scalars['Int']['input']>;
  dv_not?: InputMaybe<Scalars['Int']['input']>;
  dv_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  exitClientRequestId?: InputMaybe<Scalars['String']['input']>;
  exitClientRequestId_contains?: InputMaybe<Scalars['String']['input']>;
  exitClientRequestId_contains_i?: InputMaybe<Scalars['String']['input']>;
  exitClientRequestId_ends_with?: InputMaybe<Scalars['String']['input']>;
  exitClientRequestId_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  exitClientRequestId_i?: InputMaybe<Scalars['String']['input']>;
  exitClientRequestId_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  exitClientRequestId_not?: InputMaybe<Scalars['String']['input']>;
  exitClientRequestId_not_contains?: InputMaybe<Scalars['String']['input']>;
  exitClientRequestId_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  exitClientRequestId_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  exitClientRequestId_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  exitClientRequestId_not_i?: InputMaybe<Scalars['String']['input']>;
  exitClientRequestId_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  exitClientRequestId_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  exitClientRequestId_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  exitClientRequestId_starts_with?: InputMaybe<Scalars['String']['input']>;
  exitClientRequestId_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  exitGate?: InputMaybe<GateWhereInput>;
  exitGate_is_null?: InputMaybe<Scalars['Boolean']['input']>;
  gate?: InputMaybe<GateWhereInput>;
  gate_is_null?: InputMaybe<Scalars['Boolean']['input']>;
  hostLocation?: InputMaybe<HostLocationWhereInput>;
  hostLocation_is_null?: InputMaybe<Scalars['Boolean']['input']>;
  id?: InputMaybe<Scalars['ID']['input']>;
  id_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  id_not?: InputMaybe<Scalars['ID']['input']>;
  id_not_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  inAt?: InputMaybe<Scalars['String']['input']>;
  inAt_gt?: InputMaybe<Scalars['String']['input']>;
  inAt_gte?: InputMaybe<Scalars['String']['input']>;
  inAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  inAt_lt?: InputMaybe<Scalars['String']['input']>;
  inAt_lte?: InputMaybe<Scalars['String']['input']>;
  inAt_not?: InputMaybe<Scalars['String']['input']>;
  inAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  kind?: InputMaybe<EntryLogKindType>;
  kind_in?: InputMaybe<Array<InputMaybe<EntryLogKindType>>>;
  kind_not?: InputMaybe<EntryLogKindType>;
  kind_not_in?: InputMaybe<Array<InputMaybe<EntryLogKindType>>>;
  newId?: InputMaybe<Scalars['String']['input']>;
  newId_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  newId_not?: InputMaybe<Scalars['String']['input']>;
  newId_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  outAt?: InputMaybe<Scalars['String']['input']>;
  outAt_gt?: InputMaybe<Scalars['String']['input']>;
  outAt_gte?: InputMaybe<Scalars['String']['input']>;
  outAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  outAt_lt?: InputMaybe<Scalars['String']['input']>;
  outAt_lte?: InputMaybe<Scalars['String']['input']>;
  outAt_not?: InputMaybe<Scalars['String']['input']>;
  outAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  personName?: InputMaybe<Scalars['String']['input']>;
  personName_contains?: InputMaybe<Scalars['String']['input']>;
  personName_contains_i?: InputMaybe<Scalars['String']['input']>;
  personName_ends_with?: InputMaybe<Scalars['String']['input']>;
  personName_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  personName_i?: InputMaybe<Scalars['String']['input']>;
  personName_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  personName_not?: InputMaybe<Scalars['String']['input']>;
  personName_not_contains?: InputMaybe<Scalars['String']['input']>;
  personName_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  personName_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  personName_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  personName_not_i?: InputMaybe<Scalars['String']['input']>;
  personName_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  personName_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  personName_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  personName_starts_with?: InputMaybe<Scalars['String']['input']>;
  personName_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  sender?: InputMaybe<SenderFieldInput>;
  sender_in?: InputMaybe<Array<InputMaybe<SenderFieldInput>>>;
  sender_not?: InputMaybe<SenderFieldInput>;
  sender_not_in?: InputMaybe<Array<InputMaybe<SenderFieldInput>>>;
  site?: InputMaybe<SiteWhereInput>;
  site_is_null?: InputMaybe<Scalars['Boolean']['input']>;
  sourceId?: InputMaybe<Scalars['ID']['input']>;
  sourceId_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  sourceId_not?: InputMaybe<Scalars['ID']['input']>;
  sourceId_not_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_gt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_gte?: InputMaybe<Scalars['String']['input']>;
  updatedAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedAt_lt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_lte?: InputMaybe<Scalars['String']['input']>;
  updatedAt_not?: InputMaybe<Scalars['String']['input']>;
  updatedAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedBy?: InputMaybe<UserWhereInput>;
  updatedBy_is_null?: InputMaybe<Scalars['Boolean']['input']>;
  v?: InputMaybe<Scalars['Int']['input']>;
  v_gt?: InputMaybe<Scalars['Int']['input']>;
  v_gte?: InputMaybe<Scalars['Int']['input']>;
  v_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  v_lt?: InputMaybe<Scalars['Int']['input']>;
  v_lte?: InputMaybe<Scalars['Int']['input']>;
  v_not?: InputMaybe<Scalars['Int']['input']>;
  v_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
};

export type EntryLogWhereUniqueInput = {
  id: Scalars['ID']['input'];
};

export type EntryLogsCreateInput = {
  data?: InputMaybe<EntryLogCreateInput>;
};

export type EntryLogsUpdateInput = {
  data?: InputMaybe<EntryLogUpdateInput>;
  id: Scalars['ID']['input'];
};

export type File = {
  __typename?: 'File';
  encoding?: Maybe<Scalars['String']['output']>;
  filename?: Maybe<Scalars['String']['output']>;
  id?: Maybe<Scalars['ID']['output']>;
  meta?: Maybe<Scalars['JSON']['output']>;
  mimetype?: Maybe<Scalars['String']['output']>;
  originalFilename?: Maybe<Scalars['String']['output']>;
  path?: Maybe<Scalars['String']['output']>;
  publicUrl?: Maybe<Scalars['String']['output']>;
  size?: Maybe<Scalars['String']['output']>;
};

/**  One physical gate of a site. A site can have several gates from day one  */
export type Gate = {
  __typename?: 'Gate';
  /**
   * This virtual field will be resolved in one of the following ways (in this order):
   *  1. Execution of 'labelResolver' set on the Gate List config, or
   *  2. As an alias to the field set on 'labelField' in the Gate List config, or
   *  3. As an alias to a 'name' field on the Gate List (if one exists), or
   *  4. As an alias to the 'id' field on the Gate List.
   */
  _label_?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  /**  Identifies a user, which has created this record. It is a technical connection, that can represent real users, as well as automated systems (bots, scripts). This field should not participate in business logic.  */
  createdBy?: Maybe<User>;
  deletedAt?: Maybe<Scalars['String']['output']>;
  /**  Data structure Version  */
  dv?: Maybe<Scalars['Int']['output']>;
  id: Scalars['ID']['output'];
  /**  Inactive gates are hidden from guard login and reports  */
  isActive?: Maybe<Scalars['Boolean']['output']>;
  /**  Display name, e.g. "Main gate"  */
  name?: Maybe<Scalars['String']['output']>;
  newId?: Maybe<Scalars['String']['output']>;
  /**  Client-side device identification used for the anti-fraud detection. Example `{ "dv":1, "fingerprint":"VaxSw2aXZa"}`. Where the `fingerprint` should be the same for the same devices and it's not linked to the user ID. It's the device ID like browser / mobile application / remote system  */
  sender?: Maybe<SenderField>;
  /**  Site this gate belongs to  */
  site?: Maybe<Site>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  /**  Identifies a user, which has updated this record. It is a technical connection, that can represent real users, as well as automated systems (bots, scripts). This field should not participate in business logic.  */
  updatedBy?: Maybe<User>;
  v?: Maybe<Scalars['Int']['output']>;
};

export type GateCreateInput = {
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdBy?: InputMaybe<UserRelateToOneInput>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  isActive?: InputMaybe<Scalars['Boolean']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  newId?: InputMaybe<Scalars['String']['input']>;
  sender?: InputMaybe<SenderFieldInput>;
  site?: InputMaybe<SiteRelateToOneInput>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<UserRelateToOneInput>;
  v?: InputMaybe<Scalars['Int']['input']>;
};

/**  A keystone list  */
export type GateHistoryRecord = {
  __typename?: 'GateHistoryRecord';
  /**
   * This virtual field will be resolved in one of the following ways (in this order):
   *  1. Execution of 'labelResolver' set on the GateHistoryRecord List config, or
   *  2. As an alias to the field set on 'labelField' in the GateHistoryRecord List config, or
   *  3. As an alias to a 'name' field on the GateHistoryRecord List (if one exists), or
   *  4. As an alias to the 'id' field on the GateHistoryRecord List.
   */
  _label_?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  deletedAt?: Maybe<Scalars['String']['output']>;
  dv?: Maybe<Scalars['Int']['output']>;
  history_action?: Maybe<GateHistoryRecordHistoryActionType>;
  history_date?: Maybe<Scalars['String']['output']>;
  history_id?: Maybe<Scalars['String']['output']>;
  id: Scalars['ID']['output'];
  isActive?: Maybe<Scalars['Boolean']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  newId?: Maybe<Scalars['JSON']['output']>;
  sender?: Maybe<Scalars['JSON']['output']>;
  site?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  v?: Maybe<Scalars['Int']['output']>;
};

export type GateHistoryRecordCreateInput = {
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdBy?: InputMaybe<Scalars['String']['input']>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  history_action?: InputMaybe<GateHistoryRecordHistoryActionType>;
  history_date?: InputMaybe<Scalars['String']['input']>;
  history_id?: InputMaybe<Scalars['String']['input']>;
  isActive?: InputMaybe<Scalars['Boolean']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  newId?: InputMaybe<Scalars['JSON']['input']>;
  sender?: InputMaybe<Scalars['JSON']['input']>;
  site?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<Scalars['String']['input']>;
  v?: InputMaybe<Scalars['Int']['input']>;
};

export enum GateHistoryRecordHistoryActionType {
  C = 'c',
  D = 'd',
  U = 'u'
}

export type GateHistoryRecordUpdateInput = {
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdBy?: InputMaybe<Scalars['String']['input']>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  history_action?: InputMaybe<GateHistoryRecordHistoryActionType>;
  history_date?: InputMaybe<Scalars['String']['input']>;
  history_id?: InputMaybe<Scalars['String']['input']>;
  isActive?: InputMaybe<Scalars['Boolean']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  newId?: InputMaybe<Scalars['JSON']['input']>;
  sender?: InputMaybe<Scalars['JSON']['input']>;
  site?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<Scalars['String']['input']>;
  v?: InputMaybe<Scalars['Int']['input']>;
};

export type GateHistoryRecordWhereInput = {
  AND?: InputMaybe<Array<InputMaybe<GateHistoryRecordWhereInput>>>;
  OR?: InputMaybe<Array<InputMaybe<GateHistoryRecordWhereInput>>>;
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdAt_gt?: InputMaybe<Scalars['String']['input']>;
  createdAt_gte?: InputMaybe<Scalars['String']['input']>;
  createdAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdAt_lt?: InputMaybe<Scalars['String']['input']>;
  createdAt_lte?: InputMaybe<Scalars['String']['input']>;
  createdAt_not?: InputMaybe<Scalars['String']['input']>;
  createdAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdBy?: InputMaybe<Scalars['String']['input']>;
  createdBy_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdBy_not?: InputMaybe<Scalars['String']['input']>;
  createdBy_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_gt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_gte?: InputMaybe<Scalars['String']['input']>;
  deletedAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  deletedAt_lt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_lte?: InputMaybe<Scalars['String']['input']>;
  deletedAt_not?: InputMaybe<Scalars['String']['input']>;
  deletedAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  dv_gt?: InputMaybe<Scalars['Int']['input']>;
  dv_gte?: InputMaybe<Scalars['Int']['input']>;
  dv_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  dv_lt?: InputMaybe<Scalars['Int']['input']>;
  dv_lte?: InputMaybe<Scalars['Int']['input']>;
  dv_not?: InputMaybe<Scalars['Int']['input']>;
  dv_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  history_action?: InputMaybe<GateHistoryRecordHistoryActionType>;
  history_action_in?: InputMaybe<Array<InputMaybe<GateHistoryRecordHistoryActionType>>>;
  history_action_not?: InputMaybe<GateHistoryRecordHistoryActionType>;
  history_action_not_in?: InputMaybe<Array<InputMaybe<GateHistoryRecordHistoryActionType>>>;
  history_date?: InputMaybe<Scalars['String']['input']>;
  history_date_gt?: InputMaybe<Scalars['String']['input']>;
  history_date_gte?: InputMaybe<Scalars['String']['input']>;
  history_date_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  history_date_lt?: InputMaybe<Scalars['String']['input']>;
  history_date_lte?: InputMaybe<Scalars['String']['input']>;
  history_date_not?: InputMaybe<Scalars['String']['input']>;
  history_date_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  history_id?: InputMaybe<Scalars['String']['input']>;
  history_id_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  history_id_not?: InputMaybe<Scalars['String']['input']>;
  history_id_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  id?: InputMaybe<Scalars['ID']['input']>;
  id_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  id_not?: InputMaybe<Scalars['ID']['input']>;
  id_not_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  isActive?: InputMaybe<Scalars['Boolean']['input']>;
  isActive_not?: InputMaybe<Scalars['Boolean']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  name_contains?: InputMaybe<Scalars['String']['input']>;
  name_contains_i?: InputMaybe<Scalars['String']['input']>;
  name_ends_with?: InputMaybe<Scalars['String']['input']>;
  name_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  name_i?: InputMaybe<Scalars['String']['input']>;
  name_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  name_not?: InputMaybe<Scalars['String']['input']>;
  name_not_contains?: InputMaybe<Scalars['String']['input']>;
  name_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  name_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  name_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  name_not_i?: InputMaybe<Scalars['String']['input']>;
  name_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  name_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  name_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  name_starts_with?: InputMaybe<Scalars['String']['input']>;
  name_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  newId?: InputMaybe<Scalars['JSON']['input']>;
  newId_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  newId_not?: InputMaybe<Scalars['JSON']['input']>;
  newId_not_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  sender?: InputMaybe<Scalars['JSON']['input']>;
  sender_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  sender_not?: InputMaybe<Scalars['JSON']['input']>;
  sender_not_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  site?: InputMaybe<Scalars['String']['input']>;
  site_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  site_not?: InputMaybe<Scalars['String']['input']>;
  site_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_gt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_gte?: InputMaybe<Scalars['String']['input']>;
  updatedAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedAt_lt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_lte?: InputMaybe<Scalars['String']['input']>;
  updatedAt_not?: InputMaybe<Scalars['String']['input']>;
  updatedAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedBy?: InputMaybe<Scalars['String']['input']>;
  updatedBy_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedBy_not?: InputMaybe<Scalars['String']['input']>;
  updatedBy_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  v?: InputMaybe<Scalars['Int']['input']>;
  v_gt?: InputMaybe<Scalars['Int']['input']>;
  v_gte?: InputMaybe<Scalars['Int']['input']>;
  v_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  v_lt?: InputMaybe<Scalars['Int']['input']>;
  v_lte?: InputMaybe<Scalars['Int']['input']>;
  v_not?: InputMaybe<Scalars['Int']['input']>;
  v_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
};

export type GateHistoryRecordWhereUniqueInput = {
  id: Scalars['ID']['input'];
};

export type GateHistoryRecordsCreateInput = {
  data?: InputMaybe<GateHistoryRecordCreateInput>;
};

export type GateHistoryRecordsUpdateInput = {
  data?: InputMaybe<GateHistoryRecordUpdateInput>;
  id: Scalars['ID']['input'];
};

export type GateRelateToOneInput = {
  connect?: InputMaybe<GateWhereUniqueInput>;
  create?: InputMaybe<GateCreateInput>;
  disconnect?: InputMaybe<GateWhereUniqueInput>;
  disconnectAll?: InputMaybe<Scalars['Boolean']['input']>;
};

export type GateUpdateInput = {
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdBy?: InputMaybe<UserRelateToOneInput>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  isActive?: InputMaybe<Scalars['Boolean']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  newId?: InputMaybe<Scalars['String']['input']>;
  sender?: InputMaybe<SenderFieldInput>;
  site?: InputMaybe<SiteRelateToOneInput>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<UserRelateToOneInput>;
  v?: InputMaybe<Scalars['Int']['input']>;
};

export type GateWhereInput = {
  AND?: InputMaybe<Array<InputMaybe<GateWhereInput>>>;
  OR?: InputMaybe<Array<InputMaybe<GateWhereInput>>>;
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdAt_gt?: InputMaybe<Scalars['String']['input']>;
  createdAt_gte?: InputMaybe<Scalars['String']['input']>;
  createdAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdAt_lt?: InputMaybe<Scalars['String']['input']>;
  createdAt_lte?: InputMaybe<Scalars['String']['input']>;
  createdAt_not?: InputMaybe<Scalars['String']['input']>;
  createdAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdBy?: InputMaybe<UserWhereInput>;
  createdBy_is_null?: InputMaybe<Scalars['Boolean']['input']>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_gt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_gte?: InputMaybe<Scalars['String']['input']>;
  deletedAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  deletedAt_lt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_lte?: InputMaybe<Scalars['String']['input']>;
  deletedAt_not?: InputMaybe<Scalars['String']['input']>;
  deletedAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  dv_gt?: InputMaybe<Scalars['Int']['input']>;
  dv_gte?: InputMaybe<Scalars['Int']['input']>;
  dv_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  dv_lt?: InputMaybe<Scalars['Int']['input']>;
  dv_lte?: InputMaybe<Scalars['Int']['input']>;
  dv_not?: InputMaybe<Scalars['Int']['input']>;
  dv_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  id?: InputMaybe<Scalars['ID']['input']>;
  id_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  id_not?: InputMaybe<Scalars['ID']['input']>;
  id_not_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  isActive?: InputMaybe<Scalars['Boolean']['input']>;
  isActive_not?: InputMaybe<Scalars['Boolean']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  name_contains?: InputMaybe<Scalars['String']['input']>;
  name_contains_i?: InputMaybe<Scalars['String']['input']>;
  name_ends_with?: InputMaybe<Scalars['String']['input']>;
  name_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  name_i?: InputMaybe<Scalars['String']['input']>;
  name_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  name_not?: InputMaybe<Scalars['String']['input']>;
  name_not_contains?: InputMaybe<Scalars['String']['input']>;
  name_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  name_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  name_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  name_not_i?: InputMaybe<Scalars['String']['input']>;
  name_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  name_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  name_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  name_starts_with?: InputMaybe<Scalars['String']['input']>;
  name_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  newId?: InputMaybe<Scalars['String']['input']>;
  newId_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  newId_not?: InputMaybe<Scalars['String']['input']>;
  newId_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  sender?: InputMaybe<SenderFieldInput>;
  sender_in?: InputMaybe<Array<InputMaybe<SenderFieldInput>>>;
  sender_not?: InputMaybe<SenderFieldInput>;
  sender_not_in?: InputMaybe<Array<InputMaybe<SenderFieldInput>>>;
  site?: InputMaybe<SiteWhereInput>;
  site_is_null?: InputMaybe<Scalars['Boolean']['input']>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_gt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_gte?: InputMaybe<Scalars['String']['input']>;
  updatedAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedAt_lt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_lte?: InputMaybe<Scalars['String']['input']>;
  updatedAt_not?: InputMaybe<Scalars['String']['input']>;
  updatedAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedBy?: InputMaybe<UserWhereInput>;
  updatedBy_is_null?: InputMaybe<Scalars['Boolean']['input']>;
  v?: InputMaybe<Scalars['Int']['input']>;
  v_gt?: InputMaybe<Scalars['Int']['input']>;
  v_gte?: InputMaybe<Scalars['Int']['input']>;
  v_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  v_lt?: InputMaybe<Scalars['Int']['input']>;
  v_lte?: InputMaybe<Scalars['Int']['input']>;
  v_not?: InputMaybe<Scalars['Int']['input']>;
  v_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
};

export type GateWhereUniqueInput = {
  id: Scalars['ID']['input'];
};

export type GatesCreateInput = {
  data?: InputMaybe<GateCreateInput>;
};

export type GatesUpdateInput = {
  data?: InputMaybe<GateUpdateInput>;
  id: Scalars['ID']['input'];
};

/**  A shared guard phone tied to a gate. Created or refreshed by guardDutyLogin  */
export type GuardDevice = {
  __typename?: 'GuardDevice';
  /**
   * This virtual field will be resolved in one of the following ways (in this order):
   *  1. Execution of 'labelResolver' set on the GuardDevice List config, or
   *  2. As an alias to the field set on 'labelField' in the GuardDevice List config, or
   *  3. As an alias to a 'name' field on the GuardDevice List (if one exists), or
   *  4. As an alias to the 'id' field on the GuardDevice List.
   */
  _label_?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  /**  Identifies a user, which has created this record. It is a technical connection, that can represent real users, as well as automated systems (bots, scripts). This field should not participate in business logic.  */
  createdBy?: Maybe<User>;
  deletedAt?: Maybe<Scalars['String']['output']>;
  /**  Stable id the guard app generates on install  */
  deviceId?: Maybe<Scalars['String']['output']>;
  /**  Data structure Version  */
  dv?: Maybe<Scalars['Int']['output']>;
  /**  Gate this device works at  */
  gate?: Maybe<Gate>;
  id: Scalars['ID']['output'];
  /**  Optional label, e.g. "Main gate phone 1"  */
  label?: Maybe<Scalars['String']['output']>;
  /**  Last authenticated request or snapshot download  */
  lastSeenAt?: Maybe<Scalars['String']['output']>;
  newId?: Maybe<Scalars['String']['output']>;
  /**  Name typed by the guard at duty login  */
  onDutyGuardName?: Maybe<Scalars['String']['output']>;
  /**  Client-side device identification used for the anti-fraud detection. Example `{ "dv":1, "fingerprint":"VaxSw2aXZa"}`. Where the `fingerprint` should be the same for the same devices and it's not linked to the user ID. It's the device ID like browser / mobile application / remote system  */
  sender?: Maybe<SenderField>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  /**  Identifies a user, which has updated this record. It is a technical connection, that can represent real users, as well as automated systems (bots, scripts). This field should not participate in business logic.  */
  updatedBy?: Maybe<User>;
  /**  Guard user account the device signs in as  */
  user?: Maybe<User>;
  v?: Maybe<Scalars['Int']['output']>;
};

export type GuardDeviceCreateInput = {
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdBy?: InputMaybe<UserRelateToOneInput>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  deviceId?: InputMaybe<Scalars['String']['input']>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  gate?: InputMaybe<GateRelateToOneInput>;
  label?: InputMaybe<Scalars['String']['input']>;
  lastSeenAt?: InputMaybe<Scalars['String']['input']>;
  newId?: InputMaybe<Scalars['String']['input']>;
  onDutyGuardName?: InputMaybe<Scalars['String']['input']>;
  sender?: InputMaybe<SenderFieldInput>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<UserRelateToOneInput>;
  user?: InputMaybe<UserRelateToOneInput>;
  v?: InputMaybe<Scalars['Int']['input']>;
};

/**  A keystone list  */
export type GuardDeviceHistoryRecord = {
  __typename?: 'GuardDeviceHistoryRecord';
  /**
   * This virtual field will be resolved in one of the following ways (in this order):
   *  1. Execution of 'labelResolver' set on the GuardDeviceHistoryRecord List config, or
   *  2. As an alias to the field set on 'labelField' in the GuardDeviceHistoryRecord List config, or
   *  3. As an alias to a 'name' field on the GuardDeviceHistoryRecord List (if one exists), or
   *  4. As an alias to the 'id' field on the GuardDeviceHistoryRecord List.
   */
  _label_?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  deletedAt?: Maybe<Scalars['String']['output']>;
  deviceId?: Maybe<Scalars['String']['output']>;
  dv?: Maybe<Scalars['Int']['output']>;
  gate?: Maybe<Scalars['String']['output']>;
  history_action?: Maybe<GuardDeviceHistoryRecordHistoryActionType>;
  history_date?: Maybe<Scalars['String']['output']>;
  history_id?: Maybe<Scalars['String']['output']>;
  id: Scalars['ID']['output'];
  label?: Maybe<Scalars['String']['output']>;
  lastSeenAt?: Maybe<Scalars['String']['output']>;
  newId?: Maybe<Scalars['JSON']['output']>;
  onDutyGuardName?: Maybe<Scalars['String']['output']>;
  sender?: Maybe<Scalars['JSON']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  user?: Maybe<Scalars['String']['output']>;
  v?: Maybe<Scalars['Int']['output']>;
};

export type GuardDeviceHistoryRecordCreateInput = {
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdBy?: InputMaybe<Scalars['String']['input']>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  deviceId?: InputMaybe<Scalars['String']['input']>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  gate?: InputMaybe<Scalars['String']['input']>;
  history_action?: InputMaybe<GuardDeviceHistoryRecordHistoryActionType>;
  history_date?: InputMaybe<Scalars['String']['input']>;
  history_id?: InputMaybe<Scalars['String']['input']>;
  label?: InputMaybe<Scalars['String']['input']>;
  lastSeenAt?: InputMaybe<Scalars['String']['input']>;
  newId?: InputMaybe<Scalars['JSON']['input']>;
  onDutyGuardName?: InputMaybe<Scalars['String']['input']>;
  sender?: InputMaybe<Scalars['JSON']['input']>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<Scalars['String']['input']>;
  user?: InputMaybe<Scalars['String']['input']>;
  v?: InputMaybe<Scalars['Int']['input']>;
};

export enum GuardDeviceHistoryRecordHistoryActionType {
  C = 'c',
  D = 'd',
  U = 'u'
}

export type GuardDeviceHistoryRecordUpdateInput = {
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdBy?: InputMaybe<Scalars['String']['input']>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  deviceId?: InputMaybe<Scalars['String']['input']>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  gate?: InputMaybe<Scalars['String']['input']>;
  history_action?: InputMaybe<GuardDeviceHistoryRecordHistoryActionType>;
  history_date?: InputMaybe<Scalars['String']['input']>;
  history_id?: InputMaybe<Scalars['String']['input']>;
  label?: InputMaybe<Scalars['String']['input']>;
  lastSeenAt?: InputMaybe<Scalars['String']['input']>;
  newId?: InputMaybe<Scalars['JSON']['input']>;
  onDutyGuardName?: InputMaybe<Scalars['String']['input']>;
  sender?: InputMaybe<Scalars['JSON']['input']>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<Scalars['String']['input']>;
  user?: InputMaybe<Scalars['String']['input']>;
  v?: InputMaybe<Scalars['Int']['input']>;
};

export type GuardDeviceHistoryRecordWhereInput = {
  AND?: InputMaybe<Array<InputMaybe<GuardDeviceHistoryRecordWhereInput>>>;
  OR?: InputMaybe<Array<InputMaybe<GuardDeviceHistoryRecordWhereInput>>>;
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdAt_gt?: InputMaybe<Scalars['String']['input']>;
  createdAt_gte?: InputMaybe<Scalars['String']['input']>;
  createdAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdAt_lt?: InputMaybe<Scalars['String']['input']>;
  createdAt_lte?: InputMaybe<Scalars['String']['input']>;
  createdAt_not?: InputMaybe<Scalars['String']['input']>;
  createdAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdBy?: InputMaybe<Scalars['String']['input']>;
  createdBy_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdBy_not?: InputMaybe<Scalars['String']['input']>;
  createdBy_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_gt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_gte?: InputMaybe<Scalars['String']['input']>;
  deletedAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  deletedAt_lt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_lte?: InputMaybe<Scalars['String']['input']>;
  deletedAt_not?: InputMaybe<Scalars['String']['input']>;
  deletedAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  deviceId?: InputMaybe<Scalars['String']['input']>;
  deviceId_contains?: InputMaybe<Scalars['String']['input']>;
  deviceId_contains_i?: InputMaybe<Scalars['String']['input']>;
  deviceId_ends_with?: InputMaybe<Scalars['String']['input']>;
  deviceId_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  deviceId_i?: InputMaybe<Scalars['String']['input']>;
  deviceId_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  deviceId_not?: InputMaybe<Scalars['String']['input']>;
  deviceId_not_contains?: InputMaybe<Scalars['String']['input']>;
  deviceId_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  deviceId_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  deviceId_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  deviceId_not_i?: InputMaybe<Scalars['String']['input']>;
  deviceId_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  deviceId_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  deviceId_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  deviceId_starts_with?: InputMaybe<Scalars['String']['input']>;
  deviceId_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  dv_gt?: InputMaybe<Scalars['Int']['input']>;
  dv_gte?: InputMaybe<Scalars['Int']['input']>;
  dv_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  dv_lt?: InputMaybe<Scalars['Int']['input']>;
  dv_lte?: InputMaybe<Scalars['Int']['input']>;
  dv_not?: InputMaybe<Scalars['Int']['input']>;
  dv_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  gate?: InputMaybe<Scalars['String']['input']>;
  gate_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  gate_not?: InputMaybe<Scalars['String']['input']>;
  gate_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  history_action?: InputMaybe<GuardDeviceHistoryRecordHistoryActionType>;
  history_action_in?: InputMaybe<Array<InputMaybe<GuardDeviceHistoryRecordHistoryActionType>>>;
  history_action_not?: InputMaybe<GuardDeviceHistoryRecordHistoryActionType>;
  history_action_not_in?: InputMaybe<Array<InputMaybe<GuardDeviceHistoryRecordHistoryActionType>>>;
  history_date?: InputMaybe<Scalars['String']['input']>;
  history_date_gt?: InputMaybe<Scalars['String']['input']>;
  history_date_gte?: InputMaybe<Scalars['String']['input']>;
  history_date_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  history_date_lt?: InputMaybe<Scalars['String']['input']>;
  history_date_lte?: InputMaybe<Scalars['String']['input']>;
  history_date_not?: InputMaybe<Scalars['String']['input']>;
  history_date_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  history_id?: InputMaybe<Scalars['String']['input']>;
  history_id_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  history_id_not?: InputMaybe<Scalars['String']['input']>;
  history_id_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  id?: InputMaybe<Scalars['ID']['input']>;
  id_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  id_not?: InputMaybe<Scalars['ID']['input']>;
  id_not_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  label?: InputMaybe<Scalars['String']['input']>;
  label_contains?: InputMaybe<Scalars['String']['input']>;
  label_contains_i?: InputMaybe<Scalars['String']['input']>;
  label_ends_with?: InputMaybe<Scalars['String']['input']>;
  label_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  label_i?: InputMaybe<Scalars['String']['input']>;
  label_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  label_not?: InputMaybe<Scalars['String']['input']>;
  label_not_contains?: InputMaybe<Scalars['String']['input']>;
  label_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  label_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  label_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  label_not_i?: InputMaybe<Scalars['String']['input']>;
  label_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  label_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  label_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  label_starts_with?: InputMaybe<Scalars['String']['input']>;
  label_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  lastSeenAt?: InputMaybe<Scalars['String']['input']>;
  lastSeenAt_gt?: InputMaybe<Scalars['String']['input']>;
  lastSeenAt_gte?: InputMaybe<Scalars['String']['input']>;
  lastSeenAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  lastSeenAt_lt?: InputMaybe<Scalars['String']['input']>;
  lastSeenAt_lte?: InputMaybe<Scalars['String']['input']>;
  lastSeenAt_not?: InputMaybe<Scalars['String']['input']>;
  lastSeenAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  newId?: InputMaybe<Scalars['JSON']['input']>;
  newId_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  newId_not?: InputMaybe<Scalars['JSON']['input']>;
  newId_not_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  onDutyGuardName?: InputMaybe<Scalars['String']['input']>;
  onDutyGuardName_contains?: InputMaybe<Scalars['String']['input']>;
  onDutyGuardName_contains_i?: InputMaybe<Scalars['String']['input']>;
  onDutyGuardName_ends_with?: InputMaybe<Scalars['String']['input']>;
  onDutyGuardName_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  onDutyGuardName_i?: InputMaybe<Scalars['String']['input']>;
  onDutyGuardName_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  onDutyGuardName_not?: InputMaybe<Scalars['String']['input']>;
  onDutyGuardName_not_contains?: InputMaybe<Scalars['String']['input']>;
  onDutyGuardName_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  onDutyGuardName_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  onDutyGuardName_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  onDutyGuardName_not_i?: InputMaybe<Scalars['String']['input']>;
  onDutyGuardName_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  onDutyGuardName_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  onDutyGuardName_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  onDutyGuardName_starts_with?: InputMaybe<Scalars['String']['input']>;
  onDutyGuardName_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  sender?: InputMaybe<Scalars['JSON']['input']>;
  sender_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  sender_not?: InputMaybe<Scalars['JSON']['input']>;
  sender_not_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_gt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_gte?: InputMaybe<Scalars['String']['input']>;
  updatedAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedAt_lt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_lte?: InputMaybe<Scalars['String']['input']>;
  updatedAt_not?: InputMaybe<Scalars['String']['input']>;
  updatedAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedBy?: InputMaybe<Scalars['String']['input']>;
  updatedBy_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedBy_not?: InputMaybe<Scalars['String']['input']>;
  updatedBy_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  user?: InputMaybe<Scalars['String']['input']>;
  user_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  user_not?: InputMaybe<Scalars['String']['input']>;
  user_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  v?: InputMaybe<Scalars['Int']['input']>;
  v_gt?: InputMaybe<Scalars['Int']['input']>;
  v_gte?: InputMaybe<Scalars['Int']['input']>;
  v_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  v_lt?: InputMaybe<Scalars['Int']['input']>;
  v_lte?: InputMaybe<Scalars['Int']['input']>;
  v_not?: InputMaybe<Scalars['Int']['input']>;
  v_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
};

export type GuardDeviceHistoryRecordWhereUniqueInput = {
  id: Scalars['ID']['input'];
};

export type GuardDeviceHistoryRecordsCreateInput = {
  data?: InputMaybe<GuardDeviceHistoryRecordCreateInput>;
};

export type GuardDeviceHistoryRecordsUpdateInput = {
  data?: InputMaybe<GuardDeviceHistoryRecordUpdateInput>;
  id: Scalars['ID']['input'];
};

export type GuardDeviceRelateToOneInput = {
  connect?: InputMaybe<GuardDeviceWhereUniqueInput>;
  create?: InputMaybe<GuardDeviceCreateInput>;
  disconnect?: InputMaybe<GuardDeviceWhereUniqueInput>;
  disconnectAll?: InputMaybe<Scalars['Boolean']['input']>;
};

export type GuardDeviceUpdateInput = {
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdBy?: InputMaybe<UserRelateToOneInput>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  deviceId?: InputMaybe<Scalars['String']['input']>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  gate?: InputMaybe<GateRelateToOneInput>;
  label?: InputMaybe<Scalars['String']['input']>;
  lastSeenAt?: InputMaybe<Scalars['String']['input']>;
  newId?: InputMaybe<Scalars['String']['input']>;
  onDutyGuardName?: InputMaybe<Scalars['String']['input']>;
  sender?: InputMaybe<SenderFieldInput>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<UserRelateToOneInput>;
  user?: InputMaybe<UserRelateToOneInput>;
  v?: InputMaybe<Scalars['Int']['input']>;
};

export type GuardDeviceWhereInput = {
  AND?: InputMaybe<Array<InputMaybe<GuardDeviceWhereInput>>>;
  OR?: InputMaybe<Array<InputMaybe<GuardDeviceWhereInput>>>;
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdAt_gt?: InputMaybe<Scalars['String']['input']>;
  createdAt_gte?: InputMaybe<Scalars['String']['input']>;
  createdAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdAt_lt?: InputMaybe<Scalars['String']['input']>;
  createdAt_lte?: InputMaybe<Scalars['String']['input']>;
  createdAt_not?: InputMaybe<Scalars['String']['input']>;
  createdAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdBy?: InputMaybe<UserWhereInput>;
  createdBy_is_null?: InputMaybe<Scalars['Boolean']['input']>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_gt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_gte?: InputMaybe<Scalars['String']['input']>;
  deletedAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  deletedAt_lt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_lte?: InputMaybe<Scalars['String']['input']>;
  deletedAt_not?: InputMaybe<Scalars['String']['input']>;
  deletedAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  deviceId?: InputMaybe<Scalars['String']['input']>;
  deviceId_contains?: InputMaybe<Scalars['String']['input']>;
  deviceId_contains_i?: InputMaybe<Scalars['String']['input']>;
  deviceId_ends_with?: InputMaybe<Scalars['String']['input']>;
  deviceId_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  deviceId_i?: InputMaybe<Scalars['String']['input']>;
  deviceId_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  deviceId_not?: InputMaybe<Scalars['String']['input']>;
  deviceId_not_contains?: InputMaybe<Scalars['String']['input']>;
  deviceId_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  deviceId_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  deviceId_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  deviceId_not_i?: InputMaybe<Scalars['String']['input']>;
  deviceId_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  deviceId_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  deviceId_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  deviceId_starts_with?: InputMaybe<Scalars['String']['input']>;
  deviceId_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  dv_gt?: InputMaybe<Scalars['Int']['input']>;
  dv_gte?: InputMaybe<Scalars['Int']['input']>;
  dv_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  dv_lt?: InputMaybe<Scalars['Int']['input']>;
  dv_lte?: InputMaybe<Scalars['Int']['input']>;
  dv_not?: InputMaybe<Scalars['Int']['input']>;
  dv_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  gate?: InputMaybe<GateWhereInput>;
  gate_is_null?: InputMaybe<Scalars['Boolean']['input']>;
  id?: InputMaybe<Scalars['ID']['input']>;
  id_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  id_not?: InputMaybe<Scalars['ID']['input']>;
  id_not_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  label?: InputMaybe<Scalars['String']['input']>;
  label_contains?: InputMaybe<Scalars['String']['input']>;
  label_contains_i?: InputMaybe<Scalars['String']['input']>;
  label_ends_with?: InputMaybe<Scalars['String']['input']>;
  label_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  label_i?: InputMaybe<Scalars['String']['input']>;
  label_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  label_not?: InputMaybe<Scalars['String']['input']>;
  label_not_contains?: InputMaybe<Scalars['String']['input']>;
  label_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  label_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  label_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  label_not_i?: InputMaybe<Scalars['String']['input']>;
  label_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  label_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  label_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  label_starts_with?: InputMaybe<Scalars['String']['input']>;
  label_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  lastSeenAt?: InputMaybe<Scalars['String']['input']>;
  lastSeenAt_gt?: InputMaybe<Scalars['String']['input']>;
  lastSeenAt_gte?: InputMaybe<Scalars['String']['input']>;
  lastSeenAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  lastSeenAt_lt?: InputMaybe<Scalars['String']['input']>;
  lastSeenAt_lte?: InputMaybe<Scalars['String']['input']>;
  lastSeenAt_not?: InputMaybe<Scalars['String']['input']>;
  lastSeenAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  newId?: InputMaybe<Scalars['String']['input']>;
  newId_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  newId_not?: InputMaybe<Scalars['String']['input']>;
  newId_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  onDutyGuardName?: InputMaybe<Scalars['String']['input']>;
  onDutyGuardName_contains?: InputMaybe<Scalars['String']['input']>;
  onDutyGuardName_contains_i?: InputMaybe<Scalars['String']['input']>;
  onDutyGuardName_ends_with?: InputMaybe<Scalars['String']['input']>;
  onDutyGuardName_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  onDutyGuardName_i?: InputMaybe<Scalars['String']['input']>;
  onDutyGuardName_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  onDutyGuardName_not?: InputMaybe<Scalars['String']['input']>;
  onDutyGuardName_not_contains?: InputMaybe<Scalars['String']['input']>;
  onDutyGuardName_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  onDutyGuardName_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  onDutyGuardName_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  onDutyGuardName_not_i?: InputMaybe<Scalars['String']['input']>;
  onDutyGuardName_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  onDutyGuardName_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  onDutyGuardName_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  onDutyGuardName_starts_with?: InputMaybe<Scalars['String']['input']>;
  onDutyGuardName_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  sender?: InputMaybe<SenderFieldInput>;
  sender_in?: InputMaybe<Array<InputMaybe<SenderFieldInput>>>;
  sender_not?: InputMaybe<SenderFieldInput>;
  sender_not_in?: InputMaybe<Array<InputMaybe<SenderFieldInput>>>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_gt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_gte?: InputMaybe<Scalars['String']['input']>;
  updatedAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedAt_lt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_lte?: InputMaybe<Scalars['String']['input']>;
  updatedAt_not?: InputMaybe<Scalars['String']['input']>;
  updatedAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedBy?: InputMaybe<UserWhereInput>;
  updatedBy_is_null?: InputMaybe<Scalars['Boolean']['input']>;
  user?: InputMaybe<UserWhereInput>;
  user_is_null?: InputMaybe<Scalars['Boolean']['input']>;
  v?: InputMaybe<Scalars['Int']['input']>;
  v_gt?: InputMaybe<Scalars['Int']['input']>;
  v_gte?: InputMaybe<Scalars['Int']['input']>;
  v_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  v_lt?: InputMaybe<Scalars['Int']['input']>;
  v_lte?: InputMaybe<Scalars['Int']['input']>;
  v_not?: InputMaybe<Scalars['Int']['input']>;
  v_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
};

export type GuardDeviceWhereUniqueInput = {
  id: Scalars['ID']['input'];
};

export type GuardDevicesCreateInput = {
  data?: InputMaybe<GuardDeviceCreateInput>;
};

export type GuardDevicesUpdateInput = {
  data?: InputMaybe<GuardDeviceUpdateInput>;
  id: Scalars['ID']['input'];
};

export type GuardDutyLoginInput = {
  deviceId: Scalars['String']['input'];
  gateId: Scalars['ID']['input'];
  guardName: Scalars['String']['input'];
  pin: Scalars['String']['input'];
};

/**  Duty PIN for a gate. Guards sign in on a shared phone with it. Stored hashed  */
export type GuardPin = {
  __typename?: 'GuardPin';
  /**
   * This virtual field will be resolved in one of the following ways (in this order):
   *  1. Execution of 'labelResolver' set on the GuardPin List config, or
   *  2. As an alias to the field set on 'labelField' in the GuardPin List config, or
   *  3. As an alias to a 'name' field on the GuardPin List (if one exists), or
   *  4. As an alias to the 'id' field on the GuardPin List.
   */
  _label_?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  /**  Identifies a user, which has created this record. It is a technical connection, that can represent real users, as well as automated systems (bots, scripts). This field should not participate in business logic.  */
  createdBy?: Maybe<User>;
  deletedAt?: Maybe<Scalars['String']['output']>;
  /**  Data structure Version  */
  dv?: Maybe<Scalars['Int']['output']>;
  /**  Gate this PIN opens duty on  */
  gate?: Maybe<Gate>;
  id: Scalars['ID']['output'];
  /**  Who the PIN was issued to, e.g. "Night shift"  */
  label?: Maybe<Scalars['String']['output']>;
  newId?: Maybe<Scalars['String']['output']>;
  /**  scrypt hash of the PIN. Write the plain PIN into this field and it is hashed on save  */
  pinHash?: Maybe<Scalars['String']['output']>;
  /**  Client-side device identification used for the anti-fraud detection. Example `{ "dv":1, "fingerprint":"VaxSw2aXZa"}`. Where the `fingerprint` should be the same for the same devices and it's not linked to the user ID. It's the device ID like browser / mobile application / remote system  */
  sender?: Maybe<SenderField>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  /**  Identifies a user, which has updated this record. It is a technical connection, that can represent real users, as well as automated systems (bots, scripts). This field should not participate in business logic.  */
  updatedBy?: Maybe<User>;
  v?: Maybe<Scalars['Int']['output']>;
};

export type GuardPinCreateInput = {
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdBy?: InputMaybe<UserRelateToOneInput>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  gate?: InputMaybe<GateRelateToOneInput>;
  label?: InputMaybe<Scalars['String']['input']>;
  newId?: InputMaybe<Scalars['String']['input']>;
  pinHash?: InputMaybe<Scalars['String']['input']>;
  sender?: InputMaybe<SenderFieldInput>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<UserRelateToOneInput>;
  v?: InputMaybe<Scalars['Int']['input']>;
};

/**  A keystone list  */
export type GuardPinHistoryRecord = {
  __typename?: 'GuardPinHistoryRecord';
  /**
   * This virtual field will be resolved in one of the following ways (in this order):
   *  1. Execution of 'labelResolver' set on the GuardPinHistoryRecord List config, or
   *  2. As an alias to the field set on 'labelField' in the GuardPinHistoryRecord List config, or
   *  3. As an alias to a 'name' field on the GuardPinHistoryRecord List (if one exists), or
   *  4. As an alias to the 'id' field on the GuardPinHistoryRecord List.
   */
  _label_?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  deletedAt?: Maybe<Scalars['String']['output']>;
  dv?: Maybe<Scalars['Int']['output']>;
  gate?: Maybe<Scalars['String']['output']>;
  history_action?: Maybe<GuardPinHistoryRecordHistoryActionType>;
  history_date?: Maybe<Scalars['String']['output']>;
  history_id?: Maybe<Scalars['String']['output']>;
  id: Scalars['ID']['output'];
  label?: Maybe<Scalars['String']['output']>;
  newId?: Maybe<Scalars['JSON']['output']>;
  pinHash?: Maybe<Scalars['String']['output']>;
  sender?: Maybe<Scalars['JSON']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  v?: Maybe<Scalars['Int']['output']>;
};

export type GuardPinHistoryRecordCreateInput = {
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdBy?: InputMaybe<Scalars['String']['input']>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  gate?: InputMaybe<Scalars['String']['input']>;
  history_action?: InputMaybe<GuardPinHistoryRecordHistoryActionType>;
  history_date?: InputMaybe<Scalars['String']['input']>;
  history_id?: InputMaybe<Scalars['String']['input']>;
  label?: InputMaybe<Scalars['String']['input']>;
  newId?: InputMaybe<Scalars['JSON']['input']>;
  pinHash?: InputMaybe<Scalars['String']['input']>;
  sender?: InputMaybe<Scalars['JSON']['input']>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<Scalars['String']['input']>;
  v?: InputMaybe<Scalars['Int']['input']>;
};

export enum GuardPinHistoryRecordHistoryActionType {
  C = 'c',
  D = 'd',
  U = 'u'
}

export type GuardPinHistoryRecordUpdateInput = {
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdBy?: InputMaybe<Scalars['String']['input']>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  gate?: InputMaybe<Scalars['String']['input']>;
  history_action?: InputMaybe<GuardPinHistoryRecordHistoryActionType>;
  history_date?: InputMaybe<Scalars['String']['input']>;
  history_id?: InputMaybe<Scalars['String']['input']>;
  label?: InputMaybe<Scalars['String']['input']>;
  newId?: InputMaybe<Scalars['JSON']['input']>;
  pinHash?: InputMaybe<Scalars['String']['input']>;
  sender?: InputMaybe<Scalars['JSON']['input']>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<Scalars['String']['input']>;
  v?: InputMaybe<Scalars['Int']['input']>;
};

export type GuardPinHistoryRecordWhereInput = {
  AND?: InputMaybe<Array<InputMaybe<GuardPinHistoryRecordWhereInput>>>;
  OR?: InputMaybe<Array<InputMaybe<GuardPinHistoryRecordWhereInput>>>;
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdAt_gt?: InputMaybe<Scalars['String']['input']>;
  createdAt_gte?: InputMaybe<Scalars['String']['input']>;
  createdAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdAt_lt?: InputMaybe<Scalars['String']['input']>;
  createdAt_lte?: InputMaybe<Scalars['String']['input']>;
  createdAt_not?: InputMaybe<Scalars['String']['input']>;
  createdAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdBy?: InputMaybe<Scalars['String']['input']>;
  createdBy_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdBy_not?: InputMaybe<Scalars['String']['input']>;
  createdBy_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_gt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_gte?: InputMaybe<Scalars['String']['input']>;
  deletedAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  deletedAt_lt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_lte?: InputMaybe<Scalars['String']['input']>;
  deletedAt_not?: InputMaybe<Scalars['String']['input']>;
  deletedAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  dv_gt?: InputMaybe<Scalars['Int']['input']>;
  dv_gte?: InputMaybe<Scalars['Int']['input']>;
  dv_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  dv_lt?: InputMaybe<Scalars['Int']['input']>;
  dv_lte?: InputMaybe<Scalars['Int']['input']>;
  dv_not?: InputMaybe<Scalars['Int']['input']>;
  dv_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  gate?: InputMaybe<Scalars['String']['input']>;
  gate_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  gate_not?: InputMaybe<Scalars['String']['input']>;
  gate_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  history_action?: InputMaybe<GuardPinHistoryRecordHistoryActionType>;
  history_action_in?: InputMaybe<Array<InputMaybe<GuardPinHistoryRecordHistoryActionType>>>;
  history_action_not?: InputMaybe<GuardPinHistoryRecordHistoryActionType>;
  history_action_not_in?: InputMaybe<Array<InputMaybe<GuardPinHistoryRecordHistoryActionType>>>;
  history_date?: InputMaybe<Scalars['String']['input']>;
  history_date_gt?: InputMaybe<Scalars['String']['input']>;
  history_date_gte?: InputMaybe<Scalars['String']['input']>;
  history_date_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  history_date_lt?: InputMaybe<Scalars['String']['input']>;
  history_date_lte?: InputMaybe<Scalars['String']['input']>;
  history_date_not?: InputMaybe<Scalars['String']['input']>;
  history_date_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  history_id?: InputMaybe<Scalars['String']['input']>;
  history_id_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  history_id_not?: InputMaybe<Scalars['String']['input']>;
  history_id_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  id?: InputMaybe<Scalars['ID']['input']>;
  id_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  id_not?: InputMaybe<Scalars['ID']['input']>;
  id_not_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  label?: InputMaybe<Scalars['String']['input']>;
  label_contains?: InputMaybe<Scalars['String']['input']>;
  label_contains_i?: InputMaybe<Scalars['String']['input']>;
  label_ends_with?: InputMaybe<Scalars['String']['input']>;
  label_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  label_i?: InputMaybe<Scalars['String']['input']>;
  label_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  label_not?: InputMaybe<Scalars['String']['input']>;
  label_not_contains?: InputMaybe<Scalars['String']['input']>;
  label_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  label_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  label_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  label_not_i?: InputMaybe<Scalars['String']['input']>;
  label_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  label_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  label_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  label_starts_with?: InputMaybe<Scalars['String']['input']>;
  label_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  newId?: InputMaybe<Scalars['JSON']['input']>;
  newId_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  newId_not?: InputMaybe<Scalars['JSON']['input']>;
  newId_not_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  pinHash?: InputMaybe<Scalars['String']['input']>;
  pinHash_contains?: InputMaybe<Scalars['String']['input']>;
  pinHash_contains_i?: InputMaybe<Scalars['String']['input']>;
  pinHash_ends_with?: InputMaybe<Scalars['String']['input']>;
  pinHash_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  pinHash_i?: InputMaybe<Scalars['String']['input']>;
  pinHash_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  pinHash_not?: InputMaybe<Scalars['String']['input']>;
  pinHash_not_contains?: InputMaybe<Scalars['String']['input']>;
  pinHash_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  pinHash_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  pinHash_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  pinHash_not_i?: InputMaybe<Scalars['String']['input']>;
  pinHash_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  pinHash_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  pinHash_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  pinHash_starts_with?: InputMaybe<Scalars['String']['input']>;
  pinHash_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  sender?: InputMaybe<Scalars['JSON']['input']>;
  sender_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  sender_not?: InputMaybe<Scalars['JSON']['input']>;
  sender_not_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_gt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_gte?: InputMaybe<Scalars['String']['input']>;
  updatedAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedAt_lt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_lte?: InputMaybe<Scalars['String']['input']>;
  updatedAt_not?: InputMaybe<Scalars['String']['input']>;
  updatedAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedBy?: InputMaybe<Scalars['String']['input']>;
  updatedBy_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedBy_not?: InputMaybe<Scalars['String']['input']>;
  updatedBy_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  v?: InputMaybe<Scalars['Int']['input']>;
  v_gt?: InputMaybe<Scalars['Int']['input']>;
  v_gte?: InputMaybe<Scalars['Int']['input']>;
  v_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  v_lt?: InputMaybe<Scalars['Int']['input']>;
  v_lte?: InputMaybe<Scalars['Int']['input']>;
  v_not?: InputMaybe<Scalars['Int']['input']>;
  v_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
};

export type GuardPinHistoryRecordWhereUniqueInput = {
  id: Scalars['ID']['input'];
};

export type GuardPinHistoryRecordsCreateInput = {
  data?: InputMaybe<GuardPinHistoryRecordCreateInput>;
};

export type GuardPinHistoryRecordsUpdateInput = {
  data?: InputMaybe<GuardPinHistoryRecordUpdateInput>;
  id: Scalars['ID']['input'];
};

export type GuardPinUpdateInput = {
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdBy?: InputMaybe<UserRelateToOneInput>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  gate?: InputMaybe<GateRelateToOneInput>;
  label?: InputMaybe<Scalars['String']['input']>;
  newId?: InputMaybe<Scalars['String']['input']>;
  pinHash?: InputMaybe<Scalars['String']['input']>;
  sender?: InputMaybe<SenderFieldInput>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<UserRelateToOneInput>;
  v?: InputMaybe<Scalars['Int']['input']>;
};

export type GuardPinWhereInput = {
  AND?: InputMaybe<Array<InputMaybe<GuardPinWhereInput>>>;
  OR?: InputMaybe<Array<InputMaybe<GuardPinWhereInput>>>;
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdAt_gt?: InputMaybe<Scalars['String']['input']>;
  createdAt_gte?: InputMaybe<Scalars['String']['input']>;
  createdAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdAt_lt?: InputMaybe<Scalars['String']['input']>;
  createdAt_lte?: InputMaybe<Scalars['String']['input']>;
  createdAt_not?: InputMaybe<Scalars['String']['input']>;
  createdAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdBy?: InputMaybe<UserWhereInput>;
  createdBy_is_null?: InputMaybe<Scalars['Boolean']['input']>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_gt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_gte?: InputMaybe<Scalars['String']['input']>;
  deletedAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  deletedAt_lt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_lte?: InputMaybe<Scalars['String']['input']>;
  deletedAt_not?: InputMaybe<Scalars['String']['input']>;
  deletedAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  dv_gt?: InputMaybe<Scalars['Int']['input']>;
  dv_gte?: InputMaybe<Scalars['Int']['input']>;
  dv_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  dv_lt?: InputMaybe<Scalars['Int']['input']>;
  dv_lte?: InputMaybe<Scalars['Int']['input']>;
  dv_not?: InputMaybe<Scalars['Int']['input']>;
  dv_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  gate?: InputMaybe<GateWhereInput>;
  gate_is_null?: InputMaybe<Scalars['Boolean']['input']>;
  id?: InputMaybe<Scalars['ID']['input']>;
  id_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  id_not?: InputMaybe<Scalars['ID']['input']>;
  id_not_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  label?: InputMaybe<Scalars['String']['input']>;
  label_contains?: InputMaybe<Scalars['String']['input']>;
  label_contains_i?: InputMaybe<Scalars['String']['input']>;
  label_ends_with?: InputMaybe<Scalars['String']['input']>;
  label_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  label_i?: InputMaybe<Scalars['String']['input']>;
  label_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  label_not?: InputMaybe<Scalars['String']['input']>;
  label_not_contains?: InputMaybe<Scalars['String']['input']>;
  label_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  label_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  label_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  label_not_i?: InputMaybe<Scalars['String']['input']>;
  label_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  label_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  label_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  label_starts_with?: InputMaybe<Scalars['String']['input']>;
  label_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  newId?: InputMaybe<Scalars['String']['input']>;
  newId_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  newId_not?: InputMaybe<Scalars['String']['input']>;
  newId_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  pinHash?: InputMaybe<Scalars['String']['input']>;
  pinHash_contains?: InputMaybe<Scalars['String']['input']>;
  pinHash_contains_i?: InputMaybe<Scalars['String']['input']>;
  pinHash_ends_with?: InputMaybe<Scalars['String']['input']>;
  pinHash_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  pinHash_i?: InputMaybe<Scalars['String']['input']>;
  pinHash_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  pinHash_not?: InputMaybe<Scalars['String']['input']>;
  pinHash_not_contains?: InputMaybe<Scalars['String']['input']>;
  pinHash_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  pinHash_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  pinHash_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  pinHash_not_i?: InputMaybe<Scalars['String']['input']>;
  pinHash_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  pinHash_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  pinHash_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  pinHash_starts_with?: InputMaybe<Scalars['String']['input']>;
  pinHash_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  sender?: InputMaybe<SenderFieldInput>;
  sender_in?: InputMaybe<Array<InputMaybe<SenderFieldInput>>>;
  sender_not?: InputMaybe<SenderFieldInput>;
  sender_not_in?: InputMaybe<Array<InputMaybe<SenderFieldInput>>>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_gt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_gte?: InputMaybe<Scalars['String']['input']>;
  updatedAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedAt_lt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_lte?: InputMaybe<Scalars['String']['input']>;
  updatedAt_not?: InputMaybe<Scalars['String']['input']>;
  updatedAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedBy?: InputMaybe<UserWhereInput>;
  updatedBy_is_null?: InputMaybe<Scalars['Boolean']['input']>;
  v?: InputMaybe<Scalars['Int']['input']>;
  v_gt?: InputMaybe<Scalars['Int']['input']>;
  v_gte?: InputMaybe<Scalars['Int']['input']>;
  v_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  v_lt?: InputMaybe<Scalars['Int']['input']>;
  v_lte?: InputMaybe<Scalars['Int']['input']>;
  v_not?: InputMaybe<Scalars['Int']['input']>;
  v_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
};

export type GuardPinWhereUniqueInput = {
  id: Scalars['ID']['input'];
};

export type GuardPinsCreateInput = {
  data?: InputMaybe<GuardPinCreateInput>;
};

export type GuardPinsUpdateInput = {
  data?: InputMaybe<GuardPinUpdateInput>;
  id: Scalars['ID']['input'];
};

/**  A person visitors come to see: a resident of a flat, or an employee of a department  */
export type Host = {
  __typename?: 'Host';
  /**
   * This virtual field will be resolved in one of the following ways (in this order):
   *  1. Execution of 'labelResolver' set on the Host List config, or
   *  2. As an alias to the field set on 'labelField' in the Host List config, or
   *  3. As an alias to a 'name' field on the Host List (if one exists), or
   *  4. As an alias to the 'id' field on the Host List.
   */
  _label_?: Maybe<Scalars['String']['output']>;
  /**  Condo user behind this host (society)  */
  condoUserId?: Maybe<Scalars['ID']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  /**  Identifies a user, which has created this record. It is a technical connection, that can represent real users, as well as automated systems (bots, scripts). This field should not participate in business logic.  */
  createdBy?: Maybe<User>;
  deletedAt?: Maybe<Scalars['String']['output']>;
  /**  Data structure Version  */
  dv?: Maybe<Scalars['Int']['output']>;
  /**  Order in the escalation chain: 1 is asked first  */
  escalationOrder?: Maybe<Scalars['Int']['output']>;
  /**  Flat or department  */
  hostLocation?: Maybe<HostLocation>;
  id: Scalars['ID']['output'];
  /**  Factory: department head, asked when the employee does not answer  */
  isLocationHead?: Maybe<Scalars['Boolean']['output']>;
  /**  Full name  */
  name?: Maybe<Scalars['String']['output']>;
  newId?: Maybe<Scalars['String']['output']>;
  /**  Phone in E.164. Guards never read it; they get it from hostsForLocation once a visit escalates  */
  phone?: Maybe<Scalars['String']['output']>;
  /**  Whether this host is asked to approve visitors  */
  receivesApprovals?: Maybe<Scalars['Boolean']['output']>;
  /**  Client-side device identification used for the anti-fraud detection. Example `{ "dv":1, "fingerprint":"VaxSw2aXZa"}`. Where the `fingerprint` should be the same for the same devices and it's not linked to the user ID. It's the device ID like browser / mobile application / remote system  */
  sender?: Maybe<SenderField>;
  /**  Site of the host  */
  site?: Maybe<Site>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  /**  Identifies a user, which has updated this record. It is a technical connection, that can represent real users, as well as automated systems (bots, scripts). This field should not participate in business logic.  */
  updatedBy?: Maybe<User>;
  /**  Gate user account of the host (null for hosts imported from an HR list who never signed in)  */
  user?: Maybe<User>;
  v?: Maybe<Scalars['Int']['output']>;
};

export type HostContact = {
  __typename?: 'HostContact';
  escalationOrder: Scalars['Int']['output'];
  id: Scalars['ID']['output'];
  isLocationHead: Scalars['Boolean']['output'];
  name: Scalars['String']['output'];
  phone?: Maybe<Scalars['String']['output']>;
  receivesApprovals: Scalars['Boolean']['output'];
};

export type HostCreateInput = {
  condoUserId?: InputMaybe<Scalars['ID']['input']>;
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdBy?: InputMaybe<UserRelateToOneInput>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  escalationOrder?: InputMaybe<Scalars['Int']['input']>;
  hostLocation?: InputMaybe<HostLocationRelateToOneInput>;
  isLocationHead?: InputMaybe<Scalars['Boolean']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  newId?: InputMaybe<Scalars['String']['input']>;
  phone?: InputMaybe<Scalars['String']['input']>;
  receivesApprovals?: InputMaybe<Scalars['Boolean']['input']>;
  sender?: InputMaybe<SenderFieldInput>;
  site?: InputMaybe<SiteRelateToOneInput>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<UserRelateToOneInput>;
  user?: InputMaybe<UserRelateToOneInput>;
  v?: InputMaybe<Scalars['Int']['input']>;
};

/**  A keystone list  */
export type HostHistoryRecord = {
  __typename?: 'HostHistoryRecord';
  /**
   * This virtual field will be resolved in one of the following ways (in this order):
   *  1. Execution of 'labelResolver' set on the HostHistoryRecord List config, or
   *  2. As an alias to the field set on 'labelField' in the HostHistoryRecord List config, or
   *  3. As an alias to a 'name' field on the HostHistoryRecord List (if one exists), or
   *  4. As an alias to the 'id' field on the HostHistoryRecord List.
   */
  _label_?: Maybe<Scalars['String']['output']>;
  condoUserId?: Maybe<Scalars['ID']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  deletedAt?: Maybe<Scalars['String']['output']>;
  dv?: Maybe<Scalars['Int']['output']>;
  escalationOrder?: Maybe<Scalars['Int']['output']>;
  history_action?: Maybe<HostHistoryRecordHistoryActionType>;
  history_date?: Maybe<Scalars['String']['output']>;
  history_id?: Maybe<Scalars['String']['output']>;
  hostLocation?: Maybe<Scalars['String']['output']>;
  id: Scalars['ID']['output'];
  isLocationHead?: Maybe<Scalars['Boolean']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  newId?: Maybe<Scalars['JSON']['output']>;
  phone?: Maybe<Scalars['String']['output']>;
  receivesApprovals?: Maybe<Scalars['Boolean']['output']>;
  sender?: Maybe<Scalars['JSON']['output']>;
  site?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  user?: Maybe<Scalars['String']['output']>;
  v?: Maybe<Scalars['Int']['output']>;
};

export type HostHistoryRecordCreateInput = {
  condoUserId?: InputMaybe<Scalars['ID']['input']>;
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdBy?: InputMaybe<Scalars['String']['input']>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  escalationOrder?: InputMaybe<Scalars['Int']['input']>;
  history_action?: InputMaybe<HostHistoryRecordHistoryActionType>;
  history_date?: InputMaybe<Scalars['String']['input']>;
  history_id?: InputMaybe<Scalars['String']['input']>;
  hostLocation?: InputMaybe<Scalars['String']['input']>;
  isLocationHead?: InputMaybe<Scalars['Boolean']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  newId?: InputMaybe<Scalars['JSON']['input']>;
  phone?: InputMaybe<Scalars['String']['input']>;
  receivesApprovals?: InputMaybe<Scalars['Boolean']['input']>;
  sender?: InputMaybe<Scalars['JSON']['input']>;
  site?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<Scalars['String']['input']>;
  user?: InputMaybe<Scalars['String']['input']>;
  v?: InputMaybe<Scalars['Int']['input']>;
};

export enum HostHistoryRecordHistoryActionType {
  C = 'c',
  D = 'd',
  U = 'u'
}

export type HostHistoryRecordUpdateInput = {
  condoUserId?: InputMaybe<Scalars['ID']['input']>;
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdBy?: InputMaybe<Scalars['String']['input']>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  escalationOrder?: InputMaybe<Scalars['Int']['input']>;
  history_action?: InputMaybe<HostHistoryRecordHistoryActionType>;
  history_date?: InputMaybe<Scalars['String']['input']>;
  history_id?: InputMaybe<Scalars['String']['input']>;
  hostLocation?: InputMaybe<Scalars['String']['input']>;
  isLocationHead?: InputMaybe<Scalars['Boolean']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  newId?: InputMaybe<Scalars['JSON']['input']>;
  phone?: InputMaybe<Scalars['String']['input']>;
  receivesApprovals?: InputMaybe<Scalars['Boolean']['input']>;
  sender?: InputMaybe<Scalars['JSON']['input']>;
  site?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<Scalars['String']['input']>;
  user?: InputMaybe<Scalars['String']['input']>;
  v?: InputMaybe<Scalars['Int']['input']>;
};

export type HostHistoryRecordWhereInput = {
  AND?: InputMaybe<Array<InputMaybe<HostHistoryRecordWhereInput>>>;
  OR?: InputMaybe<Array<InputMaybe<HostHistoryRecordWhereInput>>>;
  condoUserId?: InputMaybe<Scalars['ID']['input']>;
  condoUserId_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  condoUserId_not?: InputMaybe<Scalars['ID']['input']>;
  condoUserId_not_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdAt_gt?: InputMaybe<Scalars['String']['input']>;
  createdAt_gte?: InputMaybe<Scalars['String']['input']>;
  createdAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdAt_lt?: InputMaybe<Scalars['String']['input']>;
  createdAt_lte?: InputMaybe<Scalars['String']['input']>;
  createdAt_not?: InputMaybe<Scalars['String']['input']>;
  createdAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdBy?: InputMaybe<Scalars['String']['input']>;
  createdBy_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdBy_not?: InputMaybe<Scalars['String']['input']>;
  createdBy_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_gt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_gte?: InputMaybe<Scalars['String']['input']>;
  deletedAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  deletedAt_lt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_lte?: InputMaybe<Scalars['String']['input']>;
  deletedAt_not?: InputMaybe<Scalars['String']['input']>;
  deletedAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  dv_gt?: InputMaybe<Scalars['Int']['input']>;
  dv_gte?: InputMaybe<Scalars['Int']['input']>;
  dv_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  dv_lt?: InputMaybe<Scalars['Int']['input']>;
  dv_lte?: InputMaybe<Scalars['Int']['input']>;
  dv_not?: InputMaybe<Scalars['Int']['input']>;
  dv_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  escalationOrder?: InputMaybe<Scalars['Int']['input']>;
  escalationOrder_gt?: InputMaybe<Scalars['Int']['input']>;
  escalationOrder_gte?: InputMaybe<Scalars['Int']['input']>;
  escalationOrder_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  escalationOrder_lt?: InputMaybe<Scalars['Int']['input']>;
  escalationOrder_lte?: InputMaybe<Scalars['Int']['input']>;
  escalationOrder_not?: InputMaybe<Scalars['Int']['input']>;
  escalationOrder_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  history_action?: InputMaybe<HostHistoryRecordHistoryActionType>;
  history_action_in?: InputMaybe<Array<InputMaybe<HostHistoryRecordHistoryActionType>>>;
  history_action_not?: InputMaybe<HostHistoryRecordHistoryActionType>;
  history_action_not_in?: InputMaybe<Array<InputMaybe<HostHistoryRecordHistoryActionType>>>;
  history_date?: InputMaybe<Scalars['String']['input']>;
  history_date_gt?: InputMaybe<Scalars['String']['input']>;
  history_date_gte?: InputMaybe<Scalars['String']['input']>;
  history_date_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  history_date_lt?: InputMaybe<Scalars['String']['input']>;
  history_date_lte?: InputMaybe<Scalars['String']['input']>;
  history_date_not?: InputMaybe<Scalars['String']['input']>;
  history_date_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  history_id?: InputMaybe<Scalars['String']['input']>;
  history_id_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  history_id_not?: InputMaybe<Scalars['String']['input']>;
  history_id_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  hostLocation?: InputMaybe<Scalars['String']['input']>;
  hostLocation_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  hostLocation_not?: InputMaybe<Scalars['String']['input']>;
  hostLocation_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  id?: InputMaybe<Scalars['ID']['input']>;
  id_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  id_not?: InputMaybe<Scalars['ID']['input']>;
  id_not_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  isLocationHead?: InputMaybe<Scalars['Boolean']['input']>;
  isLocationHead_not?: InputMaybe<Scalars['Boolean']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  name_contains?: InputMaybe<Scalars['String']['input']>;
  name_contains_i?: InputMaybe<Scalars['String']['input']>;
  name_ends_with?: InputMaybe<Scalars['String']['input']>;
  name_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  name_i?: InputMaybe<Scalars['String']['input']>;
  name_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  name_not?: InputMaybe<Scalars['String']['input']>;
  name_not_contains?: InputMaybe<Scalars['String']['input']>;
  name_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  name_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  name_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  name_not_i?: InputMaybe<Scalars['String']['input']>;
  name_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  name_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  name_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  name_starts_with?: InputMaybe<Scalars['String']['input']>;
  name_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  newId?: InputMaybe<Scalars['JSON']['input']>;
  newId_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  newId_not?: InputMaybe<Scalars['JSON']['input']>;
  newId_not_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  phone?: InputMaybe<Scalars['String']['input']>;
  phone_contains?: InputMaybe<Scalars['String']['input']>;
  phone_contains_i?: InputMaybe<Scalars['String']['input']>;
  phone_ends_with?: InputMaybe<Scalars['String']['input']>;
  phone_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  phone_i?: InputMaybe<Scalars['String']['input']>;
  phone_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  phone_not?: InputMaybe<Scalars['String']['input']>;
  phone_not_contains?: InputMaybe<Scalars['String']['input']>;
  phone_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  phone_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  phone_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  phone_not_i?: InputMaybe<Scalars['String']['input']>;
  phone_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  phone_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  phone_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  phone_starts_with?: InputMaybe<Scalars['String']['input']>;
  phone_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  receivesApprovals?: InputMaybe<Scalars['Boolean']['input']>;
  receivesApprovals_not?: InputMaybe<Scalars['Boolean']['input']>;
  sender?: InputMaybe<Scalars['JSON']['input']>;
  sender_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  sender_not?: InputMaybe<Scalars['JSON']['input']>;
  sender_not_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  site?: InputMaybe<Scalars['String']['input']>;
  site_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  site_not?: InputMaybe<Scalars['String']['input']>;
  site_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_gt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_gte?: InputMaybe<Scalars['String']['input']>;
  updatedAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedAt_lt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_lte?: InputMaybe<Scalars['String']['input']>;
  updatedAt_not?: InputMaybe<Scalars['String']['input']>;
  updatedAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedBy?: InputMaybe<Scalars['String']['input']>;
  updatedBy_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedBy_not?: InputMaybe<Scalars['String']['input']>;
  updatedBy_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  user?: InputMaybe<Scalars['String']['input']>;
  user_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  user_not?: InputMaybe<Scalars['String']['input']>;
  user_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  v?: InputMaybe<Scalars['Int']['input']>;
  v_gt?: InputMaybe<Scalars['Int']['input']>;
  v_gte?: InputMaybe<Scalars['Int']['input']>;
  v_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  v_lt?: InputMaybe<Scalars['Int']['input']>;
  v_lte?: InputMaybe<Scalars['Int']['input']>;
  v_not?: InputMaybe<Scalars['Int']['input']>;
  v_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
};

export type HostHistoryRecordWhereUniqueInput = {
  id: Scalars['ID']['input'];
};

export type HostHistoryRecordsCreateInput = {
  data?: InputMaybe<HostHistoryRecordCreateInput>;
};

export type HostHistoryRecordsUpdateInput = {
  data?: InputMaybe<HostHistoryRecordUpdateInput>;
  id: Scalars['ID']['input'];
};

/**  Where a host is: a flat in a society, a department in a factory  */
export type HostLocation = {
  __typename?: 'HostLocation';
  /**
   * This virtual field will be resolved in one of the following ways (in this order):
   *  1. Execution of 'labelResolver' set on the HostLocation List config, or
   *  2. As an alias to the field set on 'labelField' in the HostLocation List config, or
   *  3. As an alias to a 'name' field on the HostLocation List (if one exists), or
   *  4. As an alias to the 'id' field on the HostLocation List.
   */
  _label_?: Maybe<Scalars['String']['output']>;
  /**  Society: Condo property of the unit  */
  condoPropertyId?: Maybe<Scalars['ID']['output']>;
  /**  Society: Condo unit name  */
  condoUnitName?: Maybe<Scalars['String']['output']>;
  /**  Society: Condo unit type (flat, parking, ...)  */
  condoUnitType?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  /**  Identifies a user, which has created this record. It is a technical connection, that can represent real users, as well as automated systems (bots, scripts). This field should not participate in business logic.  */
  createdBy?: Maybe<User>;
  deletedAt?: Maybe<Scalars['String']['output']>;
  /**  Data structure Version  */
  dv?: Maybe<Scalars['Int']['output']>;
  id: Scalars['ID']['output'];
  /**  Display name, e.g. "A-101" or "Quality department"  */
  name?: Maybe<Scalars['String']['output']>;
  newId?: Maybe<Scalars['String']['output']>;
  /**  Client-side device identification used for the anti-fraud detection. Example `{ "dv":1, "fingerprint":"VaxSw2aXZa"}`. Where the `fingerprint` should be the same for the same devices and it's not linked to the user ID. It's the device ID like browser / mobile application / remote system  */
  sender?: Maybe<SenderField>;
  /**  Site this location is in  */
  site?: Maybe<Site>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  /**  Identifies a user, which has updated this record. It is a technical connection, that can represent real users, as well as automated systems (bots, scripts). This field should not participate in business logic.  */
  updatedBy?: Maybe<User>;
  v?: Maybe<Scalars['Int']['output']>;
};

export type HostLocationCreateInput = {
  condoPropertyId?: InputMaybe<Scalars['ID']['input']>;
  condoUnitName?: InputMaybe<Scalars['String']['input']>;
  condoUnitType?: InputMaybe<Scalars['String']['input']>;
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdBy?: InputMaybe<UserRelateToOneInput>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  newId?: InputMaybe<Scalars['String']['input']>;
  sender?: InputMaybe<SenderFieldInput>;
  site?: InputMaybe<SiteRelateToOneInput>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<UserRelateToOneInput>;
  v?: InputMaybe<Scalars['Int']['input']>;
};

/**  A keystone list  */
export type HostLocationHistoryRecord = {
  __typename?: 'HostLocationHistoryRecord';
  /**
   * This virtual field will be resolved in one of the following ways (in this order):
   *  1. Execution of 'labelResolver' set on the HostLocationHistoryRecord List config, or
   *  2. As an alias to the field set on 'labelField' in the HostLocationHistoryRecord List config, or
   *  3. As an alias to a 'name' field on the HostLocationHistoryRecord List (if one exists), or
   *  4. As an alias to the 'id' field on the HostLocationHistoryRecord List.
   */
  _label_?: Maybe<Scalars['String']['output']>;
  condoPropertyId?: Maybe<Scalars['ID']['output']>;
  condoUnitName?: Maybe<Scalars['String']['output']>;
  condoUnitType?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  deletedAt?: Maybe<Scalars['String']['output']>;
  dv?: Maybe<Scalars['Int']['output']>;
  history_action?: Maybe<HostLocationHistoryRecordHistoryActionType>;
  history_date?: Maybe<Scalars['String']['output']>;
  history_id?: Maybe<Scalars['String']['output']>;
  id: Scalars['ID']['output'];
  name?: Maybe<Scalars['String']['output']>;
  newId?: Maybe<Scalars['JSON']['output']>;
  sender?: Maybe<Scalars['JSON']['output']>;
  site?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  v?: Maybe<Scalars['Int']['output']>;
};

export type HostLocationHistoryRecordCreateInput = {
  condoPropertyId?: InputMaybe<Scalars['ID']['input']>;
  condoUnitName?: InputMaybe<Scalars['String']['input']>;
  condoUnitType?: InputMaybe<Scalars['String']['input']>;
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdBy?: InputMaybe<Scalars['String']['input']>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  history_action?: InputMaybe<HostLocationHistoryRecordHistoryActionType>;
  history_date?: InputMaybe<Scalars['String']['input']>;
  history_id?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  newId?: InputMaybe<Scalars['JSON']['input']>;
  sender?: InputMaybe<Scalars['JSON']['input']>;
  site?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<Scalars['String']['input']>;
  v?: InputMaybe<Scalars['Int']['input']>;
};

export enum HostLocationHistoryRecordHistoryActionType {
  C = 'c',
  D = 'd',
  U = 'u'
}

export type HostLocationHistoryRecordUpdateInput = {
  condoPropertyId?: InputMaybe<Scalars['ID']['input']>;
  condoUnitName?: InputMaybe<Scalars['String']['input']>;
  condoUnitType?: InputMaybe<Scalars['String']['input']>;
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdBy?: InputMaybe<Scalars['String']['input']>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  history_action?: InputMaybe<HostLocationHistoryRecordHistoryActionType>;
  history_date?: InputMaybe<Scalars['String']['input']>;
  history_id?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  newId?: InputMaybe<Scalars['JSON']['input']>;
  sender?: InputMaybe<Scalars['JSON']['input']>;
  site?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<Scalars['String']['input']>;
  v?: InputMaybe<Scalars['Int']['input']>;
};

export type HostLocationHistoryRecordWhereInput = {
  AND?: InputMaybe<Array<InputMaybe<HostLocationHistoryRecordWhereInput>>>;
  OR?: InputMaybe<Array<InputMaybe<HostLocationHistoryRecordWhereInput>>>;
  condoPropertyId?: InputMaybe<Scalars['ID']['input']>;
  condoPropertyId_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  condoPropertyId_not?: InputMaybe<Scalars['ID']['input']>;
  condoPropertyId_not_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  condoUnitName?: InputMaybe<Scalars['String']['input']>;
  condoUnitName_contains?: InputMaybe<Scalars['String']['input']>;
  condoUnitName_contains_i?: InputMaybe<Scalars['String']['input']>;
  condoUnitName_ends_with?: InputMaybe<Scalars['String']['input']>;
  condoUnitName_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  condoUnitName_i?: InputMaybe<Scalars['String']['input']>;
  condoUnitName_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  condoUnitName_not?: InputMaybe<Scalars['String']['input']>;
  condoUnitName_not_contains?: InputMaybe<Scalars['String']['input']>;
  condoUnitName_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  condoUnitName_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  condoUnitName_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  condoUnitName_not_i?: InputMaybe<Scalars['String']['input']>;
  condoUnitName_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  condoUnitName_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  condoUnitName_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  condoUnitName_starts_with?: InputMaybe<Scalars['String']['input']>;
  condoUnitName_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  condoUnitType?: InputMaybe<Scalars['String']['input']>;
  condoUnitType_contains?: InputMaybe<Scalars['String']['input']>;
  condoUnitType_contains_i?: InputMaybe<Scalars['String']['input']>;
  condoUnitType_ends_with?: InputMaybe<Scalars['String']['input']>;
  condoUnitType_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  condoUnitType_i?: InputMaybe<Scalars['String']['input']>;
  condoUnitType_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  condoUnitType_not?: InputMaybe<Scalars['String']['input']>;
  condoUnitType_not_contains?: InputMaybe<Scalars['String']['input']>;
  condoUnitType_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  condoUnitType_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  condoUnitType_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  condoUnitType_not_i?: InputMaybe<Scalars['String']['input']>;
  condoUnitType_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  condoUnitType_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  condoUnitType_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  condoUnitType_starts_with?: InputMaybe<Scalars['String']['input']>;
  condoUnitType_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdAt_gt?: InputMaybe<Scalars['String']['input']>;
  createdAt_gte?: InputMaybe<Scalars['String']['input']>;
  createdAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdAt_lt?: InputMaybe<Scalars['String']['input']>;
  createdAt_lte?: InputMaybe<Scalars['String']['input']>;
  createdAt_not?: InputMaybe<Scalars['String']['input']>;
  createdAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdBy?: InputMaybe<Scalars['String']['input']>;
  createdBy_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdBy_not?: InputMaybe<Scalars['String']['input']>;
  createdBy_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_gt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_gte?: InputMaybe<Scalars['String']['input']>;
  deletedAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  deletedAt_lt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_lte?: InputMaybe<Scalars['String']['input']>;
  deletedAt_not?: InputMaybe<Scalars['String']['input']>;
  deletedAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  dv_gt?: InputMaybe<Scalars['Int']['input']>;
  dv_gte?: InputMaybe<Scalars['Int']['input']>;
  dv_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  dv_lt?: InputMaybe<Scalars['Int']['input']>;
  dv_lte?: InputMaybe<Scalars['Int']['input']>;
  dv_not?: InputMaybe<Scalars['Int']['input']>;
  dv_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  history_action?: InputMaybe<HostLocationHistoryRecordHistoryActionType>;
  history_action_in?: InputMaybe<Array<InputMaybe<HostLocationHistoryRecordHistoryActionType>>>;
  history_action_not?: InputMaybe<HostLocationHistoryRecordHistoryActionType>;
  history_action_not_in?: InputMaybe<Array<InputMaybe<HostLocationHistoryRecordHistoryActionType>>>;
  history_date?: InputMaybe<Scalars['String']['input']>;
  history_date_gt?: InputMaybe<Scalars['String']['input']>;
  history_date_gte?: InputMaybe<Scalars['String']['input']>;
  history_date_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  history_date_lt?: InputMaybe<Scalars['String']['input']>;
  history_date_lte?: InputMaybe<Scalars['String']['input']>;
  history_date_not?: InputMaybe<Scalars['String']['input']>;
  history_date_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  history_id?: InputMaybe<Scalars['String']['input']>;
  history_id_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  history_id_not?: InputMaybe<Scalars['String']['input']>;
  history_id_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  id?: InputMaybe<Scalars['ID']['input']>;
  id_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  id_not?: InputMaybe<Scalars['ID']['input']>;
  id_not_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  name?: InputMaybe<Scalars['String']['input']>;
  name_contains?: InputMaybe<Scalars['String']['input']>;
  name_contains_i?: InputMaybe<Scalars['String']['input']>;
  name_ends_with?: InputMaybe<Scalars['String']['input']>;
  name_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  name_i?: InputMaybe<Scalars['String']['input']>;
  name_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  name_not?: InputMaybe<Scalars['String']['input']>;
  name_not_contains?: InputMaybe<Scalars['String']['input']>;
  name_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  name_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  name_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  name_not_i?: InputMaybe<Scalars['String']['input']>;
  name_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  name_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  name_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  name_starts_with?: InputMaybe<Scalars['String']['input']>;
  name_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  newId?: InputMaybe<Scalars['JSON']['input']>;
  newId_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  newId_not?: InputMaybe<Scalars['JSON']['input']>;
  newId_not_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  sender?: InputMaybe<Scalars['JSON']['input']>;
  sender_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  sender_not?: InputMaybe<Scalars['JSON']['input']>;
  sender_not_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  site?: InputMaybe<Scalars['String']['input']>;
  site_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  site_not?: InputMaybe<Scalars['String']['input']>;
  site_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_gt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_gte?: InputMaybe<Scalars['String']['input']>;
  updatedAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedAt_lt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_lte?: InputMaybe<Scalars['String']['input']>;
  updatedAt_not?: InputMaybe<Scalars['String']['input']>;
  updatedAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedBy?: InputMaybe<Scalars['String']['input']>;
  updatedBy_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedBy_not?: InputMaybe<Scalars['String']['input']>;
  updatedBy_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  v?: InputMaybe<Scalars['Int']['input']>;
  v_gt?: InputMaybe<Scalars['Int']['input']>;
  v_gte?: InputMaybe<Scalars['Int']['input']>;
  v_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  v_lt?: InputMaybe<Scalars['Int']['input']>;
  v_lte?: InputMaybe<Scalars['Int']['input']>;
  v_not?: InputMaybe<Scalars['Int']['input']>;
  v_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
};

export type HostLocationHistoryRecordWhereUniqueInput = {
  id: Scalars['ID']['input'];
};

export type HostLocationHistoryRecordsCreateInput = {
  data?: InputMaybe<HostLocationHistoryRecordCreateInput>;
};

export type HostLocationHistoryRecordsUpdateInput = {
  data?: InputMaybe<HostLocationHistoryRecordUpdateInput>;
  id: Scalars['ID']['input'];
};

export type HostLocationRelateToManyInput = {
  connect?: InputMaybe<Array<InputMaybe<HostLocationWhereUniqueInput>>>;
  create?: InputMaybe<Array<InputMaybe<HostLocationCreateInput>>>;
  disconnect?: InputMaybe<Array<InputMaybe<HostLocationWhereUniqueInput>>>;
  disconnectAll?: InputMaybe<Scalars['Boolean']['input']>;
};

export type HostLocationRelateToOneInput = {
  connect?: InputMaybe<HostLocationWhereUniqueInput>;
  create?: InputMaybe<HostLocationCreateInput>;
  disconnect?: InputMaybe<HostLocationWhereUniqueInput>;
  disconnectAll?: InputMaybe<Scalars['Boolean']['input']>;
};

export type HostLocationUpdateInput = {
  condoPropertyId?: InputMaybe<Scalars['ID']['input']>;
  condoUnitName?: InputMaybe<Scalars['String']['input']>;
  condoUnitType?: InputMaybe<Scalars['String']['input']>;
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdBy?: InputMaybe<UserRelateToOneInput>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  newId?: InputMaybe<Scalars['String']['input']>;
  sender?: InputMaybe<SenderFieldInput>;
  site?: InputMaybe<SiteRelateToOneInput>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<UserRelateToOneInput>;
  v?: InputMaybe<Scalars['Int']['input']>;
};

export type HostLocationWhereInput = {
  AND?: InputMaybe<Array<InputMaybe<HostLocationWhereInput>>>;
  OR?: InputMaybe<Array<InputMaybe<HostLocationWhereInput>>>;
  condoPropertyId?: InputMaybe<Scalars['ID']['input']>;
  condoPropertyId_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  condoPropertyId_not?: InputMaybe<Scalars['ID']['input']>;
  condoPropertyId_not_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  condoUnitName?: InputMaybe<Scalars['String']['input']>;
  condoUnitName_contains?: InputMaybe<Scalars['String']['input']>;
  condoUnitName_contains_i?: InputMaybe<Scalars['String']['input']>;
  condoUnitName_ends_with?: InputMaybe<Scalars['String']['input']>;
  condoUnitName_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  condoUnitName_i?: InputMaybe<Scalars['String']['input']>;
  condoUnitName_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  condoUnitName_not?: InputMaybe<Scalars['String']['input']>;
  condoUnitName_not_contains?: InputMaybe<Scalars['String']['input']>;
  condoUnitName_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  condoUnitName_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  condoUnitName_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  condoUnitName_not_i?: InputMaybe<Scalars['String']['input']>;
  condoUnitName_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  condoUnitName_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  condoUnitName_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  condoUnitName_starts_with?: InputMaybe<Scalars['String']['input']>;
  condoUnitName_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  condoUnitType?: InputMaybe<Scalars['String']['input']>;
  condoUnitType_contains?: InputMaybe<Scalars['String']['input']>;
  condoUnitType_contains_i?: InputMaybe<Scalars['String']['input']>;
  condoUnitType_ends_with?: InputMaybe<Scalars['String']['input']>;
  condoUnitType_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  condoUnitType_i?: InputMaybe<Scalars['String']['input']>;
  condoUnitType_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  condoUnitType_not?: InputMaybe<Scalars['String']['input']>;
  condoUnitType_not_contains?: InputMaybe<Scalars['String']['input']>;
  condoUnitType_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  condoUnitType_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  condoUnitType_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  condoUnitType_not_i?: InputMaybe<Scalars['String']['input']>;
  condoUnitType_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  condoUnitType_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  condoUnitType_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  condoUnitType_starts_with?: InputMaybe<Scalars['String']['input']>;
  condoUnitType_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdAt_gt?: InputMaybe<Scalars['String']['input']>;
  createdAt_gte?: InputMaybe<Scalars['String']['input']>;
  createdAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdAt_lt?: InputMaybe<Scalars['String']['input']>;
  createdAt_lte?: InputMaybe<Scalars['String']['input']>;
  createdAt_not?: InputMaybe<Scalars['String']['input']>;
  createdAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdBy?: InputMaybe<UserWhereInput>;
  createdBy_is_null?: InputMaybe<Scalars['Boolean']['input']>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_gt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_gte?: InputMaybe<Scalars['String']['input']>;
  deletedAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  deletedAt_lt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_lte?: InputMaybe<Scalars['String']['input']>;
  deletedAt_not?: InputMaybe<Scalars['String']['input']>;
  deletedAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  dv_gt?: InputMaybe<Scalars['Int']['input']>;
  dv_gte?: InputMaybe<Scalars['Int']['input']>;
  dv_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  dv_lt?: InputMaybe<Scalars['Int']['input']>;
  dv_lte?: InputMaybe<Scalars['Int']['input']>;
  dv_not?: InputMaybe<Scalars['Int']['input']>;
  dv_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  id?: InputMaybe<Scalars['ID']['input']>;
  id_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  id_not?: InputMaybe<Scalars['ID']['input']>;
  id_not_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  name?: InputMaybe<Scalars['String']['input']>;
  name_contains?: InputMaybe<Scalars['String']['input']>;
  name_contains_i?: InputMaybe<Scalars['String']['input']>;
  name_ends_with?: InputMaybe<Scalars['String']['input']>;
  name_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  name_i?: InputMaybe<Scalars['String']['input']>;
  name_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  name_not?: InputMaybe<Scalars['String']['input']>;
  name_not_contains?: InputMaybe<Scalars['String']['input']>;
  name_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  name_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  name_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  name_not_i?: InputMaybe<Scalars['String']['input']>;
  name_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  name_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  name_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  name_starts_with?: InputMaybe<Scalars['String']['input']>;
  name_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  newId?: InputMaybe<Scalars['String']['input']>;
  newId_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  newId_not?: InputMaybe<Scalars['String']['input']>;
  newId_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  sender?: InputMaybe<SenderFieldInput>;
  sender_in?: InputMaybe<Array<InputMaybe<SenderFieldInput>>>;
  sender_not?: InputMaybe<SenderFieldInput>;
  sender_not_in?: InputMaybe<Array<InputMaybe<SenderFieldInput>>>;
  site?: InputMaybe<SiteWhereInput>;
  site_is_null?: InputMaybe<Scalars['Boolean']['input']>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_gt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_gte?: InputMaybe<Scalars['String']['input']>;
  updatedAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedAt_lt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_lte?: InputMaybe<Scalars['String']['input']>;
  updatedAt_not?: InputMaybe<Scalars['String']['input']>;
  updatedAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedBy?: InputMaybe<UserWhereInput>;
  updatedBy_is_null?: InputMaybe<Scalars['Boolean']['input']>;
  v?: InputMaybe<Scalars['Int']['input']>;
  v_gt?: InputMaybe<Scalars['Int']['input']>;
  v_gte?: InputMaybe<Scalars['Int']['input']>;
  v_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  v_lt?: InputMaybe<Scalars['Int']['input']>;
  v_lte?: InputMaybe<Scalars['Int']['input']>;
  v_not?: InputMaybe<Scalars['Int']['input']>;
  v_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
};

export type HostLocationWhereUniqueInput = {
  id: Scalars['ID']['input'];
};

export type HostLocationsCreateInput = {
  data?: InputMaybe<HostLocationCreateInput>;
};

export type HostLocationsUpdateInput = {
  data?: InputMaybe<HostLocationUpdateInput>;
  id: Scalars['ID']['input'];
};

export type HostRelateToOneInput = {
  connect?: InputMaybe<HostWhereUniqueInput>;
  create?: InputMaybe<HostCreateInput>;
  disconnect?: InputMaybe<HostWhereUniqueInput>;
  disconnectAll?: InputMaybe<Scalars['Boolean']['input']>;
};

export type HostUpdateInput = {
  condoUserId?: InputMaybe<Scalars['ID']['input']>;
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdBy?: InputMaybe<UserRelateToOneInput>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  escalationOrder?: InputMaybe<Scalars['Int']['input']>;
  hostLocation?: InputMaybe<HostLocationRelateToOneInput>;
  isLocationHead?: InputMaybe<Scalars['Boolean']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  newId?: InputMaybe<Scalars['String']['input']>;
  phone?: InputMaybe<Scalars['String']['input']>;
  receivesApprovals?: InputMaybe<Scalars['Boolean']['input']>;
  sender?: InputMaybe<SenderFieldInput>;
  site?: InputMaybe<SiteRelateToOneInput>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<UserRelateToOneInput>;
  user?: InputMaybe<UserRelateToOneInput>;
  v?: InputMaybe<Scalars['Int']['input']>;
};

export type HostWhereInput = {
  AND?: InputMaybe<Array<InputMaybe<HostWhereInput>>>;
  OR?: InputMaybe<Array<InputMaybe<HostWhereInput>>>;
  condoUserId?: InputMaybe<Scalars['ID']['input']>;
  condoUserId_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  condoUserId_not?: InputMaybe<Scalars['ID']['input']>;
  condoUserId_not_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdAt_gt?: InputMaybe<Scalars['String']['input']>;
  createdAt_gte?: InputMaybe<Scalars['String']['input']>;
  createdAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdAt_lt?: InputMaybe<Scalars['String']['input']>;
  createdAt_lte?: InputMaybe<Scalars['String']['input']>;
  createdAt_not?: InputMaybe<Scalars['String']['input']>;
  createdAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdBy?: InputMaybe<UserWhereInput>;
  createdBy_is_null?: InputMaybe<Scalars['Boolean']['input']>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_gt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_gte?: InputMaybe<Scalars['String']['input']>;
  deletedAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  deletedAt_lt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_lte?: InputMaybe<Scalars['String']['input']>;
  deletedAt_not?: InputMaybe<Scalars['String']['input']>;
  deletedAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  dv_gt?: InputMaybe<Scalars['Int']['input']>;
  dv_gte?: InputMaybe<Scalars['Int']['input']>;
  dv_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  dv_lt?: InputMaybe<Scalars['Int']['input']>;
  dv_lte?: InputMaybe<Scalars['Int']['input']>;
  dv_not?: InputMaybe<Scalars['Int']['input']>;
  dv_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  escalationOrder?: InputMaybe<Scalars['Int']['input']>;
  escalationOrder_gt?: InputMaybe<Scalars['Int']['input']>;
  escalationOrder_gte?: InputMaybe<Scalars['Int']['input']>;
  escalationOrder_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  escalationOrder_lt?: InputMaybe<Scalars['Int']['input']>;
  escalationOrder_lte?: InputMaybe<Scalars['Int']['input']>;
  escalationOrder_not?: InputMaybe<Scalars['Int']['input']>;
  escalationOrder_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  hostLocation?: InputMaybe<HostLocationWhereInput>;
  hostLocation_is_null?: InputMaybe<Scalars['Boolean']['input']>;
  id?: InputMaybe<Scalars['ID']['input']>;
  id_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  id_not?: InputMaybe<Scalars['ID']['input']>;
  id_not_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  isLocationHead?: InputMaybe<Scalars['Boolean']['input']>;
  isLocationHead_not?: InputMaybe<Scalars['Boolean']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  name_contains?: InputMaybe<Scalars['String']['input']>;
  name_contains_i?: InputMaybe<Scalars['String']['input']>;
  name_ends_with?: InputMaybe<Scalars['String']['input']>;
  name_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  name_i?: InputMaybe<Scalars['String']['input']>;
  name_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  name_not?: InputMaybe<Scalars['String']['input']>;
  name_not_contains?: InputMaybe<Scalars['String']['input']>;
  name_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  name_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  name_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  name_not_i?: InputMaybe<Scalars['String']['input']>;
  name_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  name_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  name_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  name_starts_with?: InputMaybe<Scalars['String']['input']>;
  name_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  newId?: InputMaybe<Scalars['String']['input']>;
  newId_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  newId_not?: InputMaybe<Scalars['String']['input']>;
  newId_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  phone?: InputMaybe<Scalars['String']['input']>;
  phone_contains?: InputMaybe<Scalars['String']['input']>;
  phone_contains_i?: InputMaybe<Scalars['String']['input']>;
  phone_ends_with?: InputMaybe<Scalars['String']['input']>;
  phone_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  phone_i?: InputMaybe<Scalars['String']['input']>;
  phone_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  phone_not?: InputMaybe<Scalars['String']['input']>;
  phone_not_contains?: InputMaybe<Scalars['String']['input']>;
  phone_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  phone_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  phone_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  phone_not_i?: InputMaybe<Scalars['String']['input']>;
  phone_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  phone_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  phone_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  phone_starts_with?: InputMaybe<Scalars['String']['input']>;
  phone_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  receivesApprovals?: InputMaybe<Scalars['Boolean']['input']>;
  receivesApprovals_not?: InputMaybe<Scalars['Boolean']['input']>;
  sender?: InputMaybe<SenderFieldInput>;
  sender_in?: InputMaybe<Array<InputMaybe<SenderFieldInput>>>;
  sender_not?: InputMaybe<SenderFieldInput>;
  sender_not_in?: InputMaybe<Array<InputMaybe<SenderFieldInput>>>;
  site?: InputMaybe<SiteWhereInput>;
  site_is_null?: InputMaybe<Scalars['Boolean']['input']>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_gt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_gte?: InputMaybe<Scalars['String']['input']>;
  updatedAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedAt_lt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_lte?: InputMaybe<Scalars['String']['input']>;
  updatedAt_not?: InputMaybe<Scalars['String']['input']>;
  updatedAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedBy?: InputMaybe<UserWhereInput>;
  updatedBy_is_null?: InputMaybe<Scalars['Boolean']['input']>;
  user?: InputMaybe<UserWhereInput>;
  user_is_null?: InputMaybe<Scalars['Boolean']['input']>;
  v?: InputMaybe<Scalars['Int']['input']>;
  v_gt?: InputMaybe<Scalars['Int']['input']>;
  v_gte?: InputMaybe<Scalars['Int']['input']>;
  v_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  v_lt?: InputMaybe<Scalars['Int']['input']>;
  v_lte?: InputMaybe<Scalars['Int']['input']>;
  v_not?: InputMaybe<Scalars['Int']['input']>;
  v_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
};

export type HostWhereUniqueInput = {
  id: Scalars['ID']['input'];
};

export type HostsCreateInput = {
  data?: InputMaybe<HostCreateInput>;
};

export type HostsUpdateInput = {
  data?: InputMaybe<HostUpdateInput>;
  id: Scalars['ID']['input'];
};

/**  An invitation to join a flat or department as a host. Accepted when the invited phone signs in (contract 2.1)  */
export type HouseholdInvite = {
  __typename?: 'HouseholdInvite';
  /**
   * This virtual field will be resolved in one of the following ways (in this order):
   *  1. Execution of 'labelResolver' set on the HouseholdInvite List config, or
   *  2. As an alias to the field set on 'labelField' in the HouseholdInvite List config, or
   *  3. As an alias to a 'name' field on the HouseholdInvite List (if one exists), or
   *  4. As an alias to the 'id' field on the HouseholdInvite List.
   */
  _label_?: Maybe<Scalars['String']['output']>;
  /**  When the invited person signed in and joined  */
  acceptedAt?: Maybe<Scalars['String']['output']>;
  /**  Host row created on acceptance  */
  acceptedHost?: Maybe<Host>;
  createdAt?: Maybe<Scalars['String']['output']>;
  /**  Identifies a user, which has created this record. It is a technical connection, that can represent real users, as well as automated systems (bots, scripts). This field should not participate in business logic.  */
  createdBy?: Maybe<User>;
  deletedAt?: Maybe<Scalars['String']['output']>;
  /**  Data structure Version  */
  dv?: Maybe<Scalars['Int']['output']>;
  /**  After this the invite can no longer be accepted  */
  expiresAt?: Maybe<Scalars['String']['output']>;
  /**  Flat or department the person is invited to  */
  hostLocation?: Maybe<HostLocation>;
  id: Scalars['ID']['output'];
  /**  Host who sent it (null when a site admin did)  */
  invitedBy?: Maybe<Host>;
  /**  Name given by the inviter  */
  invitedName?: Maybe<Scalars['String']['output']>;
  /**  Phone in E.164; matched against the Condo user's phone at sign-in  */
  invitedPhone?: Maybe<Scalars['String']['output']>;
  newId?: Maybe<Scalars['String']['output']>;
  /**  Whether the new member will be asked to approve visitors  */
  receivesApprovals?: Maybe<Scalars['Boolean']['output']>;
  /**  family, tenant, staff or other  */
  relation?: Maybe<HouseholdInviteRelationType>;
  /**  Client-side device identification used for the anti-fraud detection. Example `{ "dv":1, "fingerprint":"VaxSw2aXZa"}`. Where the `fingerprint` should be the same for the same devices and it's not linked to the user ID. It's the device ID like browser / mobile application / remote system  */
  sender?: Maybe<SenderField>;
  /**  Site of the location  */
  site?: Maybe<Site>;
  /**  pending, accepted, revoked or expired  */
  status?: Maybe<HouseholdInviteStatusType>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  /**  Identifies a user, which has updated this record. It is a technical connection, that can represent real users, as well as automated systems (bots, scripts). This field should not participate in business logic.  */
  updatedBy?: Maybe<User>;
  v?: Maybe<Scalars['Int']['output']>;
};

export type HouseholdInviteCreateInput = {
  acceptedAt?: InputMaybe<Scalars['String']['input']>;
  acceptedHost?: InputMaybe<HostRelateToOneInput>;
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdBy?: InputMaybe<UserRelateToOneInput>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  expiresAt?: InputMaybe<Scalars['String']['input']>;
  hostLocation?: InputMaybe<HostLocationRelateToOneInput>;
  invitedBy?: InputMaybe<HostRelateToOneInput>;
  invitedName?: InputMaybe<Scalars['String']['input']>;
  invitedPhone?: InputMaybe<Scalars['String']['input']>;
  newId?: InputMaybe<Scalars['String']['input']>;
  receivesApprovals?: InputMaybe<Scalars['Boolean']['input']>;
  relation?: InputMaybe<HouseholdInviteRelationType>;
  sender?: InputMaybe<SenderFieldInput>;
  site?: InputMaybe<SiteRelateToOneInput>;
  status?: InputMaybe<HouseholdInviteStatusType>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<UserRelateToOneInput>;
  v?: InputMaybe<Scalars['Int']['input']>;
};

/**  A keystone list  */
export type HouseholdInviteHistoryRecord = {
  __typename?: 'HouseholdInviteHistoryRecord';
  /**
   * This virtual field will be resolved in one of the following ways (in this order):
   *  1. Execution of 'labelResolver' set on the HouseholdInviteHistoryRecord List config, or
   *  2. As an alias to the field set on 'labelField' in the HouseholdInviteHistoryRecord List config, or
   *  3. As an alias to a 'name' field on the HouseholdInviteHistoryRecord List (if one exists), or
   *  4. As an alias to the 'id' field on the HouseholdInviteHistoryRecord List.
   */
  _label_?: Maybe<Scalars['String']['output']>;
  acceptedAt?: Maybe<Scalars['String']['output']>;
  acceptedHost?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  deletedAt?: Maybe<Scalars['String']['output']>;
  dv?: Maybe<Scalars['Int']['output']>;
  expiresAt?: Maybe<Scalars['String']['output']>;
  history_action?: Maybe<HouseholdInviteHistoryRecordHistoryActionType>;
  history_date?: Maybe<Scalars['String']['output']>;
  history_id?: Maybe<Scalars['String']['output']>;
  hostLocation?: Maybe<Scalars['String']['output']>;
  id: Scalars['ID']['output'];
  invitedBy?: Maybe<Scalars['String']['output']>;
  invitedName?: Maybe<Scalars['String']['output']>;
  invitedPhone?: Maybe<Scalars['String']['output']>;
  newId?: Maybe<Scalars['JSON']['output']>;
  receivesApprovals?: Maybe<Scalars['Boolean']['output']>;
  relation?: Maybe<Scalars['String']['output']>;
  sender?: Maybe<Scalars['JSON']['output']>;
  site?: Maybe<Scalars['String']['output']>;
  status?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  v?: Maybe<Scalars['Int']['output']>;
};

export type HouseholdInviteHistoryRecordCreateInput = {
  acceptedAt?: InputMaybe<Scalars['String']['input']>;
  acceptedHost?: InputMaybe<Scalars['String']['input']>;
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdBy?: InputMaybe<Scalars['String']['input']>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  expiresAt?: InputMaybe<Scalars['String']['input']>;
  history_action?: InputMaybe<HouseholdInviteHistoryRecordHistoryActionType>;
  history_date?: InputMaybe<Scalars['String']['input']>;
  history_id?: InputMaybe<Scalars['String']['input']>;
  hostLocation?: InputMaybe<Scalars['String']['input']>;
  invitedBy?: InputMaybe<Scalars['String']['input']>;
  invitedName?: InputMaybe<Scalars['String']['input']>;
  invitedPhone?: InputMaybe<Scalars['String']['input']>;
  newId?: InputMaybe<Scalars['JSON']['input']>;
  receivesApprovals?: InputMaybe<Scalars['Boolean']['input']>;
  relation?: InputMaybe<Scalars['String']['input']>;
  sender?: InputMaybe<Scalars['JSON']['input']>;
  site?: InputMaybe<Scalars['String']['input']>;
  status?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<Scalars['String']['input']>;
  v?: InputMaybe<Scalars['Int']['input']>;
};

export enum HouseholdInviteHistoryRecordHistoryActionType {
  C = 'c',
  D = 'd',
  U = 'u'
}

export type HouseholdInviteHistoryRecordUpdateInput = {
  acceptedAt?: InputMaybe<Scalars['String']['input']>;
  acceptedHost?: InputMaybe<Scalars['String']['input']>;
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdBy?: InputMaybe<Scalars['String']['input']>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  expiresAt?: InputMaybe<Scalars['String']['input']>;
  history_action?: InputMaybe<HouseholdInviteHistoryRecordHistoryActionType>;
  history_date?: InputMaybe<Scalars['String']['input']>;
  history_id?: InputMaybe<Scalars['String']['input']>;
  hostLocation?: InputMaybe<Scalars['String']['input']>;
  invitedBy?: InputMaybe<Scalars['String']['input']>;
  invitedName?: InputMaybe<Scalars['String']['input']>;
  invitedPhone?: InputMaybe<Scalars['String']['input']>;
  newId?: InputMaybe<Scalars['JSON']['input']>;
  receivesApprovals?: InputMaybe<Scalars['Boolean']['input']>;
  relation?: InputMaybe<Scalars['String']['input']>;
  sender?: InputMaybe<Scalars['JSON']['input']>;
  site?: InputMaybe<Scalars['String']['input']>;
  status?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<Scalars['String']['input']>;
  v?: InputMaybe<Scalars['Int']['input']>;
};

export type HouseholdInviteHistoryRecordWhereInput = {
  AND?: InputMaybe<Array<InputMaybe<HouseholdInviteHistoryRecordWhereInput>>>;
  OR?: InputMaybe<Array<InputMaybe<HouseholdInviteHistoryRecordWhereInput>>>;
  acceptedAt?: InputMaybe<Scalars['String']['input']>;
  acceptedAt_gt?: InputMaybe<Scalars['String']['input']>;
  acceptedAt_gte?: InputMaybe<Scalars['String']['input']>;
  acceptedAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  acceptedAt_lt?: InputMaybe<Scalars['String']['input']>;
  acceptedAt_lte?: InputMaybe<Scalars['String']['input']>;
  acceptedAt_not?: InputMaybe<Scalars['String']['input']>;
  acceptedAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  acceptedHost?: InputMaybe<Scalars['String']['input']>;
  acceptedHost_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  acceptedHost_not?: InputMaybe<Scalars['String']['input']>;
  acceptedHost_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdAt_gt?: InputMaybe<Scalars['String']['input']>;
  createdAt_gte?: InputMaybe<Scalars['String']['input']>;
  createdAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdAt_lt?: InputMaybe<Scalars['String']['input']>;
  createdAt_lte?: InputMaybe<Scalars['String']['input']>;
  createdAt_not?: InputMaybe<Scalars['String']['input']>;
  createdAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdBy?: InputMaybe<Scalars['String']['input']>;
  createdBy_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdBy_not?: InputMaybe<Scalars['String']['input']>;
  createdBy_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_gt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_gte?: InputMaybe<Scalars['String']['input']>;
  deletedAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  deletedAt_lt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_lte?: InputMaybe<Scalars['String']['input']>;
  deletedAt_not?: InputMaybe<Scalars['String']['input']>;
  deletedAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  dv_gt?: InputMaybe<Scalars['Int']['input']>;
  dv_gte?: InputMaybe<Scalars['Int']['input']>;
  dv_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  dv_lt?: InputMaybe<Scalars['Int']['input']>;
  dv_lte?: InputMaybe<Scalars['Int']['input']>;
  dv_not?: InputMaybe<Scalars['Int']['input']>;
  dv_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  expiresAt?: InputMaybe<Scalars['String']['input']>;
  expiresAt_gt?: InputMaybe<Scalars['String']['input']>;
  expiresAt_gte?: InputMaybe<Scalars['String']['input']>;
  expiresAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  expiresAt_lt?: InputMaybe<Scalars['String']['input']>;
  expiresAt_lte?: InputMaybe<Scalars['String']['input']>;
  expiresAt_not?: InputMaybe<Scalars['String']['input']>;
  expiresAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  history_action?: InputMaybe<HouseholdInviteHistoryRecordHistoryActionType>;
  history_action_in?: InputMaybe<Array<InputMaybe<HouseholdInviteHistoryRecordHistoryActionType>>>;
  history_action_not?: InputMaybe<HouseholdInviteHistoryRecordHistoryActionType>;
  history_action_not_in?: InputMaybe<Array<InputMaybe<HouseholdInviteHistoryRecordHistoryActionType>>>;
  history_date?: InputMaybe<Scalars['String']['input']>;
  history_date_gt?: InputMaybe<Scalars['String']['input']>;
  history_date_gte?: InputMaybe<Scalars['String']['input']>;
  history_date_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  history_date_lt?: InputMaybe<Scalars['String']['input']>;
  history_date_lte?: InputMaybe<Scalars['String']['input']>;
  history_date_not?: InputMaybe<Scalars['String']['input']>;
  history_date_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  history_id?: InputMaybe<Scalars['String']['input']>;
  history_id_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  history_id_not?: InputMaybe<Scalars['String']['input']>;
  history_id_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  hostLocation?: InputMaybe<Scalars['String']['input']>;
  hostLocation_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  hostLocation_not?: InputMaybe<Scalars['String']['input']>;
  hostLocation_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  id?: InputMaybe<Scalars['ID']['input']>;
  id_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  id_not?: InputMaybe<Scalars['ID']['input']>;
  id_not_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  invitedBy?: InputMaybe<Scalars['String']['input']>;
  invitedBy_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  invitedBy_not?: InputMaybe<Scalars['String']['input']>;
  invitedBy_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  invitedName?: InputMaybe<Scalars['String']['input']>;
  invitedName_contains?: InputMaybe<Scalars['String']['input']>;
  invitedName_contains_i?: InputMaybe<Scalars['String']['input']>;
  invitedName_ends_with?: InputMaybe<Scalars['String']['input']>;
  invitedName_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  invitedName_i?: InputMaybe<Scalars['String']['input']>;
  invitedName_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  invitedName_not?: InputMaybe<Scalars['String']['input']>;
  invitedName_not_contains?: InputMaybe<Scalars['String']['input']>;
  invitedName_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  invitedName_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  invitedName_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  invitedName_not_i?: InputMaybe<Scalars['String']['input']>;
  invitedName_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  invitedName_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  invitedName_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  invitedName_starts_with?: InputMaybe<Scalars['String']['input']>;
  invitedName_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  invitedPhone?: InputMaybe<Scalars['String']['input']>;
  invitedPhone_contains?: InputMaybe<Scalars['String']['input']>;
  invitedPhone_contains_i?: InputMaybe<Scalars['String']['input']>;
  invitedPhone_ends_with?: InputMaybe<Scalars['String']['input']>;
  invitedPhone_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  invitedPhone_i?: InputMaybe<Scalars['String']['input']>;
  invitedPhone_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  invitedPhone_not?: InputMaybe<Scalars['String']['input']>;
  invitedPhone_not_contains?: InputMaybe<Scalars['String']['input']>;
  invitedPhone_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  invitedPhone_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  invitedPhone_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  invitedPhone_not_i?: InputMaybe<Scalars['String']['input']>;
  invitedPhone_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  invitedPhone_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  invitedPhone_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  invitedPhone_starts_with?: InputMaybe<Scalars['String']['input']>;
  invitedPhone_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  newId?: InputMaybe<Scalars['JSON']['input']>;
  newId_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  newId_not?: InputMaybe<Scalars['JSON']['input']>;
  newId_not_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  receivesApprovals?: InputMaybe<Scalars['Boolean']['input']>;
  receivesApprovals_not?: InputMaybe<Scalars['Boolean']['input']>;
  relation?: InputMaybe<Scalars['String']['input']>;
  relation_contains?: InputMaybe<Scalars['String']['input']>;
  relation_contains_i?: InputMaybe<Scalars['String']['input']>;
  relation_ends_with?: InputMaybe<Scalars['String']['input']>;
  relation_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  relation_i?: InputMaybe<Scalars['String']['input']>;
  relation_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  relation_not?: InputMaybe<Scalars['String']['input']>;
  relation_not_contains?: InputMaybe<Scalars['String']['input']>;
  relation_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  relation_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  relation_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  relation_not_i?: InputMaybe<Scalars['String']['input']>;
  relation_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  relation_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  relation_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  relation_starts_with?: InputMaybe<Scalars['String']['input']>;
  relation_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  sender?: InputMaybe<Scalars['JSON']['input']>;
  sender_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  sender_not?: InputMaybe<Scalars['JSON']['input']>;
  sender_not_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  site?: InputMaybe<Scalars['String']['input']>;
  site_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  site_not?: InputMaybe<Scalars['String']['input']>;
  site_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  status?: InputMaybe<Scalars['String']['input']>;
  status_contains?: InputMaybe<Scalars['String']['input']>;
  status_contains_i?: InputMaybe<Scalars['String']['input']>;
  status_ends_with?: InputMaybe<Scalars['String']['input']>;
  status_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  status_i?: InputMaybe<Scalars['String']['input']>;
  status_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  status_not?: InputMaybe<Scalars['String']['input']>;
  status_not_contains?: InputMaybe<Scalars['String']['input']>;
  status_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  status_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  status_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  status_not_i?: InputMaybe<Scalars['String']['input']>;
  status_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  status_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  status_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  status_starts_with?: InputMaybe<Scalars['String']['input']>;
  status_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_gt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_gte?: InputMaybe<Scalars['String']['input']>;
  updatedAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedAt_lt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_lte?: InputMaybe<Scalars['String']['input']>;
  updatedAt_not?: InputMaybe<Scalars['String']['input']>;
  updatedAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedBy?: InputMaybe<Scalars['String']['input']>;
  updatedBy_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedBy_not?: InputMaybe<Scalars['String']['input']>;
  updatedBy_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  v?: InputMaybe<Scalars['Int']['input']>;
  v_gt?: InputMaybe<Scalars['Int']['input']>;
  v_gte?: InputMaybe<Scalars['Int']['input']>;
  v_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  v_lt?: InputMaybe<Scalars['Int']['input']>;
  v_lte?: InputMaybe<Scalars['Int']['input']>;
  v_not?: InputMaybe<Scalars['Int']['input']>;
  v_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
};

export type HouseholdInviteHistoryRecordWhereUniqueInput = {
  id: Scalars['ID']['input'];
};

export type HouseholdInviteHistoryRecordsCreateInput = {
  data?: InputMaybe<HouseholdInviteHistoryRecordCreateInput>;
};

export type HouseholdInviteHistoryRecordsUpdateInput = {
  data?: InputMaybe<HouseholdInviteHistoryRecordUpdateInput>;
  id: Scalars['ID']['input'];
};

export enum HouseholdInviteRelationType {
  Family = 'family',
  Other = 'other',
  Staff = 'staff',
  Tenant = 'tenant'
}

export enum HouseholdInviteStatusType {
  Accepted = 'accepted',
  Expired = 'expired',
  Pending = 'pending',
  Revoked = 'revoked'
}

export type HouseholdInviteUpdateInput = {
  acceptedAt?: InputMaybe<Scalars['String']['input']>;
  acceptedHost?: InputMaybe<HostRelateToOneInput>;
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdBy?: InputMaybe<UserRelateToOneInput>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  expiresAt?: InputMaybe<Scalars['String']['input']>;
  hostLocation?: InputMaybe<HostLocationRelateToOneInput>;
  invitedBy?: InputMaybe<HostRelateToOneInput>;
  invitedName?: InputMaybe<Scalars['String']['input']>;
  invitedPhone?: InputMaybe<Scalars['String']['input']>;
  newId?: InputMaybe<Scalars['String']['input']>;
  receivesApprovals?: InputMaybe<Scalars['Boolean']['input']>;
  relation?: InputMaybe<HouseholdInviteRelationType>;
  sender?: InputMaybe<SenderFieldInput>;
  site?: InputMaybe<SiteRelateToOneInput>;
  status?: InputMaybe<HouseholdInviteStatusType>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<UserRelateToOneInput>;
  v?: InputMaybe<Scalars['Int']['input']>;
};

export type HouseholdInviteWhereInput = {
  AND?: InputMaybe<Array<InputMaybe<HouseholdInviteWhereInput>>>;
  OR?: InputMaybe<Array<InputMaybe<HouseholdInviteWhereInput>>>;
  acceptedAt?: InputMaybe<Scalars['String']['input']>;
  acceptedAt_gt?: InputMaybe<Scalars['String']['input']>;
  acceptedAt_gte?: InputMaybe<Scalars['String']['input']>;
  acceptedAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  acceptedAt_lt?: InputMaybe<Scalars['String']['input']>;
  acceptedAt_lte?: InputMaybe<Scalars['String']['input']>;
  acceptedAt_not?: InputMaybe<Scalars['String']['input']>;
  acceptedAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  acceptedHost?: InputMaybe<HostWhereInput>;
  acceptedHost_is_null?: InputMaybe<Scalars['Boolean']['input']>;
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdAt_gt?: InputMaybe<Scalars['String']['input']>;
  createdAt_gte?: InputMaybe<Scalars['String']['input']>;
  createdAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdAt_lt?: InputMaybe<Scalars['String']['input']>;
  createdAt_lte?: InputMaybe<Scalars['String']['input']>;
  createdAt_not?: InputMaybe<Scalars['String']['input']>;
  createdAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdBy?: InputMaybe<UserWhereInput>;
  createdBy_is_null?: InputMaybe<Scalars['Boolean']['input']>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_gt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_gte?: InputMaybe<Scalars['String']['input']>;
  deletedAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  deletedAt_lt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_lte?: InputMaybe<Scalars['String']['input']>;
  deletedAt_not?: InputMaybe<Scalars['String']['input']>;
  deletedAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  dv_gt?: InputMaybe<Scalars['Int']['input']>;
  dv_gte?: InputMaybe<Scalars['Int']['input']>;
  dv_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  dv_lt?: InputMaybe<Scalars['Int']['input']>;
  dv_lte?: InputMaybe<Scalars['Int']['input']>;
  dv_not?: InputMaybe<Scalars['Int']['input']>;
  dv_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  expiresAt?: InputMaybe<Scalars['String']['input']>;
  expiresAt_gt?: InputMaybe<Scalars['String']['input']>;
  expiresAt_gte?: InputMaybe<Scalars['String']['input']>;
  expiresAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  expiresAt_lt?: InputMaybe<Scalars['String']['input']>;
  expiresAt_lte?: InputMaybe<Scalars['String']['input']>;
  expiresAt_not?: InputMaybe<Scalars['String']['input']>;
  expiresAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  hostLocation?: InputMaybe<HostLocationWhereInput>;
  hostLocation_is_null?: InputMaybe<Scalars['Boolean']['input']>;
  id?: InputMaybe<Scalars['ID']['input']>;
  id_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  id_not?: InputMaybe<Scalars['ID']['input']>;
  id_not_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  invitedBy?: InputMaybe<HostWhereInput>;
  invitedBy_is_null?: InputMaybe<Scalars['Boolean']['input']>;
  invitedName?: InputMaybe<Scalars['String']['input']>;
  invitedName_contains?: InputMaybe<Scalars['String']['input']>;
  invitedName_contains_i?: InputMaybe<Scalars['String']['input']>;
  invitedName_ends_with?: InputMaybe<Scalars['String']['input']>;
  invitedName_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  invitedName_i?: InputMaybe<Scalars['String']['input']>;
  invitedName_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  invitedName_not?: InputMaybe<Scalars['String']['input']>;
  invitedName_not_contains?: InputMaybe<Scalars['String']['input']>;
  invitedName_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  invitedName_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  invitedName_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  invitedName_not_i?: InputMaybe<Scalars['String']['input']>;
  invitedName_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  invitedName_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  invitedName_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  invitedName_starts_with?: InputMaybe<Scalars['String']['input']>;
  invitedName_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  invitedPhone?: InputMaybe<Scalars['String']['input']>;
  invitedPhone_contains?: InputMaybe<Scalars['String']['input']>;
  invitedPhone_contains_i?: InputMaybe<Scalars['String']['input']>;
  invitedPhone_ends_with?: InputMaybe<Scalars['String']['input']>;
  invitedPhone_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  invitedPhone_i?: InputMaybe<Scalars['String']['input']>;
  invitedPhone_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  invitedPhone_not?: InputMaybe<Scalars['String']['input']>;
  invitedPhone_not_contains?: InputMaybe<Scalars['String']['input']>;
  invitedPhone_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  invitedPhone_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  invitedPhone_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  invitedPhone_not_i?: InputMaybe<Scalars['String']['input']>;
  invitedPhone_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  invitedPhone_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  invitedPhone_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  invitedPhone_starts_with?: InputMaybe<Scalars['String']['input']>;
  invitedPhone_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  newId?: InputMaybe<Scalars['String']['input']>;
  newId_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  newId_not?: InputMaybe<Scalars['String']['input']>;
  newId_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  receivesApprovals?: InputMaybe<Scalars['Boolean']['input']>;
  receivesApprovals_not?: InputMaybe<Scalars['Boolean']['input']>;
  relation?: InputMaybe<HouseholdInviteRelationType>;
  relation_in?: InputMaybe<Array<InputMaybe<HouseholdInviteRelationType>>>;
  relation_not?: InputMaybe<HouseholdInviteRelationType>;
  relation_not_in?: InputMaybe<Array<InputMaybe<HouseholdInviteRelationType>>>;
  sender?: InputMaybe<SenderFieldInput>;
  sender_in?: InputMaybe<Array<InputMaybe<SenderFieldInput>>>;
  sender_not?: InputMaybe<SenderFieldInput>;
  sender_not_in?: InputMaybe<Array<InputMaybe<SenderFieldInput>>>;
  site?: InputMaybe<SiteWhereInput>;
  site_is_null?: InputMaybe<Scalars['Boolean']['input']>;
  status?: InputMaybe<HouseholdInviteStatusType>;
  status_in?: InputMaybe<Array<InputMaybe<HouseholdInviteStatusType>>>;
  status_not?: InputMaybe<HouseholdInviteStatusType>;
  status_not_in?: InputMaybe<Array<InputMaybe<HouseholdInviteStatusType>>>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_gt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_gte?: InputMaybe<Scalars['String']['input']>;
  updatedAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedAt_lt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_lte?: InputMaybe<Scalars['String']['input']>;
  updatedAt_not?: InputMaybe<Scalars['String']['input']>;
  updatedAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedBy?: InputMaybe<UserWhereInput>;
  updatedBy_is_null?: InputMaybe<Scalars['Boolean']['input']>;
  v?: InputMaybe<Scalars['Int']['input']>;
  v_gt?: InputMaybe<Scalars['Int']['input']>;
  v_gte?: InputMaybe<Scalars['Int']['input']>;
  v_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  v_lt?: InputMaybe<Scalars['Int']['input']>;
  v_lte?: InputMaybe<Scalars['Int']['input']>;
  v_not?: InputMaybe<Scalars['Int']['input']>;
  v_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
};

export type HouseholdInviteWhereUniqueInput = {
  id: Scalars['ID']['input'];
};

export type HouseholdInvitesCreateInput = {
  data?: InputMaybe<HouseholdInviteCreateInput>;
};

export type HouseholdInvitesUpdateInput = {
  data?: InputMaybe<HouseholdInviteUpdateInput>;
  id: Scalars['ID']['input'];
};

export type HouseholdMember = {
  __typename?: 'HouseholdMember';
  host: Host;
  isManager: Scalars['Boolean']['output'];
  isMe: Scalars['Boolean']['output'];
};

export type InviteHouseholdMemberInput = {
  hostLocationId: Scalars['ID']['input'];
  name: Scalars['String']['input'];
  phone: Scalars['String']['input'];
  receivesApprovals?: InputMaybe<Scalars['Boolean']['input']>;
  relation: HouseholdInviteRelationType;
};

export type LogDeliveryInput = {
  clientRequestId?: InputMaybe<Scalars['String']['input']>;
  courier?: InputMaybe<Scalars['String']['input']>;
  gateId: Scalars['ID']['input'];
  hostLocationId: Scalars['ID']['input'];
  note?: InputMaybe<Scalars['String']['input']>;
  photo?: InputMaybe<Scalars['Upload']['input']>;
  visitId?: InputMaybe<Scalars['ID']['input']>;
};

export type MarkExitInput = {
  clientRequestId?: InputMaybe<Scalars['String']['input']>;
  entryLogId: Scalars['ID']['input'];
  gateId: Scalars['ID']['input'];
};

export type Me = {
  __typename?: 'Me';
  guardDevice?: Maybe<GuardDevice>;
  hosts: Array<Host>;
  name?: Maybe<Scalars['String']['output']>;
  phone?: Maybe<Scalars['String']['output']>;
  role: Role;
  site?: Maybe<Site>;
};

export type Mutation = {
  __typename?: 'Mutation';
  /**  Authenticate and generate a token for a User with the Password Authentication Strategy.  */
  authenticateUserWithPassword?: Maybe<AuthenticateUserOutput>;
  /** Exchanges a Condo resident token (phone + SMS sign-in in the Resident app) for a gate session */
  authenticateWithCondoToken: AuthResult;
  /** The guard cancels a pending visit (visitor left) */
  cancelVisitRequest: Visit;
  /** Guard checks in a regular visitor by code or QR; linked hosts with alerts on get a push */
  checkInRegularVisitor: CheckInResult;
  /** Guard checks out a regular visitor; closes the day's attendance and the inside-list row */
  checkOutRegularVisitor: CheckInResult;
  /** Hand over a parcel. The guard types the code the host shows; a host can also confirm with it */
  collectDelivery: Delivery;
  /**  Create a single Attendance item.  */
  createAttendance?: Maybe<Attendance>;
  /**  Create a single AttendanceHistoryRecord item.  */
  createAttendanceHistoryRecord?: Maybe<AttendanceHistoryRecord>;
  /**  Create multiple AttendanceHistoryRecord items.  */
  createAttendanceHistoryRecords?: Maybe<Array<Maybe<AttendanceHistoryRecord>>>;
  /**  Create multiple Attendance items.  */
  createAttendances?: Maybe<Array<Maybe<Attendance>>>;
  /**  Create multiple Delivery items.  */
  createDeliveries?: Maybe<Array<Maybe<Delivery>>>;
  /**  Create a single Delivery item.  */
  createDelivery?: Maybe<Delivery>;
  /**  Create a single DeliveryHistoryRecord item.  */
  createDeliveryHistoryRecord?: Maybe<DeliveryHistoryRecord>;
  /**  Create multiple DeliveryHistoryRecord items.  */
  createDeliveryHistoryRecords?: Maybe<Array<Maybe<DeliveryHistoryRecord>>>;
  /**  Create a single EntryLog item.  */
  createEntryLog?: Maybe<EntryLog>;
  /**  Create a single EntryLogHistoryRecord item.  */
  createEntryLogHistoryRecord?: Maybe<EntryLogHistoryRecord>;
  /**  Create multiple EntryLogHistoryRecord items.  */
  createEntryLogHistoryRecords?: Maybe<Array<Maybe<EntryLogHistoryRecord>>>;
  /**  Create multiple EntryLog items.  */
  createEntryLogs?: Maybe<Array<Maybe<EntryLog>>>;
  /**  Create a single Gate item.  */
  createGate?: Maybe<Gate>;
  /**  Create a single GateHistoryRecord item.  */
  createGateHistoryRecord?: Maybe<GateHistoryRecord>;
  /**  Create multiple GateHistoryRecord items.  */
  createGateHistoryRecords?: Maybe<Array<Maybe<GateHistoryRecord>>>;
  /**  Create multiple Gate items.  */
  createGates?: Maybe<Array<Maybe<Gate>>>;
  /**  Create a single GuardDevice item.  */
  createGuardDevice?: Maybe<GuardDevice>;
  /**  Create a single GuardDeviceHistoryRecord item.  */
  createGuardDeviceHistoryRecord?: Maybe<GuardDeviceHistoryRecord>;
  /**  Create multiple GuardDeviceHistoryRecord items.  */
  createGuardDeviceHistoryRecords?: Maybe<Array<Maybe<GuardDeviceHistoryRecord>>>;
  /**  Create multiple GuardDevice items.  */
  createGuardDevices?: Maybe<Array<Maybe<GuardDevice>>>;
  /**  Create a single GuardPin item.  */
  createGuardPin?: Maybe<GuardPin>;
  /**  Create a single GuardPinHistoryRecord item.  */
  createGuardPinHistoryRecord?: Maybe<GuardPinHistoryRecord>;
  /**  Create multiple GuardPinHistoryRecord items.  */
  createGuardPinHistoryRecords?: Maybe<Array<Maybe<GuardPinHistoryRecord>>>;
  /**  Create multiple GuardPin items.  */
  createGuardPins?: Maybe<Array<Maybe<GuardPin>>>;
  /** A host issues a one-time or recurring pass; share Pass.shareText by WhatsApp or SMS */
  createGuestPass: Pass;
  /**  Create a single Host item.  */
  createHost?: Maybe<Host>;
  /**  Create a single HostHistoryRecord item.  */
  createHostHistoryRecord?: Maybe<HostHistoryRecord>;
  /**  Create multiple HostHistoryRecord items.  */
  createHostHistoryRecords?: Maybe<Array<Maybe<HostHistoryRecord>>>;
  /**  Create a single HostLocation item.  */
  createHostLocation?: Maybe<HostLocation>;
  /**  Create a single HostLocationHistoryRecord item.  */
  createHostLocationHistoryRecord?: Maybe<HostLocationHistoryRecord>;
  /**  Create multiple HostLocationHistoryRecord items.  */
  createHostLocationHistoryRecords?: Maybe<Array<Maybe<HostLocationHistoryRecord>>>;
  /**  Create multiple HostLocation items.  */
  createHostLocations?: Maybe<Array<Maybe<HostLocation>>>;
  /**  Create multiple Host items.  */
  createHosts?: Maybe<Array<Maybe<Host>>>;
  /**  Create a single HouseholdInvite item.  */
  createHouseholdInvite?: Maybe<HouseholdInvite>;
  /**  Create a single HouseholdInviteHistoryRecord item.  */
  createHouseholdInviteHistoryRecord?: Maybe<HouseholdInviteHistoryRecord>;
  /**  Create multiple HouseholdInviteHistoryRecord items.  */
  createHouseholdInviteHistoryRecords?: Maybe<Array<Maybe<HouseholdInviteHistoryRecord>>>;
  /**  Create multiple HouseholdInvite items.  */
  createHouseholdInvites?: Maybe<Array<Maybe<HouseholdInvite>>>;
  /**  Create a single Pass item.  */
  createPass?: Maybe<Pass>;
  /**  Create a single PassHistoryRecord item.  */
  createPassHistoryRecord?: Maybe<PassHistoryRecord>;
  /**  Create multiple PassHistoryRecord items.  */
  createPassHistoryRecords?: Maybe<Array<Maybe<PassHistoryRecord>>>;
  /**  Create multiple Pass items.  */
  createPasses?: Maybe<Array<Maybe<Pass>>>;
  /**  Create a single PushDevice item.  */
  createPushDevice?: Maybe<PushDevice>;
  /**  Create a single PushDeviceHistoryRecord item.  */
  createPushDeviceHistoryRecord?: Maybe<PushDeviceHistoryRecord>;
  /**  Create multiple PushDeviceHistoryRecord items.  */
  createPushDeviceHistoryRecords?: Maybe<Array<Maybe<PushDeviceHistoryRecord>>>;
  /**  Create multiple PushDevice items.  */
  createPushDevices?: Maybe<Array<Maybe<PushDevice>>>;
  /**  Create a single RegularVisitor item.  */
  createRegularVisitor?: Maybe<RegularVisitor>;
  /**  Create a single RegularVisitorHistoryRecord item.  */
  createRegularVisitorHistoryRecord?: Maybe<RegularVisitorHistoryRecord>;
  /**  Create multiple RegularVisitorHistoryRecord items.  */
  createRegularVisitorHistoryRecords?: Maybe<Array<Maybe<RegularVisitorHistoryRecord>>>;
  /**  Create multiple RegularVisitor items.  */
  createRegularVisitors?: Maybe<Array<Maybe<RegularVisitor>>>;
  /**  Create a single Site item.  */
  createSite?: Maybe<Site>;
  /**  Create a single SiteAdmin item.  */
  createSiteAdmin?: Maybe<SiteAdmin>;
  /**  Create a single SiteAdminHistoryRecord item.  */
  createSiteAdminHistoryRecord?: Maybe<SiteAdminHistoryRecord>;
  /**  Create multiple SiteAdminHistoryRecord items.  */
  createSiteAdminHistoryRecords?: Maybe<Array<Maybe<SiteAdminHistoryRecord>>>;
  /**  Create multiple SiteAdmin items.  */
  createSiteAdmins?: Maybe<Array<Maybe<SiteAdmin>>>;
  /**  Create a single SiteHistoryRecord item.  */
  createSiteHistoryRecord?: Maybe<SiteHistoryRecord>;
  /**  Create multiple SiteHistoryRecord items.  */
  createSiteHistoryRecords?: Maybe<Array<Maybe<SiteHistoryRecord>>>;
  /**  Create multiple Site items.  */
  createSites?: Maybe<Array<Maybe<Site>>>;
  /**  Create a single User item.  */
  createUser?: Maybe<User>;
  /**  Create a single UserHistoryRecord item.  */
  createUserHistoryRecord?: Maybe<UserHistoryRecord>;
  /**  Create multiple UserHistoryRecord items.  */
  createUserHistoryRecords?: Maybe<Array<Maybe<UserHistoryRecord>>>;
  /**  Create multiple User items.  */
  createUsers?: Maybe<Array<Maybe<User>>>;
  /**  Create a single Visit item.  */
  createVisit?: Maybe<Visit>;
  /**  Create a single VisitHistoryRecord item.  */
  createVisitHistoryRecord?: Maybe<VisitHistoryRecord>;
  /**  Create multiple VisitHistoryRecord items.  */
  createVisitHistoryRecords?: Maybe<Array<Maybe<VisitHistoryRecord>>>;
  /** Guard registers a visitor at the gate and asks the hosts. Idempotent on clientRequestId */
  createVisitRequest: Visit;
  /**  Create multiple Visit items.  */
  createVisits?: Maybe<Array<Maybe<Visit>>>;
  /** A host approves, denies or asks to leave at gate. The first decision wins */
  decideVisitRequest: Visit;
  /**  Delete a single Attendance item by ID.  */
  deleteAttendance?: Maybe<Attendance>;
  /**  Delete a single AttendanceHistoryRecord item by ID.  */
  deleteAttendanceHistoryRecord?: Maybe<AttendanceHistoryRecord>;
  /**  Delete multiple AttendanceHistoryRecord items by ID.  */
  deleteAttendanceHistoryRecords?: Maybe<Array<Maybe<AttendanceHistoryRecord>>>;
  /**  Delete multiple Attendance items by ID.  */
  deleteAttendances?: Maybe<Array<Maybe<Attendance>>>;
  /**  Delete multiple Delivery items by ID.  */
  deleteDeliveries?: Maybe<Array<Maybe<Delivery>>>;
  /**  Delete a single Delivery item by ID.  */
  deleteDelivery?: Maybe<Delivery>;
  /**  Delete a single DeliveryHistoryRecord item by ID.  */
  deleteDeliveryHistoryRecord?: Maybe<DeliveryHistoryRecord>;
  /**  Delete multiple DeliveryHistoryRecord items by ID.  */
  deleteDeliveryHistoryRecords?: Maybe<Array<Maybe<DeliveryHistoryRecord>>>;
  /**  Delete a single EntryLog item by ID.  */
  deleteEntryLog?: Maybe<EntryLog>;
  /**  Delete a single EntryLogHistoryRecord item by ID.  */
  deleteEntryLogHistoryRecord?: Maybe<EntryLogHistoryRecord>;
  /**  Delete multiple EntryLogHistoryRecord items by ID.  */
  deleteEntryLogHistoryRecords?: Maybe<Array<Maybe<EntryLogHistoryRecord>>>;
  /**  Delete multiple EntryLog items by ID.  */
  deleteEntryLogs?: Maybe<Array<Maybe<EntryLog>>>;
  /**  Delete a single Gate item by ID.  */
  deleteGate?: Maybe<Gate>;
  /**  Delete a single GateHistoryRecord item by ID.  */
  deleteGateHistoryRecord?: Maybe<GateHistoryRecord>;
  /**  Delete multiple GateHistoryRecord items by ID.  */
  deleteGateHistoryRecords?: Maybe<Array<Maybe<GateHistoryRecord>>>;
  /**  Delete multiple Gate items by ID.  */
  deleteGates?: Maybe<Array<Maybe<Gate>>>;
  /**  Delete a single GuardDevice item by ID.  */
  deleteGuardDevice?: Maybe<GuardDevice>;
  /**  Delete a single GuardDeviceHistoryRecord item by ID.  */
  deleteGuardDeviceHistoryRecord?: Maybe<GuardDeviceHistoryRecord>;
  /**  Delete multiple GuardDeviceHistoryRecord items by ID.  */
  deleteGuardDeviceHistoryRecords?: Maybe<Array<Maybe<GuardDeviceHistoryRecord>>>;
  /**  Delete multiple GuardDevice items by ID.  */
  deleteGuardDevices?: Maybe<Array<Maybe<GuardDevice>>>;
  /**  Delete a single GuardPin item by ID.  */
  deleteGuardPin?: Maybe<GuardPin>;
  /**  Delete a single GuardPinHistoryRecord item by ID.  */
  deleteGuardPinHistoryRecord?: Maybe<GuardPinHistoryRecord>;
  /**  Delete multiple GuardPinHistoryRecord items by ID.  */
  deleteGuardPinHistoryRecords?: Maybe<Array<Maybe<GuardPinHistoryRecord>>>;
  /**  Delete multiple GuardPin items by ID.  */
  deleteGuardPins?: Maybe<Array<Maybe<GuardPin>>>;
  /**  Delete a single Host item by ID.  */
  deleteHost?: Maybe<Host>;
  /**  Delete a single HostHistoryRecord item by ID.  */
  deleteHostHistoryRecord?: Maybe<HostHistoryRecord>;
  /**  Delete multiple HostHistoryRecord items by ID.  */
  deleteHostHistoryRecords?: Maybe<Array<Maybe<HostHistoryRecord>>>;
  /**  Delete a single HostLocation item by ID.  */
  deleteHostLocation?: Maybe<HostLocation>;
  /**  Delete a single HostLocationHistoryRecord item by ID.  */
  deleteHostLocationHistoryRecord?: Maybe<HostLocationHistoryRecord>;
  /**  Delete multiple HostLocationHistoryRecord items by ID.  */
  deleteHostLocationHistoryRecords?: Maybe<Array<Maybe<HostLocationHistoryRecord>>>;
  /**  Delete multiple HostLocation items by ID.  */
  deleteHostLocations?: Maybe<Array<Maybe<HostLocation>>>;
  /**  Delete multiple Host items by ID.  */
  deleteHosts?: Maybe<Array<Maybe<Host>>>;
  /**  Delete a single HouseholdInvite item by ID.  */
  deleteHouseholdInvite?: Maybe<HouseholdInvite>;
  /**  Delete a single HouseholdInviteHistoryRecord item by ID.  */
  deleteHouseholdInviteHistoryRecord?: Maybe<HouseholdInviteHistoryRecord>;
  /**  Delete multiple HouseholdInviteHistoryRecord items by ID.  */
  deleteHouseholdInviteHistoryRecords?: Maybe<Array<Maybe<HouseholdInviteHistoryRecord>>>;
  /**  Delete multiple HouseholdInvite items by ID.  */
  deleteHouseholdInvites?: Maybe<Array<Maybe<HouseholdInvite>>>;
  /**  Delete a single Pass item by ID.  */
  deletePass?: Maybe<Pass>;
  /**  Delete a single PassHistoryRecord item by ID.  */
  deletePassHistoryRecord?: Maybe<PassHistoryRecord>;
  /**  Delete multiple PassHistoryRecord items by ID.  */
  deletePassHistoryRecords?: Maybe<Array<Maybe<PassHistoryRecord>>>;
  /**  Delete multiple Pass items by ID.  */
  deletePasses?: Maybe<Array<Maybe<Pass>>>;
  /**  Delete a single PushDevice item by ID.  */
  deletePushDevice?: Maybe<PushDevice>;
  /**  Delete a single PushDeviceHistoryRecord item by ID.  */
  deletePushDeviceHistoryRecord?: Maybe<PushDeviceHistoryRecord>;
  /**  Delete multiple PushDeviceHistoryRecord items by ID.  */
  deletePushDeviceHistoryRecords?: Maybe<Array<Maybe<PushDeviceHistoryRecord>>>;
  /**  Delete multiple PushDevice items by ID.  */
  deletePushDevices?: Maybe<Array<Maybe<PushDevice>>>;
  /**  Delete a single RegularVisitor item by ID.  */
  deleteRegularVisitor?: Maybe<RegularVisitor>;
  /**  Delete a single RegularVisitorHistoryRecord item by ID.  */
  deleteRegularVisitorHistoryRecord?: Maybe<RegularVisitorHistoryRecord>;
  /**  Delete multiple RegularVisitorHistoryRecord items by ID.  */
  deleteRegularVisitorHistoryRecords?: Maybe<Array<Maybe<RegularVisitorHistoryRecord>>>;
  /**  Delete multiple RegularVisitor items by ID.  */
  deleteRegularVisitors?: Maybe<Array<Maybe<RegularVisitor>>>;
  /**  Delete a single Site item by ID.  */
  deleteSite?: Maybe<Site>;
  /**  Delete a single SiteAdmin item by ID.  */
  deleteSiteAdmin?: Maybe<SiteAdmin>;
  /**  Delete a single SiteAdminHistoryRecord item by ID.  */
  deleteSiteAdminHistoryRecord?: Maybe<SiteAdminHistoryRecord>;
  /**  Delete multiple SiteAdminHistoryRecord items by ID.  */
  deleteSiteAdminHistoryRecords?: Maybe<Array<Maybe<SiteAdminHistoryRecord>>>;
  /**  Delete multiple SiteAdmin items by ID.  */
  deleteSiteAdmins?: Maybe<Array<Maybe<SiteAdmin>>>;
  /**  Delete a single SiteHistoryRecord item by ID.  */
  deleteSiteHistoryRecord?: Maybe<SiteHistoryRecord>;
  /**  Delete multiple SiteHistoryRecord items by ID.  */
  deleteSiteHistoryRecords?: Maybe<Array<Maybe<SiteHistoryRecord>>>;
  /**  Delete multiple Site items by ID.  */
  deleteSites?: Maybe<Array<Maybe<Site>>>;
  /**  Delete a single User item by ID.  */
  deleteUser?: Maybe<User>;
  /**  Delete a single UserHistoryRecord item by ID.  */
  deleteUserHistoryRecord?: Maybe<UserHistoryRecord>;
  /**  Delete multiple UserHistoryRecord items by ID.  */
  deleteUserHistoryRecords?: Maybe<Array<Maybe<UserHistoryRecord>>>;
  /**  Delete multiple User items by ID.  */
  deleteUsers?: Maybe<Array<Maybe<User>>>;
  /**  Delete a single Visit item by ID.  */
  deleteVisit?: Maybe<Visit>;
  /**  Delete a single VisitHistoryRecord item by ID.  */
  deleteVisitHistoryRecord?: Maybe<VisitHistoryRecord>;
  /**  Delete multiple VisitHistoryRecord items by ID.  */
  deleteVisitHistoryRecords?: Maybe<Array<Maybe<VisitHistoryRecord>>>;
  /**  Delete multiple Visit items by ID.  */
  deleteVisits?: Maybe<Array<Maybe<Visit>>>;
  /** Starts guard duty on a shared phone at a gate with the gate PIN */
  guardDutyLogin: AuthResult;
  /** The manager invites someone by phone; they join when that phone signs in. Inviting again refreshes the pending invite */
  inviteHouseholdMember: HouseholdInvite;
  /** The guard logs a parcel left at the gate. The hosts get a push with the collection code */
  logDelivery: Delivery;
  /** The guard marks someone on the inside list as gone */
  markExit: EntryLog;
  /** A host of the parcel's flat/department gets a new collection code (e.g. after 5 wrong codes voided the old one) */
  regenerateCollectionOtp: Delivery;
  /** Registers (or moves) a push token for the signed-in user */
  registerPushDevice: PushDevice;
  /** The manager removes a member: they stop getting approvals and pushes at once, and lose access on their next request */
  removeHouseholdMember: Host;
  /** A host revokes one of their passes */
  revokeGuestPass: Pass;
  /** The manager withdraws a pending invite */
  revokeHouseholdInvite: HouseholdInvite;
  unauthenticateUser?: Maybe<UnauthenticateUserOutput>;
  /**  Update a single Attendance item by ID.  */
  updateAttendance?: Maybe<Attendance>;
  /**  Update a single AttendanceHistoryRecord item by ID.  */
  updateAttendanceHistoryRecord?: Maybe<AttendanceHistoryRecord>;
  /**  Update multiple AttendanceHistoryRecord items by ID.  */
  updateAttendanceHistoryRecords?: Maybe<Array<Maybe<AttendanceHistoryRecord>>>;
  /**  Update multiple Attendance items by ID.  */
  updateAttendances?: Maybe<Array<Maybe<Attendance>>>;
  updateAuthenticatedUser?: Maybe<User>;
  /**  Update multiple Delivery items by ID.  */
  updateDeliveries?: Maybe<Array<Maybe<Delivery>>>;
  /**  Update a single Delivery item by ID.  */
  updateDelivery?: Maybe<Delivery>;
  /**  Update a single DeliveryHistoryRecord item by ID.  */
  updateDeliveryHistoryRecord?: Maybe<DeliveryHistoryRecord>;
  /**  Update multiple DeliveryHistoryRecord items by ID.  */
  updateDeliveryHistoryRecords?: Maybe<Array<Maybe<DeliveryHistoryRecord>>>;
  /**  Update a single EntryLog item by ID.  */
  updateEntryLog?: Maybe<EntryLog>;
  /**  Update a single EntryLogHistoryRecord item by ID.  */
  updateEntryLogHistoryRecord?: Maybe<EntryLogHistoryRecord>;
  /**  Update multiple EntryLogHistoryRecord items by ID.  */
  updateEntryLogHistoryRecords?: Maybe<Array<Maybe<EntryLogHistoryRecord>>>;
  /**  Update multiple EntryLog items by ID.  */
  updateEntryLogs?: Maybe<Array<Maybe<EntryLog>>>;
  /**  Update a single Gate item by ID.  */
  updateGate?: Maybe<Gate>;
  /**  Update a single GateHistoryRecord item by ID.  */
  updateGateHistoryRecord?: Maybe<GateHistoryRecord>;
  /**  Update multiple GateHistoryRecord items by ID.  */
  updateGateHistoryRecords?: Maybe<Array<Maybe<GateHistoryRecord>>>;
  /**  Update multiple Gate items by ID.  */
  updateGates?: Maybe<Array<Maybe<Gate>>>;
  /**  Update a single GuardDevice item by ID.  */
  updateGuardDevice?: Maybe<GuardDevice>;
  /**  Update a single GuardDeviceHistoryRecord item by ID.  */
  updateGuardDeviceHistoryRecord?: Maybe<GuardDeviceHistoryRecord>;
  /**  Update multiple GuardDeviceHistoryRecord items by ID.  */
  updateGuardDeviceHistoryRecords?: Maybe<Array<Maybe<GuardDeviceHistoryRecord>>>;
  /**  Update multiple GuardDevice items by ID.  */
  updateGuardDevices?: Maybe<Array<Maybe<GuardDevice>>>;
  /**  Update a single GuardPin item by ID.  */
  updateGuardPin?: Maybe<GuardPin>;
  /**  Update a single GuardPinHistoryRecord item by ID.  */
  updateGuardPinHistoryRecord?: Maybe<GuardPinHistoryRecord>;
  /**  Update multiple GuardPinHistoryRecord items by ID.  */
  updateGuardPinHistoryRecords?: Maybe<Array<Maybe<GuardPinHistoryRecord>>>;
  /**  Update multiple GuardPin items by ID.  */
  updateGuardPins?: Maybe<Array<Maybe<GuardPin>>>;
  /**  Update a single Host item by ID.  */
  updateHost?: Maybe<Host>;
  /**  Update a single HostHistoryRecord item by ID.  */
  updateHostHistoryRecord?: Maybe<HostHistoryRecord>;
  /**  Update multiple HostHistoryRecord items by ID.  */
  updateHostHistoryRecords?: Maybe<Array<Maybe<HostHistoryRecord>>>;
  /**  Update a single HostLocation item by ID.  */
  updateHostLocation?: Maybe<HostLocation>;
  /**  Update a single HostLocationHistoryRecord item by ID.  */
  updateHostLocationHistoryRecord?: Maybe<HostLocationHistoryRecord>;
  /**  Update multiple HostLocationHistoryRecord items by ID.  */
  updateHostLocationHistoryRecords?: Maybe<Array<Maybe<HostLocationHistoryRecord>>>;
  /**  Update multiple HostLocation items by ID.  */
  updateHostLocations?: Maybe<Array<Maybe<HostLocation>>>;
  /**  Update multiple Host items by ID.  */
  updateHosts?: Maybe<Array<Maybe<Host>>>;
  /**  Update a single HouseholdInvite item by ID.  */
  updateHouseholdInvite?: Maybe<HouseholdInvite>;
  /**  Update a single HouseholdInviteHistoryRecord item by ID.  */
  updateHouseholdInviteHistoryRecord?: Maybe<HouseholdInviteHistoryRecord>;
  /**  Update multiple HouseholdInviteHistoryRecord items by ID.  */
  updateHouseholdInviteHistoryRecords?: Maybe<Array<Maybe<HouseholdInviteHistoryRecord>>>;
  /**  Update multiple HouseholdInvite items by ID.  */
  updateHouseholdInvites?: Maybe<Array<Maybe<HouseholdInvite>>>;
  /** The manager changes whether a member approves visitors and their place in the escalation order (1 = manager, asked first) */
  updateHouseholdMember: Host;
  /**  Update a single Pass item by ID.  */
  updatePass?: Maybe<Pass>;
  /**  Update a single PassHistoryRecord item by ID.  */
  updatePassHistoryRecord?: Maybe<PassHistoryRecord>;
  /**  Update multiple PassHistoryRecord items by ID.  */
  updatePassHistoryRecords?: Maybe<Array<Maybe<PassHistoryRecord>>>;
  /**  Update multiple Pass items by ID.  */
  updatePasses?: Maybe<Array<Maybe<Pass>>>;
  /**  Update a single PushDevice item by ID.  */
  updatePushDevice?: Maybe<PushDevice>;
  /**  Update a single PushDeviceHistoryRecord item by ID.  */
  updatePushDeviceHistoryRecord?: Maybe<PushDeviceHistoryRecord>;
  /**  Update multiple PushDeviceHistoryRecord items by ID.  */
  updatePushDeviceHistoryRecords?: Maybe<Array<Maybe<PushDeviceHistoryRecord>>>;
  /**  Update multiple PushDevice items by ID.  */
  updatePushDevices?: Maybe<Array<Maybe<PushDevice>>>;
  /**  Update a single RegularVisitor item by ID.  */
  updateRegularVisitor?: Maybe<RegularVisitor>;
  /**  Update a single RegularVisitorHistoryRecord item by ID.  */
  updateRegularVisitorHistoryRecord?: Maybe<RegularVisitorHistoryRecord>;
  /**  Update multiple RegularVisitorHistoryRecord items by ID.  */
  updateRegularVisitorHistoryRecords?: Maybe<Array<Maybe<RegularVisitorHistoryRecord>>>;
  /**  Update multiple RegularVisitor items by ID.  */
  updateRegularVisitors?: Maybe<Array<Maybe<RegularVisitor>>>;
  /**  Update a single Site item by ID.  */
  updateSite?: Maybe<Site>;
  /**  Update a single SiteAdmin item by ID.  */
  updateSiteAdmin?: Maybe<SiteAdmin>;
  /**  Update a single SiteAdminHistoryRecord item by ID.  */
  updateSiteAdminHistoryRecord?: Maybe<SiteAdminHistoryRecord>;
  /**  Update multiple SiteAdminHistoryRecord items by ID.  */
  updateSiteAdminHistoryRecords?: Maybe<Array<Maybe<SiteAdminHistoryRecord>>>;
  /**  Update multiple SiteAdmin items by ID.  */
  updateSiteAdmins?: Maybe<Array<Maybe<SiteAdmin>>>;
  /**  Update a single SiteHistoryRecord item by ID.  */
  updateSiteHistoryRecord?: Maybe<SiteHistoryRecord>;
  /**  Update multiple SiteHistoryRecord items by ID.  */
  updateSiteHistoryRecords?: Maybe<Array<Maybe<SiteHistoryRecord>>>;
  /**  Update multiple Site items by ID.  */
  updateSites?: Maybe<Array<Maybe<Site>>>;
  /**  Update a single User item by ID.  */
  updateUser?: Maybe<User>;
  /**  Update a single UserHistoryRecord item by ID.  */
  updateUserHistoryRecord?: Maybe<UserHistoryRecord>;
  /**  Update multiple UserHistoryRecord items by ID.  */
  updateUserHistoryRecords?: Maybe<Array<Maybe<UserHistoryRecord>>>;
  /**  Update multiple User items by ID.  */
  updateUsers?: Maybe<Array<Maybe<User>>>;
  /**  Update a single Visit item by ID.  */
  updateVisit?: Maybe<Visit>;
  /**  Update a single VisitHistoryRecord item by ID.  */
  updateVisitHistoryRecord?: Maybe<VisitHistoryRecord>;
  /**  Update multiple VisitHistoryRecord items by ID.  */
  updateVisitHistoryRecords?: Maybe<Array<Maybe<VisitHistoryRecord>>>;
  /**  Update multiple Visit items by ID.  */
  updateVisits?: Maybe<Array<Maybe<Visit>>>;
  /** The guard checks a code or QR. On success the entry is logged and the host told; no approval tap is needed */
  verifyPass: VerifyPassResult;
};


export type MutationAuthenticateUserWithPasswordArgs = {
  email?: InputMaybe<Scalars['String']['input']>;
  password?: InputMaybe<Scalars['String']['input']>;
};


export type MutationAuthenticateWithCondoTokenArgs = {
  data: AuthenticateWithCondoTokenInput;
};


export type MutationCancelVisitRequestArgs = {
  data: CancelVisitRequestInput;
};


export type MutationCheckInRegularVisitorArgs = {
  data: RegularVisitorCodeInput;
};


export type MutationCheckOutRegularVisitorArgs = {
  data: RegularVisitorCodeInput;
};


export type MutationCollectDeliveryArgs = {
  data: CollectDeliveryInput;
};


export type MutationCreateAttendanceArgs = {
  data?: InputMaybe<AttendanceCreateInput>;
};


export type MutationCreateAttendanceHistoryRecordArgs = {
  data?: InputMaybe<AttendanceHistoryRecordCreateInput>;
};


export type MutationCreateAttendanceHistoryRecordsArgs = {
  data?: InputMaybe<Array<InputMaybe<AttendanceHistoryRecordsCreateInput>>>;
};


export type MutationCreateAttendancesArgs = {
  data?: InputMaybe<Array<InputMaybe<AttendancesCreateInput>>>;
};


export type MutationCreateDeliveriesArgs = {
  data?: InputMaybe<Array<InputMaybe<DeliveriesCreateInput>>>;
};


export type MutationCreateDeliveryArgs = {
  data?: InputMaybe<DeliveryCreateInput>;
};


export type MutationCreateDeliveryHistoryRecordArgs = {
  data?: InputMaybe<DeliveryHistoryRecordCreateInput>;
};


export type MutationCreateDeliveryHistoryRecordsArgs = {
  data?: InputMaybe<Array<InputMaybe<DeliveryHistoryRecordsCreateInput>>>;
};


export type MutationCreateEntryLogArgs = {
  data?: InputMaybe<EntryLogCreateInput>;
};


export type MutationCreateEntryLogHistoryRecordArgs = {
  data?: InputMaybe<EntryLogHistoryRecordCreateInput>;
};


export type MutationCreateEntryLogHistoryRecordsArgs = {
  data?: InputMaybe<Array<InputMaybe<EntryLogHistoryRecordsCreateInput>>>;
};


export type MutationCreateEntryLogsArgs = {
  data?: InputMaybe<Array<InputMaybe<EntryLogsCreateInput>>>;
};


export type MutationCreateGateArgs = {
  data?: InputMaybe<GateCreateInput>;
};


export type MutationCreateGateHistoryRecordArgs = {
  data?: InputMaybe<GateHistoryRecordCreateInput>;
};


export type MutationCreateGateHistoryRecordsArgs = {
  data?: InputMaybe<Array<InputMaybe<GateHistoryRecordsCreateInput>>>;
};


export type MutationCreateGatesArgs = {
  data?: InputMaybe<Array<InputMaybe<GatesCreateInput>>>;
};


export type MutationCreateGuardDeviceArgs = {
  data?: InputMaybe<GuardDeviceCreateInput>;
};


export type MutationCreateGuardDeviceHistoryRecordArgs = {
  data?: InputMaybe<GuardDeviceHistoryRecordCreateInput>;
};


export type MutationCreateGuardDeviceHistoryRecordsArgs = {
  data?: InputMaybe<Array<InputMaybe<GuardDeviceHistoryRecordsCreateInput>>>;
};


export type MutationCreateGuardDevicesArgs = {
  data?: InputMaybe<Array<InputMaybe<GuardDevicesCreateInput>>>;
};


export type MutationCreateGuardPinArgs = {
  data?: InputMaybe<GuardPinCreateInput>;
};


export type MutationCreateGuardPinHistoryRecordArgs = {
  data?: InputMaybe<GuardPinHistoryRecordCreateInput>;
};


export type MutationCreateGuardPinHistoryRecordsArgs = {
  data?: InputMaybe<Array<InputMaybe<GuardPinHistoryRecordsCreateInput>>>;
};


export type MutationCreateGuardPinsArgs = {
  data?: InputMaybe<Array<InputMaybe<GuardPinsCreateInput>>>;
};


export type MutationCreateGuestPassArgs = {
  data: CreateGuestPassInput;
};


export type MutationCreateHostArgs = {
  data?: InputMaybe<HostCreateInput>;
};


export type MutationCreateHostHistoryRecordArgs = {
  data?: InputMaybe<HostHistoryRecordCreateInput>;
};


export type MutationCreateHostHistoryRecordsArgs = {
  data?: InputMaybe<Array<InputMaybe<HostHistoryRecordsCreateInput>>>;
};


export type MutationCreateHostLocationArgs = {
  data?: InputMaybe<HostLocationCreateInput>;
};


export type MutationCreateHostLocationHistoryRecordArgs = {
  data?: InputMaybe<HostLocationHistoryRecordCreateInput>;
};


export type MutationCreateHostLocationHistoryRecordsArgs = {
  data?: InputMaybe<Array<InputMaybe<HostLocationHistoryRecordsCreateInput>>>;
};


export type MutationCreateHostLocationsArgs = {
  data?: InputMaybe<Array<InputMaybe<HostLocationsCreateInput>>>;
};


export type MutationCreateHostsArgs = {
  data?: InputMaybe<Array<InputMaybe<HostsCreateInput>>>;
};


export type MutationCreateHouseholdInviteArgs = {
  data?: InputMaybe<HouseholdInviteCreateInput>;
};


export type MutationCreateHouseholdInviteHistoryRecordArgs = {
  data?: InputMaybe<HouseholdInviteHistoryRecordCreateInput>;
};


export type MutationCreateHouseholdInviteHistoryRecordsArgs = {
  data?: InputMaybe<Array<InputMaybe<HouseholdInviteHistoryRecordsCreateInput>>>;
};


export type MutationCreateHouseholdInvitesArgs = {
  data?: InputMaybe<Array<InputMaybe<HouseholdInvitesCreateInput>>>;
};


export type MutationCreatePassArgs = {
  data?: InputMaybe<PassCreateInput>;
};


export type MutationCreatePassHistoryRecordArgs = {
  data?: InputMaybe<PassHistoryRecordCreateInput>;
};


export type MutationCreatePassHistoryRecordsArgs = {
  data?: InputMaybe<Array<InputMaybe<PassHistoryRecordsCreateInput>>>;
};


export type MutationCreatePassesArgs = {
  data?: InputMaybe<Array<InputMaybe<PassesCreateInput>>>;
};


export type MutationCreatePushDeviceArgs = {
  data?: InputMaybe<PushDeviceCreateInput>;
};


export type MutationCreatePushDeviceHistoryRecordArgs = {
  data?: InputMaybe<PushDeviceHistoryRecordCreateInput>;
};


export type MutationCreatePushDeviceHistoryRecordsArgs = {
  data?: InputMaybe<Array<InputMaybe<PushDeviceHistoryRecordsCreateInput>>>;
};


export type MutationCreatePushDevicesArgs = {
  data?: InputMaybe<Array<InputMaybe<PushDevicesCreateInput>>>;
};


export type MutationCreateRegularVisitorArgs = {
  data?: InputMaybe<RegularVisitorCreateInput>;
};


export type MutationCreateRegularVisitorHistoryRecordArgs = {
  data?: InputMaybe<RegularVisitorHistoryRecordCreateInput>;
};


export type MutationCreateRegularVisitorHistoryRecordsArgs = {
  data?: InputMaybe<Array<InputMaybe<RegularVisitorHistoryRecordsCreateInput>>>;
};


export type MutationCreateRegularVisitorsArgs = {
  data?: InputMaybe<Array<InputMaybe<RegularVisitorsCreateInput>>>;
};


export type MutationCreateSiteArgs = {
  data?: InputMaybe<SiteCreateInput>;
};


export type MutationCreateSiteAdminArgs = {
  data?: InputMaybe<SiteAdminCreateInput>;
};


export type MutationCreateSiteAdminHistoryRecordArgs = {
  data?: InputMaybe<SiteAdminHistoryRecordCreateInput>;
};


export type MutationCreateSiteAdminHistoryRecordsArgs = {
  data?: InputMaybe<Array<InputMaybe<SiteAdminHistoryRecordsCreateInput>>>;
};


export type MutationCreateSiteAdminsArgs = {
  data?: InputMaybe<Array<InputMaybe<SiteAdminsCreateInput>>>;
};


export type MutationCreateSiteHistoryRecordArgs = {
  data?: InputMaybe<SiteHistoryRecordCreateInput>;
};


export type MutationCreateSiteHistoryRecordsArgs = {
  data?: InputMaybe<Array<InputMaybe<SiteHistoryRecordsCreateInput>>>;
};


export type MutationCreateSitesArgs = {
  data?: InputMaybe<Array<InputMaybe<SitesCreateInput>>>;
};


export type MutationCreateUserArgs = {
  data?: InputMaybe<UserCreateInput>;
};


export type MutationCreateUserHistoryRecordArgs = {
  data?: InputMaybe<UserHistoryRecordCreateInput>;
};


export type MutationCreateUserHistoryRecordsArgs = {
  data?: InputMaybe<Array<InputMaybe<UserHistoryRecordsCreateInput>>>;
};


export type MutationCreateUsersArgs = {
  data?: InputMaybe<Array<InputMaybe<UsersCreateInput>>>;
};


export type MutationCreateVisitArgs = {
  data?: InputMaybe<VisitCreateInput>;
};


export type MutationCreateVisitHistoryRecordArgs = {
  data?: InputMaybe<VisitHistoryRecordCreateInput>;
};


export type MutationCreateVisitHistoryRecordsArgs = {
  data?: InputMaybe<Array<InputMaybe<VisitHistoryRecordsCreateInput>>>;
};


export type MutationCreateVisitRequestArgs = {
  data: CreateVisitRequestInput;
};


export type MutationCreateVisitsArgs = {
  data?: InputMaybe<Array<InputMaybe<VisitsCreateInput>>>;
};


export type MutationDecideVisitRequestArgs = {
  data: DecideVisitRequestInput;
};


export type MutationDeleteAttendanceArgs = {
  id: Scalars['ID']['input'];
};


export type MutationDeleteAttendanceHistoryRecordArgs = {
  id: Scalars['ID']['input'];
};


export type MutationDeleteAttendanceHistoryRecordsArgs = {
  ids?: InputMaybe<Array<Scalars['ID']['input']>>;
};


export type MutationDeleteAttendancesArgs = {
  ids?: InputMaybe<Array<Scalars['ID']['input']>>;
};


export type MutationDeleteDeliveriesArgs = {
  ids?: InputMaybe<Array<Scalars['ID']['input']>>;
};


export type MutationDeleteDeliveryArgs = {
  id: Scalars['ID']['input'];
};


export type MutationDeleteDeliveryHistoryRecordArgs = {
  id: Scalars['ID']['input'];
};


export type MutationDeleteDeliveryHistoryRecordsArgs = {
  ids?: InputMaybe<Array<Scalars['ID']['input']>>;
};


export type MutationDeleteEntryLogArgs = {
  id: Scalars['ID']['input'];
};


export type MutationDeleteEntryLogHistoryRecordArgs = {
  id: Scalars['ID']['input'];
};


export type MutationDeleteEntryLogHistoryRecordsArgs = {
  ids?: InputMaybe<Array<Scalars['ID']['input']>>;
};


export type MutationDeleteEntryLogsArgs = {
  ids?: InputMaybe<Array<Scalars['ID']['input']>>;
};


export type MutationDeleteGateArgs = {
  id: Scalars['ID']['input'];
};


export type MutationDeleteGateHistoryRecordArgs = {
  id: Scalars['ID']['input'];
};


export type MutationDeleteGateHistoryRecordsArgs = {
  ids?: InputMaybe<Array<Scalars['ID']['input']>>;
};


export type MutationDeleteGatesArgs = {
  ids?: InputMaybe<Array<Scalars['ID']['input']>>;
};


export type MutationDeleteGuardDeviceArgs = {
  id: Scalars['ID']['input'];
};


export type MutationDeleteGuardDeviceHistoryRecordArgs = {
  id: Scalars['ID']['input'];
};


export type MutationDeleteGuardDeviceHistoryRecordsArgs = {
  ids?: InputMaybe<Array<Scalars['ID']['input']>>;
};


export type MutationDeleteGuardDevicesArgs = {
  ids?: InputMaybe<Array<Scalars['ID']['input']>>;
};


export type MutationDeleteGuardPinArgs = {
  id: Scalars['ID']['input'];
};


export type MutationDeleteGuardPinHistoryRecordArgs = {
  id: Scalars['ID']['input'];
};


export type MutationDeleteGuardPinHistoryRecordsArgs = {
  ids?: InputMaybe<Array<Scalars['ID']['input']>>;
};


export type MutationDeleteGuardPinsArgs = {
  ids?: InputMaybe<Array<Scalars['ID']['input']>>;
};


export type MutationDeleteHostArgs = {
  id: Scalars['ID']['input'];
};


export type MutationDeleteHostHistoryRecordArgs = {
  id: Scalars['ID']['input'];
};


export type MutationDeleteHostHistoryRecordsArgs = {
  ids?: InputMaybe<Array<Scalars['ID']['input']>>;
};


export type MutationDeleteHostLocationArgs = {
  id: Scalars['ID']['input'];
};


export type MutationDeleteHostLocationHistoryRecordArgs = {
  id: Scalars['ID']['input'];
};


export type MutationDeleteHostLocationHistoryRecordsArgs = {
  ids?: InputMaybe<Array<Scalars['ID']['input']>>;
};


export type MutationDeleteHostLocationsArgs = {
  ids?: InputMaybe<Array<Scalars['ID']['input']>>;
};


export type MutationDeleteHostsArgs = {
  ids?: InputMaybe<Array<Scalars['ID']['input']>>;
};


export type MutationDeleteHouseholdInviteArgs = {
  id: Scalars['ID']['input'];
};


export type MutationDeleteHouseholdInviteHistoryRecordArgs = {
  id: Scalars['ID']['input'];
};


export type MutationDeleteHouseholdInviteHistoryRecordsArgs = {
  ids?: InputMaybe<Array<Scalars['ID']['input']>>;
};


export type MutationDeleteHouseholdInvitesArgs = {
  ids?: InputMaybe<Array<Scalars['ID']['input']>>;
};


export type MutationDeletePassArgs = {
  id: Scalars['ID']['input'];
};


export type MutationDeletePassHistoryRecordArgs = {
  id: Scalars['ID']['input'];
};


export type MutationDeletePassHistoryRecordsArgs = {
  ids?: InputMaybe<Array<Scalars['ID']['input']>>;
};


export type MutationDeletePassesArgs = {
  ids?: InputMaybe<Array<Scalars['ID']['input']>>;
};


export type MutationDeletePushDeviceArgs = {
  id: Scalars['ID']['input'];
};


export type MutationDeletePushDeviceHistoryRecordArgs = {
  id: Scalars['ID']['input'];
};


export type MutationDeletePushDeviceHistoryRecordsArgs = {
  ids?: InputMaybe<Array<Scalars['ID']['input']>>;
};


export type MutationDeletePushDevicesArgs = {
  ids?: InputMaybe<Array<Scalars['ID']['input']>>;
};


export type MutationDeleteRegularVisitorArgs = {
  id: Scalars['ID']['input'];
};


export type MutationDeleteRegularVisitorHistoryRecordArgs = {
  id: Scalars['ID']['input'];
};


export type MutationDeleteRegularVisitorHistoryRecordsArgs = {
  ids?: InputMaybe<Array<Scalars['ID']['input']>>;
};


export type MutationDeleteRegularVisitorsArgs = {
  ids?: InputMaybe<Array<Scalars['ID']['input']>>;
};


export type MutationDeleteSiteArgs = {
  id: Scalars['ID']['input'];
};


export type MutationDeleteSiteAdminArgs = {
  id: Scalars['ID']['input'];
};


export type MutationDeleteSiteAdminHistoryRecordArgs = {
  id: Scalars['ID']['input'];
};


export type MutationDeleteSiteAdminHistoryRecordsArgs = {
  ids?: InputMaybe<Array<Scalars['ID']['input']>>;
};


export type MutationDeleteSiteAdminsArgs = {
  ids?: InputMaybe<Array<Scalars['ID']['input']>>;
};


export type MutationDeleteSiteHistoryRecordArgs = {
  id: Scalars['ID']['input'];
};


export type MutationDeleteSiteHistoryRecordsArgs = {
  ids?: InputMaybe<Array<Scalars['ID']['input']>>;
};


export type MutationDeleteSitesArgs = {
  ids?: InputMaybe<Array<Scalars['ID']['input']>>;
};


export type MutationDeleteUserArgs = {
  id: Scalars['ID']['input'];
};


export type MutationDeleteUserHistoryRecordArgs = {
  id: Scalars['ID']['input'];
};


export type MutationDeleteUserHistoryRecordsArgs = {
  ids?: InputMaybe<Array<Scalars['ID']['input']>>;
};


export type MutationDeleteUsersArgs = {
  ids?: InputMaybe<Array<Scalars['ID']['input']>>;
};


export type MutationDeleteVisitArgs = {
  id: Scalars['ID']['input'];
};


export type MutationDeleteVisitHistoryRecordArgs = {
  id: Scalars['ID']['input'];
};


export type MutationDeleteVisitHistoryRecordsArgs = {
  ids?: InputMaybe<Array<Scalars['ID']['input']>>;
};


export type MutationDeleteVisitsArgs = {
  ids?: InputMaybe<Array<Scalars['ID']['input']>>;
};


export type MutationGuardDutyLoginArgs = {
  data: GuardDutyLoginInput;
};


export type MutationInviteHouseholdMemberArgs = {
  data: InviteHouseholdMemberInput;
};


export type MutationLogDeliveryArgs = {
  data: LogDeliveryInput;
};


export type MutationMarkExitArgs = {
  data: MarkExitInput;
};


export type MutationRegenerateCollectionOtpArgs = {
  data: RegenerateCollectionOtpInput;
};


export type MutationRegisterPushDeviceArgs = {
  data: RegisterPushDeviceInput;
};


export type MutationRemoveHouseholdMemberArgs = {
  data: RemoveHouseholdMemberInput;
};


export type MutationRevokeGuestPassArgs = {
  data: RevokeGuestPassInput;
};


export type MutationRevokeHouseholdInviteArgs = {
  data: RevokeHouseholdInviteInput;
};


export type MutationUpdateAttendanceArgs = {
  data?: InputMaybe<AttendanceUpdateInput>;
  id: Scalars['ID']['input'];
};


export type MutationUpdateAttendanceHistoryRecordArgs = {
  data?: InputMaybe<AttendanceHistoryRecordUpdateInput>;
  id: Scalars['ID']['input'];
};


export type MutationUpdateAttendanceHistoryRecordsArgs = {
  data?: InputMaybe<Array<InputMaybe<AttendanceHistoryRecordsUpdateInput>>>;
};


export type MutationUpdateAttendancesArgs = {
  data?: InputMaybe<Array<InputMaybe<AttendancesUpdateInput>>>;
};


export type MutationUpdateAuthenticatedUserArgs = {
  data?: InputMaybe<UserUpdateInput>;
};


export type MutationUpdateDeliveriesArgs = {
  data?: InputMaybe<Array<InputMaybe<DeliveriesUpdateInput>>>;
};


export type MutationUpdateDeliveryArgs = {
  data?: InputMaybe<DeliveryUpdateInput>;
  id: Scalars['ID']['input'];
};


export type MutationUpdateDeliveryHistoryRecordArgs = {
  data?: InputMaybe<DeliveryHistoryRecordUpdateInput>;
  id: Scalars['ID']['input'];
};


export type MutationUpdateDeliveryHistoryRecordsArgs = {
  data?: InputMaybe<Array<InputMaybe<DeliveryHistoryRecordsUpdateInput>>>;
};


export type MutationUpdateEntryLogArgs = {
  data?: InputMaybe<EntryLogUpdateInput>;
  id: Scalars['ID']['input'];
};


export type MutationUpdateEntryLogHistoryRecordArgs = {
  data?: InputMaybe<EntryLogHistoryRecordUpdateInput>;
  id: Scalars['ID']['input'];
};


export type MutationUpdateEntryLogHistoryRecordsArgs = {
  data?: InputMaybe<Array<InputMaybe<EntryLogHistoryRecordsUpdateInput>>>;
};


export type MutationUpdateEntryLogsArgs = {
  data?: InputMaybe<Array<InputMaybe<EntryLogsUpdateInput>>>;
};


export type MutationUpdateGateArgs = {
  data?: InputMaybe<GateUpdateInput>;
  id: Scalars['ID']['input'];
};


export type MutationUpdateGateHistoryRecordArgs = {
  data?: InputMaybe<GateHistoryRecordUpdateInput>;
  id: Scalars['ID']['input'];
};


export type MutationUpdateGateHistoryRecordsArgs = {
  data?: InputMaybe<Array<InputMaybe<GateHistoryRecordsUpdateInput>>>;
};


export type MutationUpdateGatesArgs = {
  data?: InputMaybe<Array<InputMaybe<GatesUpdateInput>>>;
};


export type MutationUpdateGuardDeviceArgs = {
  data?: InputMaybe<GuardDeviceUpdateInput>;
  id: Scalars['ID']['input'];
};


export type MutationUpdateGuardDeviceHistoryRecordArgs = {
  data?: InputMaybe<GuardDeviceHistoryRecordUpdateInput>;
  id: Scalars['ID']['input'];
};


export type MutationUpdateGuardDeviceHistoryRecordsArgs = {
  data?: InputMaybe<Array<InputMaybe<GuardDeviceHistoryRecordsUpdateInput>>>;
};


export type MutationUpdateGuardDevicesArgs = {
  data?: InputMaybe<Array<InputMaybe<GuardDevicesUpdateInput>>>;
};


export type MutationUpdateGuardPinArgs = {
  data?: InputMaybe<GuardPinUpdateInput>;
  id: Scalars['ID']['input'];
};


export type MutationUpdateGuardPinHistoryRecordArgs = {
  data?: InputMaybe<GuardPinHistoryRecordUpdateInput>;
  id: Scalars['ID']['input'];
};


export type MutationUpdateGuardPinHistoryRecordsArgs = {
  data?: InputMaybe<Array<InputMaybe<GuardPinHistoryRecordsUpdateInput>>>;
};


export type MutationUpdateGuardPinsArgs = {
  data?: InputMaybe<Array<InputMaybe<GuardPinsUpdateInput>>>;
};


export type MutationUpdateHostArgs = {
  data?: InputMaybe<HostUpdateInput>;
  id: Scalars['ID']['input'];
};


export type MutationUpdateHostHistoryRecordArgs = {
  data?: InputMaybe<HostHistoryRecordUpdateInput>;
  id: Scalars['ID']['input'];
};


export type MutationUpdateHostHistoryRecordsArgs = {
  data?: InputMaybe<Array<InputMaybe<HostHistoryRecordsUpdateInput>>>;
};


export type MutationUpdateHostLocationArgs = {
  data?: InputMaybe<HostLocationUpdateInput>;
  id: Scalars['ID']['input'];
};


export type MutationUpdateHostLocationHistoryRecordArgs = {
  data?: InputMaybe<HostLocationHistoryRecordUpdateInput>;
  id: Scalars['ID']['input'];
};


export type MutationUpdateHostLocationHistoryRecordsArgs = {
  data?: InputMaybe<Array<InputMaybe<HostLocationHistoryRecordsUpdateInput>>>;
};


export type MutationUpdateHostLocationsArgs = {
  data?: InputMaybe<Array<InputMaybe<HostLocationsUpdateInput>>>;
};


export type MutationUpdateHostsArgs = {
  data?: InputMaybe<Array<InputMaybe<HostsUpdateInput>>>;
};


export type MutationUpdateHouseholdInviteArgs = {
  data?: InputMaybe<HouseholdInviteUpdateInput>;
  id: Scalars['ID']['input'];
};


export type MutationUpdateHouseholdInviteHistoryRecordArgs = {
  data?: InputMaybe<HouseholdInviteHistoryRecordUpdateInput>;
  id: Scalars['ID']['input'];
};


export type MutationUpdateHouseholdInviteHistoryRecordsArgs = {
  data?: InputMaybe<Array<InputMaybe<HouseholdInviteHistoryRecordsUpdateInput>>>;
};


export type MutationUpdateHouseholdInvitesArgs = {
  data?: InputMaybe<Array<InputMaybe<HouseholdInvitesUpdateInput>>>;
};


export type MutationUpdateHouseholdMemberArgs = {
  data: UpdateHouseholdMemberInput;
};


export type MutationUpdatePassArgs = {
  data?: InputMaybe<PassUpdateInput>;
  id: Scalars['ID']['input'];
};


export type MutationUpdatePassHistoryRecordArgs = {
  data?: InputMaybe<PassHistoryRecordUpdateInput>;
  id: Scalars['ID']['input'];
};


export type MutationUpdatePassHistoryRecordsArgs = {
  data?: InputMaybe<Array<InputMaybe<PassHistoryRecordsUpdateInput>>>;
};


export type MutationUpdatePassesArgs = {
  data?: InputMaybe<Array<InputMaybe<PassesUpdateInput>>>;
};


export type MutationUpdatePushDeviceArgs = {
  data?: InputMaybe<PushDeviceUpdateInput>;
  id: Scalars['ID']['input'];
};


export type MutationUpdatePushDeviceHistoryRecordArgs = {
  data?: InputMaybe<PushDeviceHistoryRecordUpdateInput>;
  id: Scalars['ID']['input'];
};


export type MutationUpdatePushDeviceHistoryRecordsArgs = {
  data?: InputMaybe<Array<InputMaybe<PushDeviceHistoryRecordsUpdateInput>>>;
};


export type MutationUpdatePushDevicesArgs = {
  data?: InputMaybe<Array<InputMaybe<PushDevicesUpdateInput>>>;
};


export type MutationUpdateRegularVisitorArgs = {
  data?: InputMaybe<RegularVisitorUpdateInput>;
  id: Scalars['ID']['input'];
};


export type MutationUpdateRegularVisitorHistoryRecordArgs = {
  data?: InputMaybe<RegularVisitorHistoryRecordUpdateInput>;
  id: Scalars['ID']['input'];
};


export type MutationUpdateRegularVisitorHistoryRecordsArgs = {
  data?: InputMaybe<Array<InputMaybe<RegularVisitorHistoryRecordsUpdateInput>>>;
};


export type MutationUpdateRegularVisitorsArgs = {
  data?: InputMaybe<Array<InputMaybe<RegularVisitorsUpdateInput>>>;
};


export type MutationUpdateSiteArgs = {
  data?: InputMaybe<SiteUpdateInput>;
  id: Scalars['ID']['input'];
};


export type MutationUpdateSiteAdminArgs = {
  data?: InputMaybe<SiteAdminUpdateInput>;
  id: Scalars['ID']['input'];
};


export type MutationUpdateSiteAdminHistoryRecordArgs = {
  data?: InputMaybe<SiteAdminHistoryRecordUpdateInput>;
  id: Scalars['ID']['input'];
};


export type MutationUpdateSiteAdminHistoryRecordsArgs = {
  data?: InputMaybe<Array<InputMaybe<SiteAdminHistoryRecordsUpdateInput>>>;
};


export type MutationUpdateSiteAdminsArgs = {
  data?: InputMaybe<Array<InputMaybe<SiteAdminsUpdateInput>>>;
};


export type MutationUpdateSiteHistoryRecordArgs = {
  data?: InputMaybe<SiteHistoryRecordUpdateInput>;
  id: Scalars['ID']['input'];
};


export type MutationUpdateSiteHistoryRecordsArgs = {
  data?: InputMaybe<Array<InputMaybe<SiteHistoryRecordsUpdateInput>>>;
};


export type MutationUpdateSitesArgs = {
  data?: InputMaybe<Array<InputMaybe<SitesUpdateInput>>>;
};


export type MutationUpdateUserArgs = {
  data?: InputMaybe<UserUpdateInput>;
  id: Scalars['ID']['input'];
};


export type MutationUpdateUserHistoryRecordArgs = {
  data?: InputMaybe<UserHistoryRecordUpdateInput>;
  id: Scalars['ID']['input'];
};


export type MutationUpdateUserHistoryRecordsArgs = {
  data?: InputMaybe<Array<InputMaybe<UserHistoryRecordsUpdateInput>>>;
};


export type MutationUpdateUsersArgs = {
  data?: InputMaybe<Array<InputMaybe<UsersUpdateInput>>>;
};


export type MutationUpdateVisitArgs = {
  data?: InputMaybe<VisitUpdateInput>;
  id: Scalars['ID']['input'];
};


export type MutationUpdateVisitHistoryRecordArgs = {
  data?: InputMaybe<VisitHistoryRecordUpdateInput>;
  id: Scalars['ID']['input'];
};


export type MutationUpdateVisitHistoryRecordsArgs = {
  data?: InputMaybe<Array<InputMaybe<VisitHistoryRecordsUpdateInput>>>;
};


export type MutationUpdateVisitsArgs = {
  data?: InputMaybe<Array<InputMaybe<VisitsUpdateInput>>>;
};


export type MutationVerifyPassArgs = {
  data: VerifyPassInput;
};

export type OfflinePass = {
  __typename?: 'OfflinePass';
  codeHash: Scalars['String']['output'];
  hostLocationId: Scalars['ID']['output'];
  passId: Scalars['ID']['output'];
  qrHash: Scalars['String']['output'];
  recurrence?: Maybe<Scalars['JSON']['output']>;
  usesLeft?: Maybe<Scalars['Int']['output']>;
  validFrom: Scalars['String']['output'];
  validTo: Scalars['String']['output'];
  visitorName: Scalars['String']['output'];
};

export type OfflineRegularVisitor = {
  __typename?: 'OfflineRegularVisitor';
  codeHash: Scalars['String']['output'];
  hostLocationIds: Array<Scalars['ID']['output']>;
  name: Scalars['String']['output'];
  permitExpiresOn?: Maybe<Scalars['String']['output']>;
  qrHash: Scalars['String']['output'];
  regularVisitorId: Scalars['ID']['output'];
  role: Scalars['String']['output'];
};

export type OfflineSnapshot = {
  __typename?: 'OfflineSnapshot';
  gate: Gate;
  generatedAt: Scalars['String']['output'];
  hostLocations: Array<HostLocation>;
  passes: Array<OfflinePass>;
  regularVisitors: Array<OfflineRegularVisitor>;
  validUntil: Scalars['String']['output'];
};

/**  Pre-approved entry issued by a host: one-time or recurring. Created by createGuestPass, checked by verifyPass  */
export type Pass = {
  __typename?: 'Pass';
  /**
   * This virtual field will be resolved in one of the following ways (in this order):
   *  1. Execution of 'labelResolver' set on the Pass List config, or
   *  2. As an alias to the field set on 'labelField' in the Pass List config, or
   *  3. As an alias to a 'name' field on the Pass List (if one exists), or
   *  4. As an alias to the 'id' field on the Pass List.
   */
  _label_?: Maybe<Scalars['String']['output']>;
  /**  6-digit code, unique among the site's currently valid passes. Hidden from guards  */
  code?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  /**  Identifies a user, which has created this record. It is a technical connection, that can represent real users, as well as automated systems (bots, scripts). This field should not participate in business logic.  */
  createdBy?: Maybe<User>;
  deletedAt?: Maybe<Scalars['String']['output']>;
  /**  Data structure Version  */
  dv?: Maybe<Scalars['Int']['output']>;
  /**  Flat or department the visitor comes to  */
  hostLocation?: Maybe<HostLocation>;
  id: Scalars['ID']['output'];
  /**  Revoked by the host  */
  isRevoked?: Maybe<Scalars['Boolean']['output']>;
  /**  Host who issued the pass  */
  issuedBy?: Maybe<Host>;
  /**  one_time or recurring  */
  kind?: Maybe<PassKindType>;
  /**  Uses allowed within validity; null = unlimited  */
  maxUses?: Maybe<Scalars['Int']['output']>;
  newId?: Maybe<Scalars['String']['output']>;
  /**  Opaque token encoded in the QR. Hidden from guards  */
  qrToken?: Maybe<Scalars['String']['output']>;
  /**  Recurring passes: { daysOfWeek: [1..7], fromTime: "HH:MM", toTime: "HH:MM" } in the site timezone  */
  recurrence?: Maybe<Scalars['JSON']['output']>;
  /**  Client-side device identification used for the anti-fraud detection. Example `{ "dv":1, "fingerprint":"VaxSw2aXZa"}`. Where the `fingerprint` should be the same for the same devices and it's not linked to the user ID. It's the device ID like browser / mobile application / remote system  */
  sender?: Maybe<SenderField>;
  /**  Ready-made text to share by WhatsApp or SMS, in the site type's words  */
  shareText?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  /**  Identifies a user, which has updated this record. It is a technical connection, that can represent real users, as well as automated systems (bots, scripts). This field should not participate in business logic.  */
  updatedBy?: Maybe<User>;
  /**  Times the pass was used  */
  uses?: Maybe<Scalars['Int']['output']>;
  v?: Maybe<Scalars['Int']['output']>;
  /**  Start of validity  */
  validFrom?: Maybe<Scalars['String']['output']>;
  /**  End of validity  */
  validTo?: Maybe<Scalars['String']['output']>;
  /**  Guest name  */
  visitorName?: Maybe<Scalars['String']['output']>;
  /**  Guest phone  */
  visitorPhone?: Maybe<Scalars['String']['output']>;
};

export type PassCreateInput = {
  code?: InputMaybe<Scalars['String']['input']>;
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdBy?: InputMaybe<UserRelateToOneInput>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  hostLocation?: InputMaybe<HostLocationRelateToOneInput>;
  isRevoked?: InputMaybe<Scalars['Boolean']['input']>;
  issuedBy?: InputMaybe<HostRelateToOneInput>;
  kind?: InputMaybe<PassKindType>;
  maxUses?: InputMaybe<Scalars['Int']['input']>;
  newId?: InputMaybe<Scalars['String']['input']>;
  qrToken?: InputMaybe<Scalars['String']['input']>;
  recurrence?: InputMaybe<Scalars['JSON']['input']>;
  sender?: InputMaybe<SenderFieldInput>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<UserRelateToOneInput>;
  uses?: InputMaybe<Scalars['Int']['input']>;
  v?: InputMaybe<Scalars['Int']['input']>;
  validFrom?: InputMaybe<Scalars['String']['input']>;
  validTo?: InputMaybe<Scalars['String']['input']>;
  visitorName?: InputMaybe<Scalars['String']['input']>;
  visitorPhone?: InputMaybe<Scalars['String']['input']>;
};

/**  A keystone list  */
export type PassHistoryRecord = {
  __typename?: 'PassHistoryRecord';
  /**
   * This virtual field will be resolved in one of the following ways (in this order):
   *  1. Execution of 'labelResolver' set on the PassHistoryRecord List config, or
   *  2. As an alias to the field set on 'labelField' in the PassHistoryRecord List config, or
   *  3. As an alias to a 'name' field on the PassHistoryRecord List (if one exists), or
   *  4. As an alias to the 'id' field on the PassHistoryRecord List.
   */
  _label_?: Maybe<Scalars['String']['output']>;
  code?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  deletedAt?: Maybe<Scalars['String']['output']>;
  dv?: Maybe<Scalars['Int']['output']>;
  history_action?: Maybe<PassHistoryRecordHistoryActionType>;
  history_date?: Maybe<Scalars['String']['output']>;
  history_id?: Maybe<Scalars['String']['output']>;
  hostLocation?: Maybe<Scalars['String']['output']>;
  id: Scalars['ID']['output'];
  isRevoked?: Maybe<Scalars['Boolean']['output']>;
  issuedBy?: Maybe<Scalars['String']['output']>;
  kind?: Maybe<Scalars['String']['output']>;
  maxUses?: Maybe<Scalars['Int']['output']>;
  newId?: Maybe<Scalars['JSON']['output']>;
  qrToken?: Maybe<Scalars['String']['output']>;
  recurrence?: Maybe<Scalars['JSON']['output']>;
  sender?: Maybe<Scalars['JSON']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  uses?: Maybe<Scalars['Int']['output']>;
  v?: Maybe<Scalars['Int']['output']>;
  validFrom?: Maybe<Scalars['String']['output']>;
  validTo?: Maybe<Scalars['String']['output']>;
  visitorName?: Maybe<Scalars['String']['output']>;
  visitorPhone?: Maybe<Scalars['String']['output']>;
};

export type PassHistoryRecordCreateInput = {
  code?: InputMaybe<Scalars['String']['input']>;
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdBy?: InputMaybe<Scalars['String']['input']>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  history_action?: InputMaybe<PassHistoryRecordHistoryActionType>;
  history_date?: InputMaybe<Scalars['String']['input']>;
  history_id?: InputMaybe<Scalars['String']['input']>;
  hostLocation?: InputMaybe<Scalars['String']['input']>;
  isRevoked?: InputMaybe<Scalars['Boolean']['input']>;
  issuedBy?: InputMaybe<Scalars['String']['input']>;
  kind?: InputMaybe<Scalars['String']['input']>;
  maxUses?: InputMaybe<Scalars['Int']['input']>;
  newId?: InputMaybe<Scalars['JSON']['input']>;
  qrToken?: InputMaybe<Scalars['String']['input']>;
  recurrence?: InputMaybe<Scalars['JSON']['input']>;
  sender?: InputMaybe<Scalars['JSON']['input']>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<Scalars['String']['input']>;
  uses?: InputMaybe<Scalars['Int']['input']>;
  v?: InputMaybe<Scalars['Int']['input']>;
  validFrom?: InputMaybe<Scalars['String']['input']>;
  validTo?: InputMaybe<Scalars['String']['input']>;
  visitorName?: InputMaybe<Scalars['String']['input']>;
  visitorPhone?: InputMaybe<Scalars['String']['input']>;
};

export enum PassHistoryRecordHistoryActionType {
  C = 'c',
  D = 'd',
  U = 'u'
}

export type PassHistoryRecordUpdateInput = {
  code?: InputMaybe<Scalars['String']['input']>;
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdBy?: InputMaybe<Scalars['String']['input']>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  history_action?: InputMaybe<PassHistoryRecordHistoryActionType>;
  history_date?: InputMaybe<Scalars['String']['input']>;
  history_id?: InputMaybe<Scalars['String']['input']>;
  hostLocation?: InputMaybe<Scalars['String']['input']>;
  isRevoked?: InputMaybe<Scalars['Boolean']['input']>;
  issuedBy?: InputMaybe<Scalars['String']['input']>;
  kind?: InputMaybe<Scalars['String']['input']>;
  maxUses?: InputMaybe<Scalars['Int']['input']>;
  newId?: InputMaybe<Scalars['JSON']['input']>;
  qrToken?: InputMaybe<Scalars['String']['input']>;
  recurrence?: InputMaybe<Scalars['JSON']['input']>;
  sender?: InputMaybe<Scalars['JSON']['input']>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<Scalars['String']['input']>;
  uses?: InputMaybe<Scalars['Int']['input']>;
  v?: InputMaybe<Scalars['Int']['input']>;
  validFrom?: InputMaybe<Scalars['String']['input']>;
  validTo?: InputMaybe<Scalars['String']['input']>;
  visitorName?: InputMaybe<Scalars['String']['input']>;
  visitorPhone?: InputMaybe<Scalars['String']['input']>;
};

export type PassHistoryRecordWhereInput = {
  AND?: InputMaybe<Array<InputMaybe<PassHistoryRecordWhereInput>>>;
  OR?: InputMaybe<Array<InputMaybe<PassHistoryRecordWhereInput>>>;
  code?: InputMaybe<Scalars['String']['input']>;
  code_contains?: InputMaybe<Scalars['String']['input']>;
  code_contains_i?: InputMaybe<Scalars['String']['input']>;
  code_ends_with?: InputMaybe<Scalars['String']['input']>;
  code_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  code_i?: InputMaybe<Scalars['String']['input']>;
  code_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  code_not?: InputMaybe<Scalars['String']['input']>;
  code_not_contains?: InputMaybe<Scalars['String']['input']>;
  code_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  code_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  code_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  code_not_i?: InputMaybe<Scalars['String']['input']>;
  code_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  code_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  code_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  code_starts_with?: InputMaybe<Scalars['String']['input']>;
  code_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdAt_gt?: InputMaybe<Scalars['String']['input']>;
  createdAt_gte?: InputMaybe<Scalars['String']['input']>;
  createdAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdAt_lt?: InputMaybe<Scalars['String']['input']>;
  createdAt_lte?: InputMaybe<Scalars['String']['input']>;
  createdAt_not?: InputMaybe<Scalars['String']['input']>;
  createdAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdBy?: InputMaybe<Scalars['String']['input']>;
  createdBy_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdBy_not?: InputMaybe<Scalars['String']['input']>;
  createdBy_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_gt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_gte?: InputMaybe<Scalars['String']['input']>;
  deletedAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  deletedAt_lt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_lte?: InputMaybe<Scalars['String']['input']>;
  deletedAt_not?: InputMaybe<Scalars['String']['input']>;
  deletedAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  dv_gt?: InputMaybe<Scalars['Int']['input']>;
  dv_gte?: InputMaybe<Scalars['Int']['input']>;
  dv_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  dv_lt?: InputMaybe<Scalars['Int']['input']>;
  dv_lte?: InputMaybe<Scalars['Int']['input']>;
  dv_not?: InputMaybe<Scalars['Int']['input']>;
  dv_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  history_action?: InputMaybe<PassHistoryRecordHistoryActionType>;
  history_action_in?: InputMaybe<Array<InputMaybe<PassHistoryRecordHistoryActionType>>>;
  history_action_not?: InputMaybe<PassHistoryRecordHistoryActionType>;
  history_action_not_in?: InputMaybe<Array<InputMaybe<PassHistoryRecordHistoryActionType>>>;
  history_date?: InputMaybe<Scalars['String']['input']>;
  history_date_gt?: InputMaybe<Scalars['String']['input']>;
  history_date_gte?: InputMaybe<Scalars['String']['input']>;
  history_date_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  history_date_lt?: InputMaybe<Scalars['String']['input']>;
  history_date_lte?: InputMaybe<Scalars['String']['input']>;
  history_date_not?: InputMaybe<Scalars['String']['input']>;
  history_date_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  history_id?: InputMaybe<Scalars['String']['input']>;
  history_id_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  history_id_not?: InputMaybe<Scalars['String']['input']>;
  history_id_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  hostLocation?: InputMaybe<Scalars['String']['input']>;
  hostLocation_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  hostLocation_not?: InputMaybe<Scalars['String']['input']>;
  hostLocation_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  id?: InputMaybe<Scalars['ID']['input']>;
  id_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  id_not?: InputMaybe<Scalars['ID']['input']>;
  id_not_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  isRevoked?: InputMaybe<Scalars['Boolean']['input']>;
  isRevoked_not?: InputMaybe<Scalars['Boolean']['input']>;
  issuedBy?: InputMaybe<Scalars['String']['input']>;
  issuedBy_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  issuedBy_not?: InputMaybe<Scalars['String']['input']>;
  issuedBy_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  kind?: InputMaybe<Scalars['String']['input']>;
  kind_contains?: InputMaybe<Scalars['String']['input']>;
  kind_contains_i?: InputMaybe<Scalars['String']['input']>;
  kind_ends_with?: InputMaybe<Scalars['String']['input']>;
  kind_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  kind_i?: InputMaybe<Scalars['String']['input']>;
  kind_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  kind_not?: InputMaybe<Scalars['String']['input']>;
  kind_not_contains?: InputMaybe<Scalars['String']['input']>;
  kind_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  kind_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  kind_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  kind_not_i?: InputMaybe<Scalars['String']['input']>;
  kind_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  kind_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  kind_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  kind_starts_with?: InputMaybe<Scalars['String']['input']>;
  kind_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  maxUses?: InputMaybe<Scalars['Int']['input']>;
  maxUses_gt?: InputMaybe<Scalars['Int']['input']>;
  maxUses_gte?: InputMaybe<Scalars['Int']['input']>;
  maxUses_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  maxUses_lt?: InputMaybe<Scalars['Int']['input']>;
  maxUses_lte?: InputMaybe<Scalars['Int']['input']>;
  maxUses_not?: InputMaybe<Scalars['Int']['input']>;
  maxUses_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  newId?: InputMaybe<Scalars['JSON']['input']>;
  newId_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  newId_not?: InputMaybe<Scalars['JSON']['input']>;
  newId_not_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  qrToken?: InputMaybe<Scalars['String']['input']>;
  qrToken_contains?: InputMaybe<Scalars['String']['input']>;
  qrToken_contains_i?: InputMaybe<Scalars['String']['input']>;
  qrToken_ends_with?: InputMaybe<Scalars['String']['input']>;
  qrToken_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  qrToken_i?: InputMaybe<Scalars['String']['input']>;
  qrToken_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  qrToken_not?: InputMaybe<Scalars['String']['input']>;
  qrToken_not_contains?: InputMaybe<Scalars['String']['input']>;
  qrToken_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  qrToken_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  qrToken_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  qrToken_not_i?: InputMaybe<Scalars['String']['input']>;
  qrToken_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  qrToken_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  qrToken_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  qrToken_starts_with?: InputMaybe<Scalars['String']['input']>;
  qrToken_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  recurrence?: InputMaybe<Scalars['JSON']['input']>;
  recurrence_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  recurrence_not?: InputMaybe<Scalars['JSON']['input']>;
  recurrence_not_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  sender?: InputMaybe<Scalars['JSON']['input']>;
  sender_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  sender_not?: InputMaybe<Scalars['JSON']['input']>;
  sender_not_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_gt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_gte?: InputMaybe<Scalars['String']['input']>;
  updatedAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedAt_lt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_lte?: InputMaybe<Scalars['String']['input']>;
  updatedAt_not?: InputMaybe<Scalars['String']['input']>;
  updatedAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedBy?: InputMaybe<Scalars['String']['input']>;
  updatedBy_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedBy_not?: InputMaybe<Scalars['String']['input']>;
  updatedBy_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  uses?: InputMaybe<Scalars['Int']['input']>;
  uses_gt?: InputMaybe<Scalars['Int']['input']>;
  uses_gte?: InputMaybe<Scalars['Int']['input']>;
  uses_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  uses_lt?: InputMaybe<Scalars['Int']['input']>;
  uses_lte?: InputMaybe<Scalars['Int']['input']>;
  uses_not?: InputMaybe<Scalars['Int']['input']>;
  uses_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  v?: InputMaybe<Scalars['Int']['input']>;
  v_gt?: InputMaybe<Scalars['Int']['input']>;
  v_gte?: InputMaybe<Scalars['Int']['input']>;
  v_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  v_lt?: InputMaybe<Scalars['Int']['input']>;
  v_lte?: InputMaybe<Scalars['Int']['input']>;
  v_not?: InputMaybe<Scalars['Int']['input']>;
  v_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  validFrom?: InputMaybe<Scalars['String']['input']>;
  validFrom_gt?: InputMaybe<Scalars['String']['input']>;
  validFrom_gte?: InputMaybe<Scalars['String']['input']>;
  validFrom_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  validFrom_lt?: InputMaybe<Scalars['String']['input']>;
  validFrom_lte?: InputMaybe<Scalars['String']['input']>;
  validFrom_not?: InputMaybe<Scalars['String']['input']>;
  validFrom_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  validTo?: InputMaybe<Scalars['String']['input']>;
  validTo_gt?: InputMaybe<Scalars['String']['input']>;
  validTo_gte?: InputMaybe<Scalars['String']['input']>;
  validTo_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  validTo_lt?: InputMaybe<Scalars['String']['input']>;
  validTo_lte?: InputMaybe<Scalars['String']['input']>;
  validTo_not?: InputMaybe<Scalars['String']['input']>;
  validTo_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  visitorName?: InputMaybe<Scalars['String']['input']>;
  visitorName_contains?: InputMaybe<Scalars['String']['input']>;
  visitorName_contains_i?: InputMaybe<Scalars['String']['input']>;
  visitorName_ends_with?: InputMaybe<Scalars['String']['input']>;
  visitorName_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  visitorName_i?: InputMaybe<Scalars['String']['input']>;
  visitorName_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  visitorName_not?: InputMaybe<Scalars['String']['input']>;
  visitorName_not_contains?: InputMaybe<Scalars['String']['input']>;
  visitorName_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  visitorName_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  visitorName_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  visitorName_not_i?: InputMaybe<Scalars['String']['input']>;
  visitorName_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  visitorName_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  visitorName_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  visitorName_starts_with?: InputMaybe<Scalars['String']['input']>;
  visitorName_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  visitorPhone?: InputMaybe<Scalars['String']['input']>;
  visitorPhone_contains?: InputMaybe<Scalars['String']['input']>;
  visitorPhone_contains_i?: InputMaybe<Scalars['String']['input']>;
  visitorPhone_ends_with?: InputMaybe<Scalars['String']['input']>;
  visitorPhone_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  visitorPhone_i?: InputMaybe<Scalars['String']['input']>;
  visitorPhone_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  visitorPhone_not?: InputMaybe<Scalars['String']['input']>;
  visitorPhone_not_contains?: InputMaybe<Scalars['String']['input']>;
  visitorPhone_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  visitorPhone_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  visitorPhone_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  visitorPhone_not_i?: InputMaybe<Scalars['String']['input']>;
  visitorPhone_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  visitorPhone_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  visitorPhone_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  visitorPhone_starts_with?: InputMaybe<Scalars['String']['input']>;
  visitorPhone_starts_with_i?: InputMaybe<Scalars['String']['input']>;
};

export type PassHistoryRecordWhereUniqueInput = {
  id: Scalars['ID']['input'];
};

export type PassHistoryRecordsCreateInput = {
  data?: InputMaybe<PassHistoryRecordCreateInput>;
};

export type PassHistoryRecordsUpdateInput = {
  data?: InputMaybe<PassHistoryRecordUpdateInput>;
  id: Scalars['ID']['input'];
};

export enum PassKindType {
  OneTime = 'one_time',
  Recurring = 'recurring'
}

export type PassRecurrenceInput = {
  daysOfWeek: Array<Scalars['Int']['input']>;
  fromTime: Scalars['String']['input'];
  toTime: Scalars['String']['input'];
};

export enum PassRejectReason {
  Expired = 'expired',
  NotFound = 'not_found',
  NotYetValid = 'not_yet_valid',
  OutsideTimeWindow = 'outside_time_window',
  Revoked = 'revoked',
  UsedUp = 'used_up',
  WrongSite = 'wrong_site'
}

export type PassRelateToOneInput = {
  connect?: InputMaybe<PassWhereUniqueInput>;
  create?: InputMaybe<PassCreateInput>;
  disconnect?: InputMaybe<PassWhereUniqueInput>;
  disconnectAll?: InputMaybe<Scalars['Boolean']['input']>;
};

export type PassUpdateInput = {
  code?: InputMaybe<Scalars['String']['input']>;
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdBy?: InputMaybe<UserRelateToOneInput>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  hostLocation?: InputMaybe<HostLocationRelateToOneInput>;
  isRevoked?: InputMaybe<Scalars['Boolean']['input']>;
  issuedBy?: InputMaybe<HostRelateToOneInput>;
  kind?: InputMaybe<PassKindType>;
  maxUses?: InputMaybe<Scalars['Int']['input']>;
  newId?: InputMaybe<Scalars['String']['input']>;
  qrToken?: InputMaybe<Scalars['String']['input']>;
  recurrence?: InputMaybe<Scalars['JSON']['input']>;
  sender?: InputMaybe<SenderFieldInput>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<UserRelateToOneInput>;
  uses?: InputMaybe<Scalars['Int']['input']>;
  v?: InputMaybe<Scalars['Int']['input']>;
  validFrom?: InputMaybe<Scalars['String']['input']>;
  validTo?: InputMaybe<Scalars['String']['input']>;
  visitorName?: InputMaybe<Scalars['String']['input']>;
  visitorPhone?: InputMaybe<Scalars['String']['input']>;
};

export type PassWhereInput = {
  AND?: InputMaybe<Array<InputMaybe<PassWhereInput>>>;
  OR?: InputMaybe<Array<InputMaybe<PassWhereInput>>>;
  code?: InputMaybe<Scalars['String']['input']>;
  code_contains?: InputMaybe<Scalars['String']['input']>;
  code_contains_i?: InputMaybe<Scalars['String']['input']>;
  code_ends_with?: InputMaybe<Scalars['String']['input']>;
  code_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  code_i?: InputMaybe<Scalars['String']['input']>;
  code_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  code_not?: InputMaybe<Scalars['String']['input']>;
  code_not_contains?: InputMaybe<Scalars['String']['input']>;
  code_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  code_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  code_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  code_not_i?: InputMaybe<Scalars['String']['input']>;
  code_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  code_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  code_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  code_starts_with?: InputMaybe<Scalars['String']['input']>;
  code_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdAt_gt?: InputMaybe<Scalars['String']['input']>;
  createdAt_gte?: InputMaybe<Scalars['String']['input']>;
  createdAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdAt_lt?: InputMaybe<Scalars['String']['input']>;
  createdAt_lte?: InputMaybe<Scalars['String']['input']>;
  createdAt_not?: InputMaybe<Scalars['String']['input']>;
  createdAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdBy?: InputMaybe<UserWhereInput>;
  createdBy_is_null?: InputMaybe<Scalars['Boolean']['input']>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_gt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_gte?: InputMaybe<Scalars['String']['input']>;
  deletedAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  deletedAt_lt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_lte?: InputMaybe<Scalars['String']['input']>;
  deletedAt_not?: InputMaybe<Scalars['String']['input']>;
  deletedAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  dv_gt?: InputMaybe<Scalars['Int']['input']>;
  dv_gte?: InputMaybe<Scalars['Int']['input']>;
  dv_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  dv_lt?: InputMaybe<Scalars['Int']['input']>;
  dv_lte?: InputMaybe<Scalars['Int']['input']>;
  dv_not?: InputMaybe<Scalars['Int']['input']>;
  dv_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  hostLocation?: InputMaybe<HostLocationWhereInput>;
  hostLocation_is_null?: InputMaybe<Scalars['Boolean']['input']>;
  id?: InputMaybe<Scalars['ID']['input']>;
  id_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  id_not?: InputMaybe<Scalars['ID']['input']>;
  id_not_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  isRevoked?: InputMaybe<Scalars['Boolean']['input']>;
  isRevoked_not?: InputMaybe<Scalars['Boolean']['input']>;
  issuedBy?: InputMaybe<HostWhereInput>;
  issuedBy_is_null?: InputMaybe<Scalars['Boolean']['input']>;
  kind?: InputMaybe<PassKindType>;
  kind_in?: InputMaybe<Array<InputMaybe<PassKindType>>>;
  kind_not?: InputMaybe<PassKindType>;
  kind_not_in?: InputMaybe<Array<InputMaybe<PassKindType>>>;
  maxUses?: InputMaybe<Scalars['Int']['input']>;
  maxUses_gt?: InputMaybe<Scalars['Int']['input']>;
  maxUses_gte?: InputMaybe<Scalars['Int']['input']>;
  maxUses_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  maxUses_lt?: InputMaybe<Scalars['Int']['input']>;
  maxUses_lte?: InputMaybe<Scalars['Int']['input']>;
  maxUses_not?: InputMaybe<Scalars['Int']['input']>;
  maxUses_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  newId?: InputMaybe<Scalars['String']['input']>;
  newId_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  newId_not?: InputMaybe<Scalars['String']['input']>;
  newId_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  qrToken?: InputMaybe<Scalars['String']['input']>;
  qrToken_contains?: InputMaybe<Scalars['String']['input']>;
  qrToken_contains_i?: InputMaybe<Scalars['String']['input']>;
  qrToken_ends_with?: InputMaybe<Scalars['String']['input']>;
  qrToken_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  qrToken_i?: InputMaybe<Scalars['String']['input']>;
  qrToken_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  qrToken_not?: InputMaybe<Scalars['String']['input']>;
  qrToken_not_contains?: InputMaybe<Scalars['String']['input']>;
  qrToken_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  qrToken_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  qrToken_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  qrToken_not_i?: InputMaybe<Scalars['String']['input']>;
  qrToken_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  qrToken_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  qrToken_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  qrToken_starts_with?: InputMaybe<Scalars['String']['input']>;
  qrToken_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  recurrence?: InputMaybe<Scalars['JSON']['input']>;
  recurrence_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  recurrence_not?: InputMaybe<Scalars['JSON']['input']>;
  recurrence_not_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  sender?: InputMaybe<SenderFieldInput>;
  sender_in?: InputMaybe<Array<InputMaybe<SenderFieldInput>>>;
  sender_not?: InputMaybe<SenderFieldInput>;
  sender_not_in?: InputMaybe<Array<InputMaybe<SenderFieldInput>>>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_gt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_gte?: InputMaybe<Scalars['String']['input']>;
  updatedAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedAt_lt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_lte?: InputMaybe<Scalars['String']['input']>;
  updatedAt_not?: InputMaybe<Scalars['String']['input']>;
  updatedAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedBy?: InputMaybe<UserWhereInput>;
  updatedBy_is_null?: InputMaybe<Scalars['Boolean']['input']>;
  uses?: InputMaybe<Scalars['Int']['input']>;
  uses_gt?: InputMaybe<Scalars['Int']['input']>;
  uses_gte?: InputMaybe<Scalars['Int']['input']>;
  uses_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  uses_lt?: InputMaybe<Scalars['Int']['input']>;
  uses_lte?: InputMaybe<Scalars['Int']['input']>;
  uses_not?: InputMaybe<Scalars['Int']['input']>;
  uses_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  v?: InputMaybe<Scalars['Int']['input']>;
  v_gt?: InputMaybe<Scalars['Int']['input']>;
  v_gte?: InputMaybe<Scalars['Int']['input']>;
  v_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  v_lt?: InputMaybe<Scalars['Int']['input']>;
  v_lte?: InputMaybe<Scalars['Int']['input']>;
  v_not?: InputMaybe<Scalars['Int']['input']>;
  v_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  validFrom?: InputMaybe<Scalars['String']['input']>;
  validFrom_gt?: InputMaybe<Scalars['String']['input']>;
  validFrom_gte?: InputMaybe<Scalars['String']['input']>;
  validFrom_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  validFrom_lt?: InputMaybe<Scalars['String']['input']>;
  validFrom_lte?: InputMaybe<Scalars['String']['input']>;
  validFrom_not?: InputMaybe<Scalars['String']['input']>;
  validFrom_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  validTo?: InputMaybe<Scalars['String']['input']>;
  validTo_gt?: InputMaybe<Scalars['String']['input']>;
  validTo_gte?: InputMaybe<Scalars['String']['input']>;
  validTo_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  validTo_lt?: InputMaybe<Scalars['String']['input']>;
  validTo_lte?: InputMaybe<Scalars['String']['input']>;
  validTo_not?: InputMaybe<Scalars['String']['input']>;
  validTo_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  visitorName?: InputMaybe<Scalars['String']['input']>;
  visitorName_contains?: InputMaybe<Scalars['String']['input']>;
  visitorName_contains_i?: InputMaybe<Scalars['String']['input']>;
  visitorName_ends_with?: InputMaybe<Scalars['String']['input']>;
  visitorName_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  visitorName_i?: InputMaybe<Scalars['String']['input']>;
  visitorName_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  visitorName_not?: InputMaybe<Scalars['String']['input']>;
  visitorName_not_contains?: InputMaybe<Scalars['String']['input']>;
  visitorName_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  visitorName_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  visitorName_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  visitorName_not_i?: InputMaybe<Scalars['String']['input']>;
  visitorName_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  visitorName_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  visitorName_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  visitorName_starts_with?: InputMaybe<Scalars['String']['input']>;
  visitorName_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  visitorPhone?: InputMaybe<Scalars['String']['input']>;
  visitorPhone_contains?: InputMaybe<Scalars['String']['input']>;
  visitorPhone_contains_i?: InputMaybe<Scalars['String']['input']>;
  visitorPhone_ends_with?: InputMaybe<Scalars['String']['input']>;
  visitorPhone_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  visitorPhone_i?: InputMaybe<Scalars['String']['input']>;
  visitorPhone_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  visitorPhone_not?: InputMaybe<Scalars['String']['input']>;
  visitorPhone_not_contains?: InputMaybe<Scalars['String']['input']>;
  visitorPhone_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  visitorPhone_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  visitorPhone_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  visitorPhone_not_i?: InputMaybe<Scalars['String']['input']>;
  visitorPhone_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  visitorPhone_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  visitorPhone_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  visitorPhone_starts_with?: InputMaybe<Scalars['String']['input']>;
  visitorPhone_starts_with_i?: InputMaybe<Scalars['String']['input']>;
};

export type PassWhereUniqueInput = {
  id: Scalars['ID']['input'];
};

export type PassesCreateInput = {
  data?: InputMaybe<PassCreateInput>;
};

export type PassesUpdateInput = {
  data?: InputMaybe<PassUpdateInput>;
  id: Scalars['ID']['input'];
};

export type PilotMetrics = {
  __typename?: 'PilotMetrics';
  activeGuardDevices: Scalars['Int']['output'];
  approvalResponseP50Sec?: Maybe<Scalars['Float']['output']>;
  approvalResponseP90Sec?: Maybe<Scalars['Float']['output']>;
  decidedWithinTimeoutShare?: Maybe<Scalars['Float']['output']>;
  deliveriesCollected: Scalars['Int']['output'];
  deliveriesLogged: Scalars['Int']['output'];
  entriesByDay: Scalars['JSON']['output'];
  from: Scalars['String']['output'];
  hostsSignedIn: Scalars['Int']['output'];
  hostsTotal: Scalars['Int']['output'];
  noResponseShare?: Maybe<Scalars['Float']['output']>;
  passEntries: Scalars['Int']['output'];
  regularVisitorEntries: Scalars['Int']['output'];
  siteId: Scalars['ID']['output'];
  to: Scalars['String']['output'];
  visitsByOutcome: Scalars['JSON']['output'];
  visitsByPurpose: Scalars['JSON']['output'];
  visitsTotal: Scalars['Int']['output'];
};

/**  A phone that receives gate pushes (FCM token on Android, APNs token on iOS). Written by registerPushDevice  */
export type PushDevice = {
  __typename?: 'PushDevice';
  /**
   * This virtual field will be resolved in one of the following ways (in this order):
   *  1. Execution of 'labelResolver' set on the PushDevice List config, or
   *  2. As an alias to the field set on 'labelField' in the PushDevice List config, or
   *  3. As an alias to a 'name' field on the PushDevice List (if one exists), or
   *  4. As an alias to the 'id' field on the PushDevice List.
   */
  _label_?: Maybe<Scalars['String']['output']>;
  /**  resident or guard  */
  app?: Maybe<PushDeviceAppType>;
  createdAt?: Maybe<Scalars['String']['output']>;
  /**  Identifies a user, which has created this record. It is a technical connection, that can represent real users, as well as automated systems (bots, scripts). This field should not participate in business logic.  */
  createdBy?: Maybe<User>;
  deletedAt?: Maybe<Scalars['String']['output']>;
  /**  Data structure Version  */
  dv?: Maybe<Scalars['Int']['output']>;
  id: Scalars['ID']['output'];
  newId?: Maybe<Scalars['String']['output']>;
  /**  ios or android  */
  platform?: Maybe<PushDevicePlatformType>;
  /**  Client-side device identification used for the anti-fraud detection. Example `{ "dv":1, "fingerprint":"VaxSw2aXZa"}`. Where the `fingerprint` should be the same for the same devices and it's not linked to the user ID. It's the device ID like browser / mobile application / remote system  */
  sender?: Maybe<SenderField>;
  /**  Push token  */
  token?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  /**  Identifies a user, which has updated this record. It is a technical connection, that can represent real users, as well as automated systems (bots, scripts). This field should not participate in business logic.  */
  updatedBy?: Maybe<User>;
  /**  Owner of the device  */
  user?: Maybe<User>;
  v?: Maybe<Scalars['Int']['output']>;
};

export enum PushDeviceAppType {
  Guard = 'guard',
  Resident = 'resident'
}

export type PushDeviceCreateInput = {
  app?: InputMaybe<PushDeviceAppType>;
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdBy?: InputMaybe<UserRelateToOneInput>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  newId?: InputMaybe<Scalars['String']['input']>;
  platform?: InputMaybe<PushDevicePlatformType>;
  sender?: InputMaybe<SenderFieldInput>;
  token?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<UserRelateToOneInput>;
  user?: InputMaybe<UserRelateToOneInput>;
  v?: InputMaybe<Scalars['Int']['input']>;
};

/**  A keystone list  */
export type PushDeviceHistoryRecord = {
  __typename?: 'PushDeviceHistoryRecord';
  /**
   * This virtual field will be resolved in one of the following ways (in this order):
   *  1. Execution of 'labelResolver' set on the PushDeviceHistoryRecord List config, or
   *  2. As an alias to the field set on 'labelField' in the PushDeviceHistoryRecord List config, or
   *  3. As an alias to a 'name' field on the PushDeviceHistoryRecord List (if one exists), or
   *  4. As an alias to the 'id' field on the PushDeviceHistoryRecord List.
   */
  _label_?: Maybe<Scalars['String']['output']>;
  app?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  deletedAt?: Maybe<Scalars['String']['output']>;
  dv?: Maybe<Scalars['Int']['output']>;
  history_action?: Maybe<PushDeviceHistoryRecordHistoryActionType>;
  history_date?: Maybe<Scalars['String']['output']>;
  history_id?: Maybe<Scalars['String']['output']>;
  id: Scalars['ID']['output'];
  newId?: Maybe<Scalars['JSON']['output']>;
  platform?: Maybe<Scalars['String']['output']>;
  sender?: Maybe<Scalars['JSON']['output']>;
  token?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  user?: Maybe<Scalars['String']['output']>;
  v?: Maybe<Scalars['Int']['output']>;
};

export type PushDeviceHistoryRecordCreateInput = {
  app?: InputMaybe<Scalars['String']['input']>;
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdBy?: InputMaybe<Scalars['String']['input']>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  history_action?: InputMaybe<PushDeviceHistoryRecordHistoryActionType>;
  history_date?: InputMaybe<Scalars['String']['input']>;
  history_id?: InputMaybe<Scalars['String']['input']>;
  newId?: InputMaybe<Scalars['JSON']['input']>;
  platform?: InputMaybe<Scalars['String']['input']>;
  sender?: InputMaybe<Scalars['JSON']['input']>;
  token?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<Scalars['String']['input']>;
  user?: InputMaybe<Scalars['String']['input']>;
  v?: InputMaybe<Scalars['Int']['input']>;
};

export enum PushDeviceHistoryRecordHistoryActionType {
  C = 'c',
  D = 'd',
  U = 'u'
}

export type PushDeviceHistoryRecordUpdateInput = {
  app?: InputMaybe<Scalars['String']['input']>;
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdBy?: InputMaybe<Scalars['String']['input']>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  history_action?: InputMaybe<PushDeviceHistoryRecordHistoryActionType>;
  history_date?: InputMaybe<Scalars['String']['input']>;
  history_id?: InputMaybe<Scalars['String']['input']>;
  newId?: InputMaybe<Scalars['JSON']['input']>;
  platform?: InputMaybe<Scalars['String']['input']>;
  sender?: InputMaybe<Scalars['JSON']['input']>;
  token?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<Scalars['String']['input']>;
  user?: InputMaybe<Scalars['String']['input']>;
  v?: InputMaybe<Scalars['Int']['input']>;
};

export type PushDeviceHistoryRecordWhereInput = {
  AND?: InputMaybe<Array<InputMaybe<PushDeviceHistoryRecordWhereInput>>>;
  OR?: InputMaybe<Array<InputMaybe<PushDeviceHistoryRecordWhereInput>>>;
  app?: InputMaybe<Scalars['String']['input']>;
  app_contains?: InputMaybe<Scalars['String']['input']>;
  app_contains_i?: InputMaybe<Scalars['String']['input']>;
  app_ends_with?: InputMaybe<Scalars['String']['input']>;
  app_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  app_i?: InputMaybe<Scalars['String']['input']>;
  app_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  app_not?: InputMaybe<Scalars['String']['input']>;
  app_not_contains?: InputMaybe<Scalars['String']['input']>;
  app_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  app_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  app_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  app_not_i?: InputMaybe<Scalars['String']['input']>;
  app_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  app_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  app_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  app_starts_with?: InputMaybe<Scalars['String']['input']>;
  app_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdAt_gt?: InputMaybe<Scalars['String']['input']>;
  createdAt_gte?: InputMaybe<Scalars['String']['input']>;
  createdAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdAt_lt?: InputMaybe<Scalars['String']['input']>;
  createdAt_lte?: InputMaybe<Scalars['String']['input']>;
  createdAt_not?: InputMaybe<Scalars['String']['input']>;
  createdAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdBy?: InputMaybe<Scalars['String']['input']>;
  createdBy_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdBy_not?: InputMaybe<Scalars['String']['input']>;
  createdBy_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_gt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_gte?: InputMaybe<Scalars['String']['input']>;
  deletedAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  deletedAt_lt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_lte?: InputMaybe<Scalars['String']['input']>;
  deletedAt_not?: InputMaybe<Scalars['String']['input']>;
  deletedAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  dv_gt?: InputMaybe<Scalars['Int']['input']>;
  dv_gte?: InputMaybe<Scalars['Int']['input']>;
  dv_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  dv_lt?: InputMaybe<Scalars['Int']['input']>;
  dv_lte?: InputMaybe<Scalars['Int']['input']>;
  dv_not?: InputMaybe<Scalars['Int']['input']>;
  dv_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  history_action?: InputMaybe<PushDeviceHistoryRecordHistoryActionType>;
  history_action_in?: InputMaybe<Array<InputMaybe<PushDeviceHistoryRecordHistoryActionType>>>;
  history_action_not?: InputMaybe<PushDeviceHistoryRecordHistoryActionType>;
  history_action_not_in?: InputMaybe<Array<InputMaybe<PushDeviceHistoryRecordHistoryActionType>>>;
  history_date?: InputMaybe<Scalars['String']['input']>;
  history_date_gt?: InputMaybe<Scalars['String']['input']>;
  history_date_gte?: InputMaybe<Scalars['String']['input']>;
  history_date_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  history_date_lt?: InputMaybe<Scalars['String']['input']>;
  history_date_lte?: InputMaybe<Scalars['String']['input']>;
  history_date_not?: InputMaybe<Scalars['String']['input']>;
  history_date_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  history_id?: InputMaybe<Scalars['String']['input']>;
  history_id_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  history_id_not?: InputMaybe<Scalars['String']['input']>;
  history_id_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  id?: InputMaybe<Scalars['ID']['input']>;
  id_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  id_not?: InputMaybe<Scalars['ID']['input']>;
  id_not_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  newId?: InputMaybe<Scalars['JSON']['input']>;
  newId_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  newId_not?: InputMaybe<Scalars['JSON']['input']>;
  newId_not_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  platform?: InputMaybe<Scalars['String']['input']>;
  platform_contains?: InputMaybe<Scalars['String']['input']>;
  platform_contains_i?: InputMaybe<Scalars['String']['input']>;
  platform_ends_with?: InputMaybe<Scalars['String']['input']>;
  platform_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  platform_i?: InputMaybe<Scalars['String']['input']>;
  platform_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  platform_not?: InputMaybe<Scalars['String']['input']>;
  platform_not_contains?: InputMaybe<Scalars['String']['input']>;
  platform_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  platform_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  platform_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  platform_not_i?: InputMaybe<Scalars['String']['input']>;
  platform_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  platform_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  platform_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  platform_starts_with?: InputMaybe<Scalars['String']['input']>;
  platform_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  sender?: InputMaybe<Scalars['JSON']['input']>;
  sender_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  sender_not?: InputMaybe<Scalars['JSON']['input']>;
  sender_not_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  token?: InputMaybe<Scalars['String']['input']>;
  token_contains?: InputMaybe<Scalars['String']['input']>;
  token_contains_i?: InputMaybe<Scalars['String']['input']>;
  token_ends_with?: InputMaybe<Scalars['String']['input']>;
  token_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  token_i?: InputMaybe<Scalars['String']['input']>;
  token_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  token_not?: InputMaybe<Scalars['String']['input']>;
  token_not_contains?: InputMaybe<Scalars['String']['input']>;
  token_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  token_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  token_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  token_not_i?: InputMaybe<Scalars['String']['input']>;
  token_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  token_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  token_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  token_starts_with?: InputMaybe<Scalars['String']['input']>;
  token_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_gt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_gte?: InputMaybe<Scalars['String']['input']>;
  updatedAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedAt_lt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_lte?: InputMaybe<Scalars['String']['input']>;
  updatedAt_not?: InputMaybe<Scalars['String']['input']>;
  updatedAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedBy?: InputMaybe<Scalars['String']['input']>;
  updatedBy_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedBy_not?: InputMaybe<Scalars['String']['input']>;
  updatedBy_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  user?: InputMaybe<Scalars['String']['input']>;
  user_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  user_not?: InputMaybe<Scalars['String']['input']>;
  user_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  v?: InputMaybe<Scalars['Int']['input']>;
  v_gt?: InputMaybe<Scalars['Int']['input']>;
  v_gte?: InputMaybe<Scalars['Int']['input']>;
  v_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  v_lt?: InputMaybe<Scalars['Int']['input']>;
  v_lte?: InputMaybe<Scalars['Int']['input']>;
  v_not?: InputMaybe<Scalars['Int']['input']>;
  v_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
};

export type PushDeviceHistoryRecordWhereUniqueInput = {
  id: Scalars['ID']['input'];
};

export type PushDeviceHistoryRecordsCreateInput = {
  data?: InputMaybe<PushDeviceHistoryRecordCreateInput>;
};

export type PushDeviceHistoryRecordsUpdateInput = {
  data?: InputMaybe<PushDeviceHistoryRecordUpdateInput>;
  id: Scalars['ID']['input'];
};

export enum PushDevicePlatformType {
  Android = 'android',
  Ios = 'ios'
}

export type PushDeviceUpdateInput = {
  app?: InputMaybe<PushDeviceAppType>;
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdBy?: InputMaybe<UserRelateToOneInput>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  newId?: InputMaybe<Scalars['String']['input']>;
  platform?: InputMaybe<PushDevicePlatformType>;
  sender?: InputMaybe<SenderFieldInput>;
  token?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<UserRelateToOneInput>;
  user?: InputMaybe<UserRelateToOneInput>;
  v?: InputMaybe<Scalars['Int']['input']>;
};

export type PushDeviceWhereInput = {
  AND?: InputMaybe<Array<InputMaybe<PushDeviceWhereInput>>>;
  OR?: InputMaybe<Array<InputMaybe<PushDeviceWhereInput>>>;
  app?: InputMaybe<PushDeviceAppType>;
  app_in?: InputMaybe<Array<InputMaybe<PushDeviceAppType>>>;
  app_not?: InputMaybe<PushDeviceAppType>;
  app_not_in?: InputMaybe<Array<InputMaybe<PushDeviceAppType>>>;
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdAt_gt?: InputMaybe<Scalars['String']['input']>;
  createdAt_gte?: InputMaybe<Scalars['String']['input']>;
  createdAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdAt_lt?: InputMaybe<Scalars['String']['input']>;
  createdAt_lte?: InputMaybe<Scalars['String']['input']>;
  createdAt_not?: InputMaybe<Scalars['String']['input']>;
  createdAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdBy?: InputMaybe<UserWhereInput>;
  createdBy_is_null?: InputMaybe<Scalars['Boolean']['input']>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_gt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_gte?: InputMaybe<Scalars['String']['input']>;
  deletedAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  deletedAt_lt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_lte?: InputMaybe<Scalars['String']['input']>;
  deletedAt_not?: InputMaybe<Scalars['String']['input']>;
  deletedAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  dv_gt?: InputMaybe<Scalars['Int']['input']>;
  dv_gte?: InputMaybe<Scalars['Int']['input']>;
  dv_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  dv_lt?: InputMaybe<Scalars['Int']['input']>;
  dv_lte?: InputMaybe<Scalars['Int']['input']>;
  dv_not?: InputMaybe<Scalars['Int']['input']>;
  dv_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  id?: InputMaybe<Scalars['ID']['input']>;
  id_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  id_not?: InputMaybe<Scalars['ID']['input']>;
  id_not_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  newId?: InputMaybe<Scalars['String']['input']>;
  newId_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  newId_not?: InputMaybe<Scalars['String']['input']>;
  newId_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  platform?: InputMaybe<PushDevicePlatformType>;
  platform_in?: InputMaybe<Array<InputMaybe<PushDevicePlatformType>>>;
  platform_not?: InputMaybe<PushDevicePlatformType>;
  platform_not_in?: InputMaybe<Array<InputMaybe<PushDevicePlatformType>>>;
  sender?: InputMaybe<SenderFieldInput>;
  sender_in?: InputMaybe<Array<InputMaybe<SenderFieldInput>>>;
  sender_not?: InputMaybe<SenderFieldInput>;
  sender_not_in?: InputMaybe<Array<InputMaybe<SenderFieldInput>>>;
  token?: InputMaybe<Scalars['String']['input']>;
  token_contains?: InputMaybe<Scalars['String']['input']>;
  token_contains_i?: InputMaybe<Scalars['String']['input']>;
  token_ends_with?: InputMaybe<Scalars['String']['input']>;
  token_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  token_i?: InputMaybe<Scalars['String']['input']>;
  token_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  token_not?: InputMaybe<Scalars['String']['input']>;
  token_not_contains?: InputMaybe<Scalars['String']['input']>;
  token_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  token_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  token_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  token_not_i?: InputMaybe<Scalars['String']['input']>;
  token_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  token_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  token_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  token_starts_with?: InputMaybe<Scalars['String']['input']>;
  token_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_gt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_gte?: InputMaybe<Scalars['String']['input']>;
  updatedAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedAt_lt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_lte?: InputMaybe<Scalars['String']['input']>;
  updatedAt_not?: InputMaybe<Scalars['String']['input']>;
  updatedAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedBy?: InputMaybe<UserWhereInput>;
  updatedBy_is_null?: InputMaybe<Scalars['Boolean']['input']>;
  user?: InputMaybe<UserWhereInput>;
  user_is_null?: InputMaybe<Scalars['Boolean']['input']>;
  v?: InputMaybe<Scalars['Int']['input']>;
  v_gt?: InputMaybe<Scalars['Int']['input']>;
  v_gte?: InputMaybe<Scalars['Int']['input']>;
  v_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  v_lt?: InputMaybe<Scalars['Int']['input']>;
  v_lte?: InputMaybe<Scalars['Int']['input']>;
  v_not?: InputMaybe<Scalars['Int']['input']>;
  v_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
};

export type PushDeviceWhereUniqueInput = {
  id: Scalars['ID']['input'];
};

export type PushDevicesCreateInput = {
  data?: InputMaybe<PushDeviceCreateInput>;
};

export type PushDevicesUpdateInput = {
  data?: InputMaybe<PushDeviceUpdateInput>;
  id: Scalars['ID']['input'];
};

export type Query = {
  __typename?: 'Query';
  /**  Search for the Attendance item with the matching ID.  */
  Attendance?: Maybe<Attendance>;
  /**  Search for the AttendanceHistoryRecord item with the matching ID.  */
  AttendanceHistoryRecord?: Maybe<AttendanceHistoryRecord>;
  /**  Search for the Delivery item with the matching ID.  */
  Delivery?: Maybe<Delivery>;
  /**  Search for the DeliveryHistoryRecord item with the matching ID.  */
  DeliveryHistoryRecord?: Maybe<DeliveryHistoryRecord>;
  /**  Search for the EntryLog item with the matching ID.  */
  EntryLog?: Maybe<EntryLog>;
  /**  Search for the EntryLogHistoryRecord item with the matching ID.  */
  EntryLogHistoryRecord?: Maybe<EntryLogHistoryRecord>;
  /**  Search for the Gate item with the matching ID.  */
  Gate?: Maybe<Gate>;
  /**  Search for the GateHistoryRecord item with the matching ID.  */
  GateHistoryRecord?: Maybe<GateHistoryRecord>;
  /**  Search for the GuardDevice item with the matching ID.  */
  GuardDevice?: Maybe<GuardDevice>;
  /**  Search for the GuardDeviceHistoryRecord item with the matching ID.  */
  GuardDeviceHistoryRecord?: Maybe<GuardDeviceHistoryRecord>;
  /**  Search for the GuardPin item with the matching ID.  */
  GuardPin?: Maybe<GuardPin>;
  /**  Search for the GuardPinHistoryRecord item with the matching ID.  */
  GuardPinHistoryRecord?: Maybe<GuardPinHistoryRecord>;
  /**  Search for the Host item with the matching ID.  */
  Host?: Maybe<Host>;
  /**  Search for the HostHistoryRecord item with the matching ID.  */
  HostHistoryRecord?: Maybe<HostHistoryRecord>;
  /**  Search for the HostLocation item with the matching ID.  */
  HostLocation?: Maybe<HostLocation>;
  /**  Search for the HostLocationHistoryRecord item with the matching ID.  */
  HostLocationHistoryRecord?: Maybe<HostLocationHistoryRecord>;
  /**  Search for the HouseholdInvite item with the matching ID.  */
  HouseholdInvite?: Maybe<HouseholdInvite>;
  /**  Search for the HouseholdInviteHistoryRecord item with the matching ID.  */
  HouseholdInviteHistoryRecord?: Maybe<HouseholdInviteHistoryRecord>;
  /**  Search for the Pass item with the matching ID.  */
  Pass?: Maybe<Pass>;
  /**  Search for the PassHistoryRecord item with the matching ID.  */
  PassHistoryRecord?: Maybe<PassHistoryRecord>;
  /**  Search for the PushDevice item with the matching ID.  */
  PushDevice?: Maybe<PushDevice>;
  /**  Search for the PushDeviceHistoryRecord item with the matching ID.  */
  PushDeviceHistoryRecord?: Maybe<PushDeviceHistoryRecord>;
  /**  Search for the RegularVisitor item with the matching ID.  */
  RegularVisitor?: Maybe<RegularVisitor>;
  /**  Search for the RegularVisitorHistoryRecord item with the matching ID.  */
  RegularVisitorHistoryRecord?: Maybe<RegularVisitorHistoryRecord>;
  /**  Search for the Site item with the matching ID.  */
  Site?: Maybe<Site>;
  /**  Search for the SiteAdmin item with the matching ID.  */
  SiteAdmin?: Maybe<SiteAdmin>;
  /**  Search for the SiteAdminHistoryRecord item with the matching ID.  */
  SiteAdminHistoryRecord?: Maybe<SiteAdminHistoryRecord>;
  /**  Search for the SiteHistoryRecord item with the matching ID.  */
  SiteHistoryRecord?: Maybe<SiteHistoryRecord>;
  /**  Search for the User item with the matching ID.  */
  User?: Maybe<User>;
  /**  Search for the UserHistoryRecord item with the matching ID.  */
  UserHistoryRecord?: Maybe<UserHistoryRecord>;
  /**  Search for the Visit item with the matching ID.  */
  Visit?: Maybe<Visit>;
  /**  Search for the VisitHistoryRecord item with the matching ID.  */
  VisitHistoryRecord?: Maybe<VisitHistoryRecord>;
  /**  Retrieve the meta-data for the AttendanceHistoryRecord list.  */
  _AttendanceHistoryRecordsMeta?: Maybe<_ListMeta>;
  /**  Retrieve the meta-data for the Attendance list.  */
  _AttendancesMeta?: Maybe<_ListMeta>;
  /**  Retrieve the meta-data for the Delivery list.  */
  _DeliveriesMeta?: Maybe<_ListMeta>;
  /**  Retrieve the meta-data for the DeliveryHistoryRecord list.  */
  _DeliveryHistoryRecordsMeta?: Maybe<_ListMeta>;
  /**  Retrieve the meta-data for the EntryLogHistoryRecord list.  */
  _EntryLogHistoryRecordsMeta?: Maybe<_ListMeta>;
  /**  Retrieve the meta-data for the EntryLog list.  */
  _EntryLogsMeta?: Maybe<_ListMeta>;
  /**  Retrieve the meta-data for the GateHistoryRecord list.  */
  _GateHistoryRecordsMeta?: Maybe<_ListMeta>;
  /**  Retrieve the meta-data for the Gate list.  */
  _GatesMeta?: Maybe<_ListMeta>;
  /**  Retrieve the meta-data for the GuardDeviceHistoryRecord list.  */
  _GuardDeviceHistoryRecordsMeta?: Maybe<_ListMeta>;
  /**  Retrieve the meta-data for the GuardDevice list.  */
  _GuardDevicesMeta?: Maybe<_ListMeta>;
  /**  Retrieve the meta-data for the GuardPinHistoryRecord list.  */
  _GuardPinHistoryRecordsMeta?: Maybe<_ListMeta>;
  /**  Retrieve the meta-data for the GuardPin list.  */
  _GuardPinsMeta?: Maybe<_ListMeta>;
  /**  Retrieve the meta-data for the HostHistoryRecord list.  */
  _HostHistoryRecordsMeta?: Maybe<_ListMeta>;
  /**  Retrieve the meta-data for the HostLocationHistoryRecord list.  */
  _HostLocationHistoryRecordsMeta?: Maybe<_ListMeta>;
  /**  Retrieve the meta-data for the HostLocation list.  */
  _HostLocationsMeta?: Maybe<_ListMeta>;
  /**  Retrieve the meta-data for the Host list.  */
  _HostsMeta?: Maybe<_ListMeta>;
  /**  Retrieve the meta-data for the HouseholdInviteHistoryRecord list.  */
  _HouseholdInviteHistoryRecordsMeta?: Maybe<_ListMeta>;
  /**  Retrieve the meta-data for the HouseholdInvite list.  */
  _HouseholdInvitesMeta?: Maybe<_ListMeta>;
  /**  Retrieve the meta-data for the PassHistoryRecord list.  */
  _PassHistoryRecordsMeta?: Maybe<_ListMeta>;
  /**  Retrieve the meta-data for the Pass list.  */
  _PassesMeta?: Maybe<_ListMeta>;
  /**  Retrieve the meta-data for the PushDeviceHistoryRecord list.  */
  _PushDeviceHistoryRecordsMeta?: Maybe<_ListMeta>;
  /**  Retrieve the meta-data for the PushDevice list.  */
  _PushDevicesMeta?: Maybe<_ListMeta>;
  /**  Retrieve the meta-data for the RegularVisitorHistoryRecord list.  */
  _RegularVisitorHistoryRecordsMeta?: Maybe<_ListMeta>;
  /**  Retrieve the meta-data for the RegularVisitor list.  */
  _RegularVisitorsMeta?: Maybe<_ListMeta>;
  /**  Retrieve the meta-data for the SiteAdminHistoryRecord list.  */
  _SiteAdminHistoryRecordsMeta?: Maybe<_ListMeta>;
  /**  Retrieve the meta-data for the SiteAdmin list.  */
  _SiteAdminsMeta?: Maybe<_ListMeta>;
  /**  Retrieve the meta-data for the SiteHistoryRecord list.  */
  _SiteHistoryRecordsMeta?: Maybe<_ListMeta>;
  /**  Retrieve the meta-data for the Site list.  */
  _SitesMeta?: Maybe<_ListMeta>;
  /**  Retrieve the meta-data for the UserHistoryRecord list.  */
  _UserHistoryRecordsMeta?: Maybe<_ListMeta>;
  /**  Retrieve the meta-data for the User list.  */
  _UsersMeta?: Maybe<_ListMeta>;
  /**  Retrieve the meta-data for the VisitHistoryRecord list.  */
  _VisitHistoryRecordsMeta?: Maybe<_ListMeta>;
  /**  Retrieve the meta-data for the Visit list.  */
  _VisitsMeta?: Maybe<_ListMeta>;
  /**  Perform a meta-query on all AttendanceHistoryRecord items which match the where clause.  */
  _allAttendanceHistoryRecordsMeta?: Maybe<_QueryMeta>;
  /**  Perform a meta-query on all Attendance items which match the where clause.  */
  _allAttendancesMeta?: Maybe<_QueryMeta>;
  /**  Perform a meta-query on all Delivery items which match the where clause.  */
  _allDeliveriesMeta?: Maybe<_QueryMeta>;
  /**  Perform a meta-query on all DeliveryHistoryRecord items which match the where clause.  */
  _allDeliveryHistoryRecordsMeta?: Maybe<_QueryMeta>;
  /**  Perform a meta-query on all EntryLogHistoryRecord items which match the where clause.  */
  _allEntryLogHistoryRecordsMeta?: Maybe<_QueryMeta>;
  /**  Perform a meta-query on all EntryLog items which match the where clause.  */
  _allEntryLogsMeta?: Maybe<_QueryMeta>;
  /**  Perform a meta-query on all GateHistoryRecord items which match the where clause.  */
  _allGateHistoryRecordsMeta?: Maybe<_QueryMeta>;
  /**  Perform a meta-query on all Gate items which match the where clause.  */
  _allGatesMeta?: Maybe<_QueryMeta>;
  /**  Perform a meta-query on all GuardDeviceHistoryRecord items which match the where clause.  */
  _allGuardDeviceHistoryRecordsMeta?: Maybe<_QueryMeta>;
  /**  Perform a meta-query on all GuardDevice items which match the where clause.  */
  _allGuardDevicesMeta?: Maybe<_QueryMeta>;
  /**  Perform a meta-query on all GuardPinHistoryRecord items which match the where clause.  */
  _allGuardPinHistoryRecordsMeta?: Maybe<_QueryMeta>;
  /**  Perform a meta-query on all GuardPin items which match the where clause.  */
  _allGuardPinsMeta?: Maybe<_QueryMeta>;
  /**  Perform a meta-query on all HostHistoryRecord items which match the where clause.  */
  _allHostHistoryRecordsMeta?: Maybe<_QueryMeta>;
  /**  Perform a meta-query on all HostLocationHistoryRecord items which match the where clause.  */
  _allHostLocationHistoryRecordsMeta?: Maybe<_QueryMeta>;
  /**  Perform a meta-query on all HostLocation items which match the where clause.  */
  _allHostLocationsMeta?: Maybe<_QueryMeta>;
  /**  Perform a meta-query on all Host items which match the where clause.  */
  _allHostsMeta?: Maybe<_QueryMeta>;
  /**  Perform a meta-query on all HouseholdInviteHistoryRecord items which match the where clause.  */
  _allHouseholdInviteHistoryRecordsMeta?: Maybe<_QueryMeta>;
  /**  Perform a meta-query on all HouseholdInvite items which match the where clause.  */
  _allHouseholdInvitesMeta?: Maybe<_QueryMeta>;
  /**  Perform a meta-query on all PassHistoryRecord items which match the where clause.  */
  _allPassHistoryRecordsMeta?: Maybe<_QueryMeta>;
  /**  Perform a meta-query on all Pass items which match the where clause.  */
  _allPassesMeta?: Maybe<_QueryMeta>;
  /**  Perform a meta-query on all PushDeviceHistoryRecord items which match the where clause.  */
  _allPushDeviceHistoryRecordsMeta?: Maybe<_QueryMeta>;
  /**  Perform a meta-query on all PushDevice items which match the where clause.  */
  _allPushDevicesMeta?: Maybe<_QueryMeta>;
  /**  Perform a meta-query on all RegularVisitorHistoryRecord items which match the where clause.  */
  _allRegularVisitorHistoryRecordsMeta?: Maybe<_QueryMeta>;
  /**  Perform a meta-query on all RegularVisitor items which match the where clause.  */
  _allRegularVisitorsMeta?: Maybe<_QueryMeta>;
  /**  Perform a meta-query on all SiteAdminHistoryRecord items which match the where clause.  */
  _allSiteAdminHistoryRecordsMeta?: Maybe<_QueryMeta>;
  /**  Perform a meta-query on all SiteAdmin items which match the where clause.  */
  _allSiteAdminsMeta?: Maybe<_QueryMeta>;
  /**  Perform a meta-query on all SiteHistoryRecord items which match the where clause.  */
  _allSiteHistoryRecordsMeta?: Maybe<_QueryMeta>;
  /**  Perform a meta-query on all Site items which match the where clause.  */
  _allSitesMeta?: Maybe<_QueryMeta>;
  /**  Perform a meta-query on all UserHistoryRecord items which match the where clause.  */
  _allUserHistoryRecordsMeta?: Maybe<_QueryMeta>;
  /**  Perform a meta-query on all User items which match the where clause.  */
  _allUsersMeta?: Maybe<_QueryMeta>;
  /**  Perform a meta-query on all VisitHistoryRecord items which match the where clause.  */
  _allVisitHistoryRecordsMeta?: Maybe<_QueryMeta>;
  /**  Perform a meta-query on all Visit items which match the where clause.  */
  _allVisitsMeta?: Maybe<_QueryMeta>;
  /**  Retrieve the meta-data for all lists.  */
  _ksListsMeta?: Maybe<Array<Maybe<_ListMeta>>>;
  /**  Search for all AttendanceHistoryRecord items which match the where clause.  */
  allAttendanceHistoryRecords?: Maybe<Array<Maybe<AttendanceHistoryRecord>>>;
  /**  Search for all Attendance items which match the where clause.  */
  allAttendances?: Maybe<Array<Maybe<Attendance>>>;
  /**  Search for all Delivery items which match the where clause.  */
  allDeliveries?: Maybe<Array<Maybe<Delivery>>>;
  /**  Search for all DeliveryHistoryRecord items which match the where clause.  */
  allDeliveryHistoryRecords?: Maybe<Array<Maybe<DeliveryHistoryRecord>>>;
  /**  Search for all EntryLogHistoryRecord items which match the where clause.  */
  allEntryLogHistoryRecords?: Maybe<Array<Maybe<EntryLogHistoryRecord>>>;
  /**  Search for all EntryLog items which match the where clause.  */
  allEntryLogs?: Maybe<Array<Maybe<EntryLog>>>;
  /**  Search for all GateHistoryRecord items which match the where clause.  */
  allGateHistoryRecords?: Maybe<Array<Maybe<GateHistoryRecord>>>;
  /**  Search for all Gate items which match the where clause.  */
  allGates?: Maybe<Array<Maybe<Gate>>>;
  /**  Search for all GuardDeviceHistoryRecord items which match the where clause.  */
  allGuardDeviceHistoryRecords?: Maybe<Array<Maybe<GuardDeviceHistoryRecord>>>;
  /**  Search for all GuardDevice items which match the where clause.  */
  allGuardDevices?: Maybe<Array<Maybe<GuardDevice>>>;
  /**  Search for all GuardPinHistoryRecord items which match the where clause.  */
  allGuardPinHistoryRecords?: Maybe<Array<Maybe<GuardPinHistoryRecord>>>;
  /**  Search for all GuardPin items which match the where clause.  */
  allGuardPins?: Maybe<Array<Maybe<GuardPin>>>;
  /**  Search for all HostHistoryRecord items which match the where clause.  */
  allHostHistoryRecords?: Maybe<Array<Maybe<HostHistoryRecord>>>;
  /**  Search for all HostLocationHistoryRecord items which match the where clause.  */
  allHostLocationHistoryRecords?: Maybe<Array<Maybe<HostLocationHistoryRecord>>>;
  /**  Search for all HostLocation items which match the where clause.  */
  allHostLocations?: Maybe<Array<Maybe<HostLocation>>>;
  /**  Search for all Host items which match the where clause.  */
  allHosts?: Maybe<Array<Maybe<Host>>>;
  /**  Search for all HouseholdInviteHistoryRecord items which match the where clause.  */
  allHouseholdInviteHistoryRecords?: Maybe<Array<Maybe<HouseholdInviteHistoryRecord>>>;
  /**  Search for all HouseholdInvite items which match the where clause.  */
  allHouseholdInvites?: Maybe<Array<Maybe<HouseholdInvite>>>;
  /**  Search for all PassHistoryRecord items which match the where clause.  */
  allPassHistoryRecords?: Maybe<Array<Maybe<PassHistoryRecord>>>;
  /**  Search for all Pass items which match the where clause.  */
  allPasses?: Maybe<Array<Maybe<Pass>>>;
  /**  Search for all PushDeviceHistoryRecord items which match the where clause.  */
  allPushDeviceHistoryRecords?: Maybe<Array<Maybe<PushDeviceHistoryRecord>>>;
  /**  Search for all PushDevice items which match the where clause.  */
  allPushDevices?: Maybe<Array<Maybe<PushDevice>>>;
  /**  Search for all RegularVisitorHistoryRecord items which match the where clause.  */
  allRegularVisitorHistoryRecords?: Maybe<Array<Maybe<RegularVisitorHistoryRecord>>>;
  /**  Search for all RegularVisitor items which match the where clause.  */
  allRegularVisitors?: Maybe<Array<Maybe<RegularVisitor>>>;
  /**  Search for all SiteAdminHistoryRecord items which match the where clause.  */
  allSiteAdminHistoryRecords?: Maybe<Array<Maybe<SiteAdminHistoryRecord>>>;
  /**  Search for all SiteAdmin items which match the where clause.  */
  allSiteAdmins?: Maybe<Array<Maybe<SiteAdmin>>>;
  /**  Search for all SiteHistoryRecord items which match the where clause.  */
  allSiteHistoryRecords?: Maybe<Array<Maybe<SiteHistoryRecord>>>;
  /**  Search for all Site items which match the where clause.  */
  allSites?: Maybe<Array<Maybe<Site>>>;
  /**  Search for all UserHistoryRecord items which match the where clause.  */
  allUserHistoryRecords?: Maybe<Array<Maybe<UserHistoryRecord>>>;
  /**  Search for all User items which match the where clause.  */
  allUsers?: Maybe<Array<Maybe<User>>>;
  /**  Search for all VisitHistoryRecord items which match the where clause.  */
  allVisitHistoryRecords?: Maybe<Array<Maybe<VisitHistoryRecord>>>;
  /**  Search for all Visit items which match the where clause.  */
  allVisits?: Maybe<Array<Maybe<Visit>>>;
  /** The version of the Keystone application serving this API. */
  appVersion?: Maybe<Scalars['String']['output']>;
  /** Days present in a month (YYYY-MM) for a regular visitor, in the site timezone */
  attendanceMonth: AttendanceMonth;
  authenticatedUser?: Maybe<User>;
  /** Hosts of a location, in escalation order. Guards get phones only once a visit there escalated past level 1 or ended no_response in the last 30 minutes */
  hostsForLocation: Array<HostContact>;
  /** The hosts of a flat or department, managers first. For its members and site admins */
  householdMembers: Array<HouseholdMember>;
  /** Open entries (no exit yet) at the gate's site, newest first */
  insideNow: Array<EntryLog>;
  me?: Maybe<Me>;
  /** Hashed passes and regular-visitor codes valid in the next 24 hours, for offline checks on the guard phone */
  offlineSnapshot: OfflineSnapshot;
  /** Pilot numbers for one site over [from, to): approval response times, outcomes, entries, adoption. Site admins only */
  pilotMetrics: PilotMetrics;
};


export type QueryAttendanceArgs = {
  where: AttendanceWhereUniqueInput;
};


export type QueryAttendanceHistoryRecordArgs = {
  where: AttendanceHistoryRecordWhereUniqueInput;
};


export type QueryDeliveryArgs = {
  where: DeliveryWhereUniqueInput;
};


export type QueryDeliveryHistoryRecordArgs = {
  where: DeliveryHistoryRecordWhereUniqueInput;
};


export type QueryEntryLogArgs = {
  where: EntryLogWhereUniqueInput;
};


export type QueryEntryLogHistoryRecordArgs = {
  where: EntryLogHistoryRecordWhereUniqueInput;
};


export type QueryGateArgs = {
  where: GateWhereUniqueInput;
};


export type QueryGateHistoryRecordArgs = {
  where: GateHistoryRecordWhereUniqueInput;
};


export type QueryGuardDeviceArgs = {
  where: GuardDeviceWhereUniqueInput;
};


export type QueryGuardDeviceHistoryRecordArgs = {
  where: GuardDeviceHistoryRecordWhereUniqueInput;
};


export type QueryGuardPinArgs = {
  where: GuardPinWhereUniqueInput;
};


export type QueryGuardPinHistoryRecordArgs = {
  where: GuardPinHistoryRecordWhereUniqueInput;
};


export type QueryHostArgs = {
  where: HostWhereUniqueInput;
};


export type QueryHostHistoryRecordArgs = {
  where: HostHistoryRecordWhereUniqueInput;
};


export type QueryHostLocationArgs = {
  where: HostLocationWhereUniqueInput;
};


export type QueryHostLocationHistoryRecordArgs = {
  where: HostLocationHistoryRecordWhereUniqueInput;
};


export type QueryHouseholdInviteArgs = {
  where: HouseholdInviteWhereUniqueInput;
};


export type QueryHouseholdInviteHistoryRecordArgs = {
  where: HouseholdInviteHistoryRecordWhereUniqueInput;
};


export type QueryPassArgs = {
  where: PassWhereUniqueInput;
};


export type QueryPassHistoryRecordArgs = {
  where: PassHistoryRecordWhereUniqueInput;
};


export type QueryPushDeviceArgs = {
  where: PushDeviceWhereUniqueInput;
};


export type QueryPushDeviceHistoryRecordArgs = {
  where: PushDeviceHistoryRecordWhereUniqueInput;
};


export type QueryRegularVisitorArgs = {
  where: RegularVisitorWhereUniqueInput;
};


export type QueryRegularVisitorHistoryRecordArgs = {
  where: RegularVisitorHistoryRecordWhereUniqueInput;
};


export type QuerySiteArgs = {
  where: SiteWhereUniqueInput;
};


export type QuerySiteAdminArgs = {
  where: SiteAdminWhereUniqueInput;
};


export type QuerySiteAdminHistoryRecordArgs = {
  where: SiteAdminHistoryRecordWhereUniqueInput;
};


export type QuerySiteHistoryRecordArgs = {
  where: SiteHistoryRecordWhereUniqueInput;
};


export type QueryUserArgs = {
  where: UserWhereUniqueInput;
};


export type QueryUserHistoryRecordArgs = {
  where: UserHistoryRecordWhereUniqueInput;
};


export type QueryVisitArgs = {
  where: VisitWhereUniqueInput;
};


export type QueryVisitHistoryRecordArgs = {
  where: VisitHistoryRecordWhereUniqueInput;
};


export type Query_AllAttendanceHistoryRecordsMetaArgs = {
  first?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  skip?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Array<SortAttendanceHistoryRecordsBy>>;
  where?: InputMaybe<AttendanceHistoryRecordWhereInput>;
};


export type Query_AllAttendancesMetaArgs = {
  first?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  skip?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Array<SortAttendancesBy>>;
  where?: InputMaybe<AttendanceWhereInput>;
};


export type Query_AllDeliveriesMetaArgs = {
  first?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  skip?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Array<SortDeliveriesBy>>;
  where?: InputMaybe<DeliveryWhereInput>;
};


export type Query_AllDeliveryHistoryRecordsMetaArgs = {
  first?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  skip?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Array<SortDeliveryHistoryRecordsBy>>;
  where?: InputMaybe<DeliveryHistoryRecordWhereInput>;
};


export type Query_AllEntryLogHistoryRecordsMetaArgs = {
  first?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  skip?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Array<SortEntryLogHistoryRecordsBy>>;
  where?: InputMaybe<EntryLogHistoryRecordWhereInput>;
};


export type Query_AllEntryLogsMetaArgs = {
  first?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  skip?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Array<SortEntryLogsBy>>;
  where?: InputMaybe<EntryLogWhereInput>;
};


export type Query_AllGateHistoryRecordsMetaArgs = {
  first?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  skip?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Array<SortGateHistoryRecordsBy>>;
  where?: InputMaybe<GateHistoryRecordWhereInput>;
};


export type Query_AllGatesMetaArgs = {
  first?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  skip?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Array<SortGatesBy>>;
  where?: InputMaybe<GateWhereInput>;
};


export type Query_AllGuardDeviceHistoryRecordsMetaArgs = {
  first?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  skip?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Array<SortGuardDeviceHistoryRecordsBy>>;
  where?: InputMaybe<GuardDeviceHistoryRecordWhereInput>;
};


export type Query_AllGuardDevicesMetaArgs = {
  first?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  skip?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Array<SortGuardDevicesBy>>;
  where?: InputMaybe<GuardDeviceWhereInput>;
};


export type Query_AllGuardPinHistoryRecordsMetaArgs = {
  first?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  skip?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Array<SortGuardPinHistoryRecordsBy>>;
  where?: InputMaybe<GuardPinHistoryRecordWhereInput>;
};


export type Query_AllGuardPinsMetaArgs = {
  first?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  skip?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Array<SortGuardPinsBy>>;
  where?: InputMaybe<GuardPinWhereInput>;
};


export type Query_AllHostHistoryRecordsMetaArgs = {
  first?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  skip?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Array<SortHostHistoryRecordsBy>>;
  where?: InputMaybe<HostHistoryRecordWhereInput>;
};


export type Query_AllHostLocationHistoryRecordsMetaArgs = {
  first?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  skip?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Array<SortHostLocationHistoryRecordsBy>>;
  where?: InputMaybe<HostLocationHistoryRecordWhereInput>;
};


export type Query_AllHostLocationsMetaArgs = {
  first?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  skip?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Array<SortHostLocationsBy>>;
  where?: InputMaybe<HostLocationWhereInput>;
};


export type Query_AllHostsMetaArgs = {
  first?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  skip?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Array<SortHostsBy>>;
  where?: InputMaybe<HostWhereInput>;
};


export type Query_AllHouseholdInviteHistoryRecordsMetaArgs = {
  first?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  skip?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Array<SortHouseholdInviteHistoryRecordsBy>>;
  where?: InputMaybe<HouseholdInviteHistoryRecordWhereInput>;
};


export type Query_AllHouseholdInvitesMetaArgs = {
  first?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  skip?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Array<SortHouseholdInvitesBy>>;
  where?: InputMaybe<HouseholdInviteWhereInput>;
};


export type Query_AllPassHistoryRecordsMetaArgs = {
  first?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  skip?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Array<SortPassHistoryRecordsBy>>;
  where?: InputMaybe<PassHistoryRecordWhereInput>;
};


export type Query_AllPassesMetaArgs = {
  first?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  skip?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Array<SortPassesBy>>;
  where?: InputMaybe<PassWhereInput>;
};


export type Query_AllPushDeviceHistoryRecordsMetaArgs = {
  first?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  skip?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Array<SortPushDeviceHistoryRecordsBy>>;
  where?: InputMaybe<PushDeviceHistoryRecordWhereInput>;
};


export type Query_AllPushDevicesMetaArgs = {
  first?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  skip?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Array<SortPushDevicesBy>>;
  where?: InputMaybe<PushDeviceWhereInput>;
};


export type Query_AllRegularVisitorHistoryRecordsMetaArgs = {
  first?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  skip?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Array<SortRegularVisitorHistoryRecordsBy>>;
  where?: InputMaybe<RegularVisitorHistoryRecordWhereInput>;
};


export type Query_AllRegularVisitorsMetaArgs = {
  first?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  skip?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Array<SortRegularVisitorsBy>>;
  where?: InputMaybe<RegularVisitorWhereInput>;
};


export type Query_AllSiteAdminHistoryRecordsMetaArgs = {
  first?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  skip?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Array<SortSiteAdminHistoryRecordsBy>>;
  where?: InputMaybe<SiteAdminHistoryRecordWhereInput>;
};


export type Query_AllSiteAdminsMetaArgs = {
  first?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  skip?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Array<SortSiteAdminsBy>>;
  where?: InputMaybe<SiteAdminWhereInput>;
};


export type Query_AllSiteHistoryRecordsMetaArgs = {
  first?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  skip?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Array<SortSiteHistoryRecordsBy>>;
  where?: InputMaybe<SiteHistoryRecordWhereInput>;
};


export type Query_AllSitesMetaArgs = {
  first?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  skip?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Array<SortSitesBy>>;
  where?: InputMaybe<SiteWhereInput>;
};


export type Query_AllUserHistoryRecordsMetaArgs = {
  first?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  skip?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Array<SortUserHistoryRecordsBy>>;
  where?: InputMaybe<UserHistoryRecordWhereInput>;
};


export type Query_AllUsersMetaArgs = {
  first?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  skip?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Array<SortUsersBy>>;
  where?: InputMaybe<UserWhereInput>;
};


export type Query_AllVisitHistoryRecordsMetaArgs = {
  first?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  skip?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Array<SortVisitHistoryRecordsBy>>;
  where?: InputMaybe<VisitHistoryRecordWhereInput>;
};


export type Query_AllVisitsMetaArgs = {
  first?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  skip?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Array<SortVisitsBy>>;
  where?: InputMaybe<VisitWhereInput>;
};


export type Query_KsListsMetaArgs = {
  where?: InputMaybe<_KsListsMetaInput>;
};


export type QueryAllAttendanceHistoryRecordsArgs = {
  first?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  skip?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Array<SortAttendanceHistoryRecordsBy>>;
  where?: InputMaybe<AttendanceHistoryRecordWhereInput>;
};


export type QueryAllAttendancesArgs = {
  first?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  skip?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Array<SortAttendancesBy>>;
  where?: InputMaybe<AttendanceWhereInput>;
};


export type QueryAllDeliveriesArgs = {
  first?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  skip?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Array<SortDeliveriesBy>>;
  where?: InputMaybe<DeliveryWhereInput>;
};


export type QueryAllDeliveryHistoryRecordsArgs = {
  first?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  skip?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Array<SortDeliveryHistoryRecordsBy>>;
  where?: InputMaybe<DeliveryHistoryRecordWhereInput>;
};


export type QueryAllEntryLogHistoryRecordsArgs = {
  first?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  skip?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Array<SortEntryLogHistoryRecordsBy>>;
  where?: InputMaybe<EntryLogHistoryRecordWhereInput>;
};


export type QueryAllEntryLogsArgs = {
  first?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  skip?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Array<SortEntryLogsBy>>;
  where?: InputMaybe<EntryLogWhereInput>;
};


export type QueryAllGateHistoryRecordsArgs = {
  first?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  skip?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Array<SortGateHistoryRecordsBy>>;
  where?: InputMaybe<GateHistoryRecordWhereInput>;
};


export type QueryAllGatesArgs = {
  first?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  skip?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Array<SortGatesBy>>;
  where?: InputMaybe<GateWhereInput>;
};


export type QueryAllGuardDeviceHistoryRecordsArgs = {
  first?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  skip?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Array<SortGuardDeviceHistoryRecordsBy>>;
  where?: InputMaybe<GuardDeviceHistoryRecordWhereInput>;
};


export type QueryAllGuardDevicesArgs = {
  first?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  skip?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Array<SortGuardDevicesBy>>;
  where?: InputMaybe<GuardDeviceWhereInput>;
};


export type QueryAllGuardPinHistoryRecordsArgs = {
  first?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  skip?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Array<SortGuardPinHistoryRecordsBy>>;
  where?: InputMaybe<GuardPinHistoryRecordWhereInput>;
};


export type QueryAllGuardPinsArgs = {
  first?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  skip?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Array<SortGuardPinsBy>>;
  where?: InputMaybe<GuardPinWhereInput>;
};


export type QueryAllHostHistoryRecordsArgs = {
  first?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  skip?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Array<SortHostHistoryRecordsBy>>;
  where?: InputMaybe<HostHistoryRecordWhereInput>;
};


export type QueryAllHostLocationHistoryRecordsArgs = {
  first?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  skip?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Array<SortHostLocationHistoryRecordsBy>>;
  where?: InputMaybe<HostLocationHistoryRecordWhereInput>;
};


export type QueryAllHostLocationsArgs = {
  first?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  skip?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Array<SortHostLocationsBy>>;
  where?: InputMaybe<HostLocationWhereInput>;
};


export type QueryAllHostsArgs = {
  first?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  skip?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Array<SortHostsBy>>;
  where?: InputMaybe<HostWhereInput>;
};


export type QueryAllHouseholdInviteHistoryRecordsArgs = {
  first?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  skip?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Array<SortHouseholdInviteHistoryRecordsBy>>;
  where?: InputMaybe<HouseholdInviteHistoryRecordWhereInput>;
};


export type QueryAllHouseholdInvitesArgs = {
  first?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  skip?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Array<SortHouseholdInvitesBy>>;
  where?: InputMaybe<HouseholdInviteWhereInput>;
};


export type QueryAllPassHistoryRecordsArgs = {
  first?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  skip?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Array<SortPassHistoryRecordsBy>>;
  where?: InputMaybe<PassHistoryRecordWhereInput>;
};


export type QueryAllPassesArgs = {
  first?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  skip?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Array<SortPassesBy>>;
  where?: InputMaybe<PassWhereInput>;
};


export type QueryAllPushDeviceHistoryRecordsArgs = {
  first?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  skip?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Array<SortPushDeviceHistoryRecordsBy>>;
  where?: InputMaybe<PushDeviceHistoryRecordWhereInput>;
};


export type QueryAllPushDevicesArgs = {
  first?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  skip?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Array<SortPushDevicesBy>>;
  where?: InputMaybe<PushDeviceWhereInput>;
};


export type QueryAllRegularVisitorHistoryRecordsArgs = {
  first?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  skip?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Array<SortRegularVisitorHistoryRecordsBy>>;
  where?: InputMaybe<RegularVisitorHistoryRecordWhereInput>;
};


export type QueryAllRegularVisitorsArgs = {
  first?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  skip?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Array<SortRegularVisitorsBy>>;
  where?: InputMaybe<RegularVisitorWhereInput>;
};


export type QueryAllSiteAdminHistoryRecordsArgs = {
  first?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  skip?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Array<SortSiteAdminHistoryRecordsBy>>;
  where?: InputMaybe<SiteAdminHistoryRecordWhereInput>;
};


export type QueryAllSiteAdminsArgs = {
  first?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  skip?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Array<SortSiteAdminsBy>>;
  where?: InputMaybe<SiteAdminWhereInput>;
};


export type QueryAllSiteHistoryRecordsArgs = {
  first?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  skip?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Array<SortSiteHistoryRecordsBy>>;
  where?: InputMaybe<SiteHistoryRecordWhereInput>;
};


export type QueryAllSitesArgs = {
  first?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  skip?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Array<SortSitesBy>>;
  where?: InputMaybe<SiteWhereInput>;
};


export type QueryAllUserHistoryRecordsArgs = {
  first?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  skip?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Array<SortUserHistoryRecordsBy>>;
  where?: InputMaybe<UserHistoryRecordWhereInput>;
};


export type QueryAllUsersArgs = {
  first?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  skip?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Array<SortUsersBy>>;
  where?: InputMaybe<UserWhereInput>;
};


export type QueryAllVisitHistoryRecordsArgs = {
  first?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  skip?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Array<SortVisitHistoryRecordsBy>>;
  where?: InputMaybe<VisitHistoryRecordWhereInput>;
};


export type QueryAllVisitsArgs = {
  first?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  skip?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Array<SortVisitsBy>>;
  where?: InputMaybe<VisitWhereInput>;
};


export type QueryAttendanceMonthArgs = {
  month: Scalars['String']['input'];
  regularVisitorId: Scalars['ID']['input'];
};


export type QueryHostsForLocationArgs = {
  hostLocationId: Scalars['ID']['input'];
};


export type QueryHouseholdMembersArgs = {
  hostLocationId: Scalars['ID']['input'];
};


export type QueryInsideNowArgs = {
  gateId: Scalars['ID']['input'];
};


export type QueryOfflineSnapshotArgs = {
  gateId: Scalars['ID']['input'];
};


export type QueryPilotMetricsArgs = {
  from: Scalars['String']['input'];
  siteId: Scalars['ID']['input'];
  to: Scalars['String']['input'];
};

export type RegenerateCollectionOtpInput = {
  deliveryId: Scalars['ID']['input'];
};

export type RegisterPushDeviceInput = {
  app: PushDeviceAppType;
  platform: PushDevicePlatformType;
  token: Scalars['String']['input'];
};

/**  Someone who enters regularly: daily help in a society, a contract worker in a factory. Create with createRegularVisitor (accessCode and qrToken are generated)  */
export type RegularVisitor = {
  __typename?: 'RegularVisitor';
  _hostLocationsMeta?: Maybe<_QueryMeta>;
  /**
   * This virtual field will be resolved in one of the following ways (in this order):
   *  1. Execution of 'labelResolver' set on the RegularVisitor List config, or
   *  2. As an alias to the field set on 'labelField' in the RegularVisitor List config, or
   *  3. As an alias to a 'name' field on the RegularVisitor List (if one exists), or
   *  4. As an alias to the 'id' field on the RegularVisitor List.
   */
  _label_?: Maybe<Scalars['String']['output']>;
  /**  6 digits, unique within the site. Generated. Hidden from guards  */
  accessCode?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  /**  Identifies a user, which has created this record. It is a technical connection, that can represent real users, as well as automated systems (bots, scripts). This field should not participate in business logic.  */
  createdBy?: Maybe<User>;
  deletedAt?: Maybe<Scalars['String']['output']>;
  /**  Data structure Version  */
  dv?: Maybe<Scalars['Int']['output']>;
  /**  Push the linked hosts on every entry  */
  entryAlertsEnabled?: Maybe<Scalars['Boolean']['output']>;
  /**  Flats or departments they work for  */
  hostLocations: Array<HostLocation>;
  id: Scalars['ID']['output'];
  /**  Inactive regular visitors are refused at the gate  */
  isActive?: Maybe<Scalars['Boolean']['output']>;
  /**  True while checked in and not yet out  */
  isInside?: Maybe<Scalars['Boolean']['output']>;
  /**  Full name  */
  name?: Maybe<Scalars['String']['output']>;
  newId?: Maybe<Scalars['String']['output']>;
  /**  Factory contract workers: entry is refused after this date  */
  permitExpiresOn?: Maybe<Scalars['String']['output']>;
  /**  Phone  */
  phone?: Maybe<Scalars['String']['output']>;
  /**  Photo for the guard to recognise them  */
  photo?: Maybe<File>;
  /**  Token for their QR card. Generated. Hidden from guards  */
  qrToken?: Maybe<Scalars['String']['output']>;
  /**  maid, driver, cook, contractor, ...  */
  role?: Maybe<RegularVisitorRoleType>;
  /**  Client-side device identification used for the anti-fraud detection. Example `{ "dv":1, "fingerprint":"VaxSw2aXZa"}`. Where the `fingerprint` should be the same for the same devices and it's not linked to the user ID. It's the device ID like browser / mobile application / remote system  */
  sender?: Maybe<SenderField>;
  /**  Site  */
  site?: Maybe<Site>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  /**  Identifies a user, which has updated this record. It is a technical connection, that can represent real users, as well as automated systems (bots, scripts). This field should not participate in business logic.  */
  updatedBy?: Maybe<User>;
  v?: Maybe<Scalars['Int']['output']>;
};


/**  Someone who enters regularly: daily help in a society, a contract worker in a factory. Create with createRegularVisitor (accessCode and qrToken are generated)  */
export type RegularVisitor_HostLocationsMetaArgs = {
  first?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  skip?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Array<SortHostLocationsBy>>;
  where?: InputMaybe<HostLocationWhereInput>;
};


/**  Someone who enters regularly: daily help in a society, a contract worker in a factory. Create with createRegularVisitor (accessCode and qrToken are generated)  */
export type RegularVisitorHostLocationsArgs = {
  first?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  skip?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Array<SortHostLocationsBy>>;
  where?: InputMaybe<HostLocationWhereInput>;
};

export type RegularVisitorCodeInput = {
  clientRequestId?: InputMaybe<Scalars['String']['input']>;
  code?: InputMaybe<Scalars['String']['input']>;
  gateId: Scalars['ID']['input'];
  qrToken?: InputMaybe<Scalars['String']['input']>;
};

export type RegularVisitorCreateInput = {
  accessCode?: InputMaybe<Scalars['String']['input']>;
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdBy?: InputMaybe<UserRelateToOneInput>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  entryAlertsEnabled?: InputMaybe<Scalars['Boolean']['input']>;
  hostLocations?: InputMaybe<HostLocationRelateToManyInput>;
  isActive?: InputMaybe<Scalars['Boolean']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  newId?: InputMaybe<Scalars['String']['input']>;
  permitExpiresOn?: InputMaybe<Scalars['String']['input']>;
  phone?: InputMaybe<Scalars['String']['input']>;
  photo?: InputMaybe<Scalars['FileMeta']['input']>;
  qrToken?: InputMaybe<Scalars['String']['input']>;
  role?: InputMaybe<RegularVisitorRoleType>;
  sender?: InputMaybe<SenderFieldInput>;
  site?: InputMaybe<SiteRelateToOneInput>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<UserRelateToOneInput>;
  v?: InputMaybe<Scalars['Int']['input']>;
};

/**  A keystone list  */
export type RegularVisitorHistoryRecord = {
  __typename?: 'RegularVisitorHistoryRecord';
  /**
   * This virtual field will be resolved in one of the following ways (in this order):
   *  1. Execution of 'labelResolver' set on the RegularVisitorHistoryRecord List config, or
   *  2. As an alias to the field set on 'labelField' in the RegularVisitorHistoryRecord List config, or
   *  3. As an alias to a 'name' field on the RegularVisitorHistoryRecord List (if one exists), or
   *  4. As an alias to the 'id' field on the RegularVisitorHistoryRecord List.
   */
  _label_?: Maybe<Scalars['String']['output']>;
  accessCode?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  deletedAt?: Maybe<Scalars['String']['output']>;
  dv?: Maybe<Scalars['Int']['output']>;
  entryAlertsEnabled?: Maybe<Scalars['Boolean']['output']>;
  history_action?: Maybe<RegularVisitorHistoryRecordHistoryActionType>;
  history_date?: Maybe<Scalars['String']['output']>;
  history_id?: Maybe<Scalars['String']['output']>;
  id: Scalars['ID']['output'];
  isActive?: Maybe<Scalars['Boolean']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  newId?: Maybe<Scalars['JSON']['output']>;
  permitExpiresOn?: Maybe<Scalars['String']['output']>;
  phone?: Maybe<Scalars['String']['output']>;
  photo?: Maybe<Scalars['JSON']['output']>;
  qrToken?: Maybe<Scalars['String']['output']>;
  role?: Maybe<Scalars['String']['output']>;
  sender?: Maybe<Scalars['JSON']['output']>;
  site?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  v?: Maybe<Scalars['Int']['output']>;
};

export type RegularVisitorHistoryRecordCreateInput = {
  accessCode?: InputMaybe<Scalars['String']['input']>;
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdBy?: InputMaybe<Scalars['String']['input']>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  entryAlertsEnabled?: InputMaybe<Scalars['Boolean']['input']>;
  history_action?: InputMaybe<RegularVisitorHistoryRecordHistoryActionType>;
  history_date?: InputMaybe<Scalars['String']['input']>;
  history_id?: InputMaybe<Scalars['String']['input']>;
  isActive?: InputMaybe<Scalars['Boolean']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  newId?: InputMaybe<Scalars['JSON']['input']>;
  permitExpiresOn?: InputMaybe<Scalars['String']['input']>;
  phone?: InputMaybe<Scalars['String']['input']>;
  photo?: InputMaybe<Scalars['JSON']['input']>;
  qrToken?: InputMaybe<Scalars['String']['input']>;
  role?: InputMaybe<Scalars['String']['input']>;
  sender?: InputMaybe<Scalars['JSON']['input']>;
  site?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<Scalars['String']['input']>;
  v?: InputMaybe<Scalars['Int']['input']>;
};

export enum RegularVisitorHistoryRecordHistoryActionType {
  C = 'c',
  D = 'd',
  U = 'u'
}

export type RegularVisitorHistoryRecordUpdateInput = {
  accessCode?: InputMaybe<Scalars['String']['input']>;
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdBy?: InputMaybe<Scalars['String']['input']>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  entryAlertsEnabled?: InputMaybe<Scalars['Boolean']['input']>;
  history_action?: InputMaybe<RegularVisitorHistoryRecordHistoryActionType>;
  history_date?: InputMaybe<Scalars['String']['input']>;
  history_id?: InputMaybe<Scalars['String']['input']>;
  isActive?: InputMaybe<Scalars['Boolean']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  newId?: InputMaybe<Scalars['JSON']['input']>;
  permitExpiresOn?: InputMaybe<Scalars['String']['input']>;
  phone?: InputMaybe<Scalars['String']['input']>;
  photo?: InputMaybe<Scalars['JSON']['input']>;
  qrToken?: InputMaybe<Scalars['String']['input']>;
  role?: InputMaybe<Scalars['String']['input']>;
  sender?: InputMaybe<Scalars['JSON']['input']>;
  site?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<Scalars['String']['input']>;
  v?: InputMaybe<Scalars['Int']['input']>;
};

export type RegularVisitorHistoryRecordWhereInput = {
  AND?: InputMaybe<Array<InputMaybe<RegularVisitorHistoryRecordWhereInput>>>;
  OR?: InputMaybe<Array<InputMaybe<RegularVisitorHistoryRecordWhereInput>>>;
  accessCode?: InputMaybe<Scalars['String']['input']>;
  accessCode_contains?: InputMaybe<Scalars['String']['input']>;
  accessCode_contains_i?: InputMaybe<Scalars['String']['input']>;
  accessCode_ends_with?: InputMaybe<Scalars['String']['input']>;
  accessCode_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  accessCode_i?: InputMaybe<Scalars['String']['input']>;
  accessCode_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  accessCode_not?: InputMaybe<Scalars['String']['input']>;
  accessCode_not_contains?: InputMaybe<Scalars['String']['input']>;
  accessCode_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  accessCode_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  accessCode_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  accessCode_not_i?: InputMaybe<Scalars['String']['input']>;
  accessCode_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  accessCode_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  accessCode_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  accessCode_starts_with?: InputMaybe<Scalars['String']['input']>;
  accessCode_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdAt_gt?: InputMaybe<Scalars['String']['input']>;
  createdAt_gte?: InputMaybe<Scalars['String']['input']>;
  createdAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdAt_lt?: InputMaybe<Scalars['String']['input']>;
  createdAt_lte?: InputMaybe<Scalars['String']['input']>;
  createdAt_not?: InputMaybe<Scalars['String']['input']>;
  createdAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdBy?: InputMaybe<Scalars['String']['input']>;
  createdBy_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdBy_not?: InputMaybe<Scalars['String']['input']>;
  createdBy_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_gt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_gte?: InputMaybe<Scalars['String']['input']>;
  deletedAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  deletedAt_lt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_lte?: InputMaybe<Scalars['String']['input']>;
  deletedAt_not?: InputMaybe<Scalars['String']['input']>;
  deletedAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  dv_gt?: InputMaybe<Scalars['Int']['input']>;
  dv_gte?: InputMaybe<Scalars['Int']['input']>;
  dv_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  dv_lt?: InputMaybe<Scalars['Int']['input']>;
  dv_lte?: InputMaybe<Scalars['Int']['input']>;
  dv_not?: InputMaybe<Scalars['Int']['input']>;
  dv_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  entryAlertsEnabled?: InputMaybe<Scalars['Boolean']['input']>;
  entryAlertsEnabled_not?: InputMaybe<Scalars['Boolean']['input']>;
  history_action?: InputMaybe<RegularVisitorHistoryRecordHistoryActionType>;
  history_action_in?: InputMaybe<Array<InputMaybe<RegularVisitorHistoryRecordHistoryActionType>>>;
  history_action_not?: InputMaybe<RegularVisitorHistoryRecordHistoryActionType>;
  history_action_not_in?: InputMaybe<Array<InputMaybe<RegularVisitorHistoryRecordHistoryActionType>>>;
  history_date?: InputMaybe<Scalars['String']['input']>;
  history_date_gt?: InputMaybe<Scalars['String']['input']>;
  history_date_gte?: InputMaybe<Scalars['String']['input']>;
  history_date_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  history_date_lt?: InputMaybe<Scalars['String']['input']>;
  history_date_lte?: InputMaybe<Scalars['String']['input']>;
  history_date_not?: InputMaybe<Scalars['String']['input']>;
  history_date_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  history_id?: InputMaybe<Scalars['String']['input']>;
  history_id_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  history_id_not?: InputMaybe<Scalars['String']['input']>;
  history_id_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  id?: InputMaybe<Scalars['ID']['input']>;
  id_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  id_not?: InputMaybe<Scalars['ID']['input']>;
  id_not_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  isActive?: InputMaybe<Scalars['Boolean']['input']>;
  isActive_not?: InputMaybe<Scalars['Boolean']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  name_contains?: InputMaybe<Scalars['String']['input']>;
  name_contains_i?: InputMaybe<Scalars['String']['input']>;
  name_ends_with?: InputMaybe<Scalars['String']['input']>;
  name_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  name_i?: InputMaybe<Scalars['String']['input']>;
  name_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  name_not?: InputMaybe<Scalars['String']['input']>;
  name_not_contains?: InputMaybe<Scalars['String']['input']>;
  name_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  name_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  name_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  name_not_i?: InputMaybe<Scalars['String']['input']>;
  name_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  name_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  name_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  name_starts_with?: InputMaybe<Scalars['String']['input']>;
  name_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  newId?: InputMaybe<Scalars['JSON']['input']>;
  newId_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  newId_not?: InputMaybe<Scalars['JSON']['input']>;
  newId_not_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  permitExpiresOn?: InputMaybe<Scalars['String']['input']>;
  permitExpiresOn_gt?: InputMaybe<Scalars['String']['input']>;
  permitExpiresOn_gte?: InputMaybe<Scalars['String']['input']>;
  permitExpiresOn_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  permitExpiresOn_lt?: InputMaybe<Scalars['String']['input']>;
  permitExpiresOn_lte?: InputMaybe<Scalars['String']['input']>;
  permitExpiresOn_not?: InputMaybe<Scalars['String']['input']>;
  permitExpiresOn_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  phone?: InputMaybe<Scalars['String']['input']>;
  phone_contains?: InputMaybe<Scalars['String']['input']>;
  phone_contains_i?: InputMaybe<Scalars['String']['input']>;
  phone_ends_with?: InputMaybe<Scalars['String']['input']>;
  phone_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  phone_i?: InputMaybe<Scalars['String']['input']>;
  phone_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  phone_not?: InputMaybe<Scalars['String']['input']>;
  phone_not_contains?: InputMaybe<Scalars['String']['input']>;
  phone_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  phone_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  phone_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  phone_not_i?: InputMaybe<Scalars['String']['input']>;
  phone_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  phone_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  phone_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  phone_starts_with?: InputMaybe<Scalars['String']['input']>;
  phone_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  photo?: InputMaybe<Scalars['JSON']['input']>;
  photo_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  photo_not?: InputMaybe<Scalars['JSON']['input']>;
  photo_not_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  qrToken?: InputMaybe<Scalars['String']['input']>;
  qrToken_contains?: InputMaybe<Scalars['String']['input']>;
  qrToken_contains_i?: InputMaybe<Scalars['String']['input']>;
  qrToken_ends_with?: InputMaybe<Scalars['String']['input']>;
  qrToken_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  qrToken_i?: InputMaybe<Scalars['String']['input']>;
  qrToken_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  qrToken_not?: InputMaybe<Scalars['String']['input']>;
  qrToken_not_contains?: InputMaybe<Scalars['String']['input']>;
  qrToken_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  qrToken_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  qrToken_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  qrToken_not_i?: InputMaybe<Scalars['String']['input']>;
  qrToken_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  qrToken_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  qrToken_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  qrToken_starts_with?: InputMaybe<Scalars['String']['input']>;
  qrToken_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  role?: InputMaybe<Scalars['String']['input']>;
  role_contains?: InputMaybe<Scalars['String']['input']>;
  role_contains_i?: InputMaybe<Scalars['String']['input']>;
  role_ends_with?: InputMaybe<Scalars['String']['input']>;
  role_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  role_i?: InputMaybe<Scalars['String']['input']>;
  role_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  role_not?: InputMaybe<Scalars['String']['input']>;
  role_not_contains?: InputMaybe<Scalars['String']['input']>;
  role_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  role_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  role_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  role_not_i?: InputMaybe<Scalars['String']['input']>;
  role_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  role_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  role_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  role_starts_with?: InputMaybe<Scalars['String']['input']>;
  role_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  sender?: InputMaybe<Scalars['JSON']['input']>;
  sender_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  sender_not?: InputMaybe<Scalars['JSON']['input']>;
  sender_not_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  site?: InputMaybe<Scalars['String']['input']>;
  site_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  site_not?: InputMaybe<Scalars['String']['input']>;
  site_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_gt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_gte?: InputMaybe<Scalars['String']['input']>;
  updatedAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedAt_lt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_lte?: InputMaybe<Scalars['String']['input']>;
  updatedAt_not?: InputMaybe<Scalars['String']['input']>;
  updatedAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedBy?: InputMaybe<Scalars['String']['input']>;
  updatedBy_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedBy_not?: InputMaybe<Scalars['String']['input']>;
  updatedBy_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  v?: InputMaybe<Scalars['Int']['input']>;
  v_gt?: InputMaybe<Scalars['Int']['input']>;
  v_gte?: InputMaybe<Scalars['Int']['input']>;
  v_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  v_lt?: InputMaybe<Scalars['Int']['input']>;
  v_lte?: InputMaybe<Scalars['Int']['input']>;
  v_not?: InputMaybe<Scalars['Int']['input']>;
  v_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
};

export type RegularVisitorHistoryRecordWhereUniqueInput = {
  id: Scalars['ID']['input'];
};

export type RegularVisitorHistoryRecordsCreateInput = {
  data?: InputMaybe<RegularVisitorHistoryRecordCreateInput>;
};

export type RegularVisitorHistoryRecordsUpdateInput = {
  data?: InputMaybe<RegularVisitorHistoryRecordUpdateInput>;
  id: Scalars['ID']['input'];
};

export type RegularVisitorRelateToOneInput = {
  connect?: InputMaybe<RegularVisitorWhereUniqueInput>;
  create?: InputMaybe<RegularVisitorCreateInput>;
  disconnect?: InputMaybe<RegularVisitorWhereUniqueInput>;
  disconnectAll?: InputMaybe<Scalars['Boolean']['input']>;
};

export enum RegularVisitorRoleType {
  Cleaner = 'cleaner',
  Contractor = 'contractor',
  Cook = 'cook',
  Driver = 'driver',
  Maid = 'maid',
  Nanny = 'nanny',
  Other = 'other',
  Supplier = 'supplier'
}

export type RegularVisitorUpdateInput = {
  accessCode?: InputMaybe<Scalars['String']['input']>;
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdBy?: InputMaybe<UserRelateToOneInput>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  entryAlertsEnabled?: InputMaybe<Scalars['Boolean']['input']>;
  hostLocations?: InputMaybe<HostLocationRelateToManyInput>;
  isActive?: InputMaybe<Scalars['Boolean']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  newId?: InputMaybe<Scalars['String']['input']>;
  permitExpiresOn?: InputMaybe<Scalars['String']['input']>;
  phone?: InputMaybe<Scalars['String']['input']>;
  photo?: InputMaybe<Scalars['FileMeta']['input']>;
  qrToken?: InputMaybe<Scalars['String']['input']>;
  role?: InputMaybe<RegularVisitorRoleType>;
  sender?: InputMaybe<SenderFieldInput>;
  site?: InputMaybe<SiteRelateToOneInput>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<UserRelateToOneInput>;
  v?: InputMaybe<Scalars['Int']['input']>;
};

export type RegularVisitorWhereInput = {
  AND?: InputMaybe<Array<InputMaybe<RegularVisitorWhereInput>>>;
  OR?: InputMaybe<Array<InputMaybe<RegularVisitorWhereInput>>>;
  accessCode?: InputMaybe<Scalars['String']['input']>;
  accessCode_contains?: InputMaybe<Scalars['String']['input']>;
  accessCode_contains_i?: InputMaybe<Scalars['String']['input']>;
  accessCode_ends_with?: InputMaybe<Scalars['String']['input']>;
  accessCode_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  accessCode_i?: InputMaybe<Scalars['String']['input']>;
  accessCode_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  accessCode_not?: InputMaybe<Scalars['String']['input']>;
  accessCode_not_contains?: InputMaybe<Scalars['String']['input']>;
  accessCode_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  accessCode_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  accessCode_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  accessCode_not_i?: InputMaybe<Scalars['String']['input']>;
  accessCode_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  accessCode_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  accessCode_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  accessCode_starts_with?: InputMaybe<Scalars['String']['input']>;
  accessCode_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdAt_gt?: InputMaybe<Scalars['String']['input']>;
  createdAt_gte?: InputMaybe<Scalars['String']['input']>;
  createdAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdAt_lt?: InputMaybe<Scalars['String']['input']>;
  createdAt_lte?: InputMaybe<Scalars['String']['input']>;
  createdAt_not?: InputMaybe<Scalars['String']['input']>;
  createdAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdBy?: InputMaybe<UserWhereInput>;
  createdBy_is_null?: InputMaybe<Scalars['Boolean']['input']>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_gt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_gte?: InputMaybe<Scalars['String']['input']>;
  deletedAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  deletedAt_lt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_lte?: InputMaybe<Scalars['String']['input']>;
  deletedAt_not?: InputMaybe<Scalars['String']['input']>;
  deletedAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  dv_gt?: InputMaybe<Scalars['Int']['input']>;
  dv_gte?: InputMaybe<Scalars['Int']['input']>;
  dv_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  dv_lt?: InputMaybe<Scalars['Int']['input']>;
  dv_lte?: InputMaybe<Scalars['Int']['input']>;
  dv_not?: InputMaybe<Scalars['Int']['input']>;
  dv_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  entryAlertsEnabled?: InputMaybe<Scalars['Boolean']['input']>;
  entryAlertsEnabled_not?: InputMaybe<Scalars['Boolean']['input']>;
  /**  condition must be true for all nodes  */
  hostLocations_every?: InputMaybe<HostLocationWhereInput>;
  /**  condition must be false for all nodes  */
  hostLocations_none?: InputMaybe<HostLocationWhereInput>;
  /**  condition must be true for at least 1 node  */
  hostLocations_some?: InputMaybe<HostLocationWhereInput>;
  id?: InputMaybe<Scalars['ID']['input']>;
  id_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  id_not?: InputMaybe<Scalars['ID']['input']>;
  id_not_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  isActive?: InputMaybe<Scalars['Boolean']['input']>;
  isActive_not?: InputMaybe<Scalars['Boolean']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  name_contains?: InputMaybe<Scalars['String']['input']>;
  name_contains_i?: InputMaybe<Scalars['String']['input']>;
  name_ends_with?: InputMaybe<Scalars['String']['input']>;
  name_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  name_i?: InputMaybe<Scalars['String']['input']>;
  name_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  name_not?: InputMaybe<Scalars['String']['input']>;
  name_not_contains?: InputMaybe<Scalars['String']['input']>;
  name_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  name_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  name_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  name_not_i?: InputMaybe<Scalars['String']['input']>;
  name_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  name_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  name_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  name_starts_with?: InputMaybe<Scalars['String']['input']>;
  name_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  newId?: InputMaybe<Scalars['String']['input']>;
  newId_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  newId_not?: InputMaybe<Scalars['String']['input']>;
  newId_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  permitExpiresOn?: InputMaybe<Scalars['String']['input']>;
  permitExpiresOn_gt?: InputMaybe<Scalars['String']['input']>;
  permitExpiresOn_gte?: InputMaybe<Scalars['String']['input']>;
  permitExpiresOn_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  permitExpiresOn_lt?: InputMaybe<Scalars['String']['input']>;
  permitExpiresOn_lte?: InputMaybe<Scalars['String']['input']>;
  permitExpiresOn_not?: InputMaybe<Scalars['String']['input']>;
  permitExpiresOn_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  phone?: InputMaybe<Scalars['String']['input']>;
  phone_contains?: InputMaybe<Scalars['String']['input']>;
  phone_contains_i?: InputMaybe<Scalars['String']['input']>;
  phone_ends_with?: InputMaybe<Scalars['String']['input']>;
  phone_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  phone_i?: InputMaybe<Scalars['String']['input']>;
  phone_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  phone_not?: InputMaybe<Scalars['String']['input']>;
  phone_not_contains?: InputMaybe<Scalars['String']['input']>;
  phone_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  phone_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  phone_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  phone_not_i?: InputMaybe<Scalars['String']['input']>;
  phone_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  phone_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  phone_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  phone_starts_with?: InputMaybe<Scalars['String']['input']>;
  phone_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  photo?: InputMaybe<Scalars['String']['input']>;
  photo_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  photo_not?: InputMaybe<Scalars['String']['input']>;
  photo_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  qrToken?: InputMaybe<Scalars['String']['input']>;
  qrToken_contains?: InputMaybe<Scalars['String']['input']>;
  qrToken_contains_i?: InputMaybe<Scalars['String']['input']>;
  qrToken_ends_with?: InputMaybe<Scalars['String']['input']>;
  qrToken_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  qrToken_i?: InputMaybe<Scalars['String']['input']>;
  qrToken_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  qrToken_not?: InputMaybe<Scalars['String']['input']>;
  qrToken_not_contains?: InputMaybe<Scalars['String']['input']>;
  qrToken_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  qrToken_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  qrToken_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  qrToken_not_i?: InputMaybe<Scalars['String']['input']>;
  qrToken_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  qrToken_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  qrToken_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  qrToken_starts_with?: InputMaybe<Scalars['String']['input']>;
  qrToken_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  role?: InputMaybe<RegularVisitorRoleType>;
  role_in?: InputMaybe<Array<InputMaybe<RegularVisitorRoleType>>>;
  role_not?: InputMaybe<RegularVisitorRoleType>;
  role_not_in?: InputMaybe<Array<InputMaybe<RegularVisitorRoleType>>>;
  sender?: InputMaybe<SenderFieldInput>;
  sender_in?: InputMaybe<Array<InputMaybe<SenderFieldInput>>>;
  sender_not?: InputMaybe<SenderFieldInput>;
  sender_not_in?: InputMaybe<Array<InputMaybe<SenderFieldInput>>>;
  site?: InputMaybe<SiteWhereInput>;
  site_is_null?: InputMaybe<Scalars['Boolean']['input']>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_gt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_gte?: InputMaybe<Scalars['String']['input']>;
  updatedAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedAt_lt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_lte?: InputMaybe<Scalars['String']['input']>;
  updatedAt_not?: InputMaybe<Scalars['String']['input']>;
  updatedAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedBy?: InputMaybe<UserWhereInput>;
  updatedBy_is_null?: InputMaybe<Scalars['Boolean']['input']>;
  v?: InputMaybe<Scalars['Int']['input']>;
  v_gt?: InputMaybe<Scalars['Int']['input']>;
  v_gte?: InputMaybe<Scalars['Int']['input']>;
  v_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  v_lt?: InputMaybe<Scalars['Int']['input']>;
  v_lte?: InputMaybe<Scalars['Int']['input']>;
  v_not?: InputMaybe<Scalars['Int']['input']>;
  v_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
};

export type RegularVisitorWhereUniqueInput = {
  id: Scalars['ID']['input'];
};

export type RegularVisitorsCreateInput = {
  data?: InputMaybe<RegularVisitorCreateInput>;
};

export type RegularVisitorsUpdateInput = {
  data?: InputMaybe<RegularVisitorUpdateInput>;
  id: Scalars['ID']['input'];
};

export type RemoveHouseholdMemberInput = {
  hostId: Scalars['ID']['input'];
};

export type RevokeGuestPassInput = {
  passId: Scalars['ID']['input'];
};

export type RevokeHouseholdInviteInput = {
  inviteId: Scalars['ID']['input'];
};

export enum Role {
  Guard = 'guard',
  Host = 'host',
  SiteAdmin = 'site_admin'
}

export type SenderField = {
  __typename?: 'SenderField';
  dv: Scalars['Int']['output'];
  fingerprint: Scalars['String']['output'];
};

export type SenderFieldInput = {
  dv: Scalars['Int']['input'];
  fingerprint: Scalars['String']['input'];
};

/**  A place with a gate: a housing society or a factory plant. siteType switches the words people see and a few behaviours  */
export type Site = {
  __typename?: 'Site';
  /**
   * This virtual field will be resolved in one of the following ways (in this order):
   *  1. Execution of 'labelResolver' set on the Site List config, or
   *  2. As an alias to the field set on 'labelField' in the Site List config, or
   *  3. As an alias to a 'name' field on the Site List (if one exists), or
   *  4. As an alias to the 'id' field on the Site List.
   */
  _label_?: Maybe<Scalars['String']['output']>;
  /**  Seconds a host has to answer before escalation moves to the next level  */
  approvalTimeoutSec?: Maybe<Scalars['Int']['output']>;
  /**  Condo organization this site maps to (null for factory sites without Condo data)  */
  condoOrganizationId?: Maybe<Scalars['ID']['output']>;
  /**  Condo property this site maps to  */
  condoPropertyId?: Maybe<Scalars['ID']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  /**  Identifies a user, which has created this record. It is a technical connection, that can represent real users, as well as automated systems (bots, scripts). This field should not participate in business logic.  */
  createdBy?: Maybe<User>;
  deletedAt?: Maybe<Scalars['String']['output']>;
  /**  Data structure Version  */
  dv?: Maybe<Scalars['Int']['output']>;
  id: Scalars['ID']['output'];
  /**  True when the signed-in user may manage this site (admin, support, or a SiteAdmin of it). For the admin screens' site picker  */
  isAdministeredByMe?: Maybe<Scalars['Boolean']['output']>;
  /**  How many escalation levels before a visit becomes no_response (1 = primary host only)  */
  maxEscalationLevel?: Maybe<Scalars['Int']['output']>;
  /**  Display name, e.g. "Green Park Society"  */
  name?: Maybe<Scalars['String']['output']>;
  newId?: Maybe<Scalars['String']['output']>;
  /**  Client-side device identification used for the anti-fraud detection. Example `{ "dv":1, "fingerprint":"VaxSw2aXZa"}`. Where the `fingerprint` should be the same for the same devices and it's not linked to the user ID. It's the device ID like browser / mobile application / remote system  */
  sender?: Maybe<SenderField>;
  /**  society or factory  */
  siteType?: Maybe<SiteSiteTypeType>;
  /**  IANA timezone used for pass time windows and attendance days  */
  timezone?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  /**  Identifies a user, which has updated this record. It is a technical connection, that can represent real users, as well as automated systems (bots, scripts). This field should not participate in business logic.  */
  updatedBy?: Maybe<User>;
  v?: Maybe<Scalars['Int']['output']>;
  /**  Days visitor photos and phone numbers are kept  */
  visitorDataRetentionDays?: Maybe<Scalars['Int']['output']>;
};

/**  A user who manages one site: gates, PINs, guard devices, registry and logs  */
export type SiteAdmin = {
  __typename?: 'SiteAdmin';
  /**
   * This virtual field will be resolved in one of the following ways (in this order):
   *  1. Execution of 'labelResolver' set on the SiteAdmin List config, or
   *  2. As an alias to the field set on 'labelField' in the SiteAdmin List config, or
   *  3. As an alias to a 'name' field on the SiteAdmin List (if one exists), or
   *  4. As an alias to the 'id' field on the SiteAdmin List.
   */
  _label_?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  /**  Identifies a user, which has created this record. It is a technical connection, that can represent real users, as well as automated systems (bots, scripts). This field should not participate in business logic.  */
  createdBy?: Maybe<User>;
  deletedAt?: Maybe<Scalars['String']['output']>;
  /**  Data structure Version  */
  dv?: Maybe<Scalars['Int']['output']>;
  id: Scalars['ID']['output'];
  newId?: Maybe<Scalars['String']['output']>;
  /**  Client-side device identification used for the anti-fraud detection. Example `{ "dv":1, "fingerprint":"VaxSw2aXZa"}`. Where the `fingerprint` should be the same for the same devices and it's not linked to the user ID. It's the device ID like browser / mobile application / remote system  */
  sender?: Maybe<SenderField>;
  /**  Managed site  */
  site?: Maybe<Site>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  /**  Identifies a user, which has updated this record. It is a technical connection, that can represent real users, as well as automated systems (bots, scripts). This field should not participate in business logic.  */
  updatedBy?: Maybe<User>;
  /**  Admin user  */
  user?: Maybe<User>;
  v?: Maybe<Scalars['Int']['output']>;
};

export type SiteAdminCreateInput = {
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdBy?: InputMaybe<UserRelateToOneInput>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  newId?: InputMaybe<Scalars['String']['input']>;
  sender?: InputMaybe<SenderFieldInput>;
  site?: InputMaybe<SiteRelateToOneInput>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<UserRelateToOneInput>;
  user?: InputMaybe<UserRelateToOneInput>;
  v?: InputMaybe<Scalars['Int']['input']>;
};

/**  A keystone list  */
export type SiteAdminHistoryRecord = {
  __typename?: 'SiteAdminHistoryRecord';
  /**
   * This virtual field will be resolved in one of the following ways (in this order):
   *  1. Execution of 'labelResolver' set on the SiteAdminHistoryRecord List config, or
   *  2. As an alias to the field set on 'labelField' in the SiteAdminHistoryRecord List config, or
   *  3. As an alias to a 'name' field on the SiteAdminHistoryRecord List (if one exists), or
   *  4. As an alias to the 'id' field on the SiteAdminHistoryRecord List.
   */
  _label_?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  deletedAt?: Maybe<Scalars['String']['output']>;
  dv?: Maybe<Scalars['Int']['output']>;
  history_action?: Maybe<SiteAdminHistoryRecordHistoryActionType>;
  history_date?: Maybe<Scalars['String']['output']>;
  history_id?: Maybe<Scalars['String']['output']>;
  id: Scalars['ID']['output'];
  newId?: Maybe<Scalars['JSON']['output']>;
  sender?: Maybe<Scalars['JSON']['output']>;
  site?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  user?: Maybe<Scalars['String']['output']>;
  v?: Maybe<Scalars['Int']['output']>;
};

export type SiteAdminHistoryRecordCreateInput = {
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdBy?: InputMaybe<Scalars['String']['input']>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  history_action?: InputMaybe<SiteAdminHistoryRecordHistoryActionType>;
  history_date?: InputMaybe<Scalars['String']['input']>;
  history_id?: InputMaybe<Scalars['String']['input']>;
  newId?: InputMaybe<Scalars['JSON']['input']>;
  sender?: InputMaybe<Scalars['JSON']['input']>;
  site?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<Scalars['String']['input']>;
  user?: InputMaybe<Scalars['String']['input']>;
  v?: InputMaybe<Scalars['Int']['input']>;
};

export enum SiteAdminHistoryRecordHistoryActionType {
  C = 'c',
  D = 'd',
  U = 'u'
}

export type SiteAdminHistoryRecordUpdateInput = {
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdBy?: InputMaybe<Scalars['String']['input']>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  history_action?: InputMaybe<SiteAdminHistoryRecordHistoryActionType>;
  history_date?: InputMaybe<Scalars['String']['input']>;
  history_id?: InputMaybe<Scalars['String']['input']>;
  newId?: InputMaybe<Scalars['JSON']['input']>;
  sender?: InputMaybe<Scalars['JSON']['input']>;
  site?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<Scalars['String']['input']>;
  user?: InputMaybe<Scalars['String']['input']>;
  v?: InputMaybe<Scalars['Int']['input']>;
};

export type SiteAdminHistoryRecordWhereInput = {
  AND?: InputMaybe<Array<InputMaybe<SiteAdminHistoryRecordWhereInput>>>;
  OR?: InputMaybe<Array<InputMaybe<SiteAdminHistoryRecordWhereInput>>>;
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdAt_gt?: InputMaybe<Scalars['String']['input']>;
  createdAt_gte?: InputMaybe<Scalars['String']['input']>;
  createdAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdAt_lt?: InputMaybe<Scalars['String']['input']>;
  createdAt_lte?: InputMaybe<Scalars['String']['input']>;
  createdAt_not?: InputMaybe<Scalars['String']['input']>;
  createdAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdBy?: InputMaybe<Scalars['String']['input']>;
  createdBy_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdBy_not?: InputMaybe<Scalars['String']['input']>;
  createdBy_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_gt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_gte?: InputMaybe<Scalars['String']['input']>;
  deletedAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  deletedAt_lt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_lte?: InputMaybe<Scalars['String']['input']>;
  deletedAt_not?: InputMaybe<Scalars['String']['input']>;
  deletedAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  dv_gt?: InputMaybe<Scalars['Int']['input']>;
  dv_gte?: InputMaybe<Scalars['Int']['input']>;
  dv_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  dv_lt?: InputMaybe<Scalars['Int']['input']>;
  dv_lte?: InputMaybe<Scalars['Int']['input']>;
  dv_not?: InputMaybe<Scalars['Int']['input']>;
  dv_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  history_action?: InputMaybe<SiteAdminHistoryRecordHistoryActionType>;
  history_action_in?: InputMaybe<Array<InputMaybe<SiteAdminHistoryRecordHistoryActionType>>>;
  history_action_not?: InputMaybe<SiteAdminHistoryRecordHistoryActionType>;
  history_action_not_in?: InputMaybe<Array<InputMaybe<SiteAdminHistoryRecordHistoryActionType>>>;
  history_date?: InputMaybe<Scalars['String']['input']>;
  history_date_gt?: InputMaybe<Scalars['String']['input']>;
  history_date_gte?: InputMaybe<Scalars['String']['input']>;
  history_date_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  history_date_lt?: InputMaybe<Scalars['String']['input']>;
  history_date_lte?: InputMaybe<Scalars['String']['input']>;
  history_date_not?: InputMaybe<Scalars['String']['input']>;
  history_date_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  history_id?: InputMaybe<Scalars['String']['input']>;
  history_id_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  history_id_not?: InputMaybe<Scalars['String']['input']>;
  history_id_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  id?: InputMaybe<Scalars['ID']['input']>;
  id_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  id_not?: InputMaybe<Scalars['ID']['input']>;
  id_not_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  newId?: InputMaybe<Scalars['JSON']['input']>;
  newId_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  newId_not?: InputMaybe<Scalars['JSON']['input']>;
  newId_not_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  sender?: InputMaybe<Scalars['JSON']['input']>;
  sender_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  sender_not?: InputMaybe<Scalars['JSON']['input']>;
  sender_not_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  site?: InputMaybe<Scalars['String']['input']>;
  site_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  site_not?: InputMaybe<Scalars['String']['input']>;
  site_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_gt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_gte?: InputMaybe<Scalars['String']['input']>;
  updatedAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedAt_lt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_lte?: InputMaybe<Scalars['String']['input']>;
  updatedAt_not?: InputMaybe<Scalars['String']['input']>;
  updatedAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedBy?: InputMaybe<Scalars['String']['input']>;
  updatedBy_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedBy_not?: InputMaybe<Scalars['String']['input']>;
  updatedBy_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  user?: InputMaybe<Scalars['String']['input']>;
  user_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  user_not?: InputMaybe<Scalars['String']['input']>;
  user_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  v?: InputMaybe<Scalars['Int']['input']>;
  v_gt?: InputMaybe<Scalars['Int']['input']>;
  v_gte?: InputMaybe<Scalars['Int']['input']>;
  v_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  v_lt?: InputMaybe<Scalars['Int']['input']>;
  v_lte?: InputMaybe<Scalars['Int']['input']>;
  v_not?: InputMaybe<Scalars['Int']['input']>;
  v_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
};

export type SiteAdminHistoryRecordWhereUniqueInput = {
  id: Scalars['ID']['input'];
};

export type SiteAdminHistoryRecordsCreateInput = {
  data?: InputMaybe<SiteAdminHistoryRecordCreateInput>;
};

export type SiteAdminHistoryRecordsUpdateInput = {
  data?: InputMaybe<SiteAdminHistoryRecordUpdateInput>;
  id: Scalars['ID']['input'];
};

export type SiteAdminUpdateInput = {
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdBy?: InputMaybe<UserRelateToOneInput>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  newId?: InputMaybe<Scalars['String']['input']>;
  sender?: InputMaybe<SenderFieldInput>;
  site?: InputMaybe<SiteRelateToOneInput>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<UserRelateToOneInput>;
  user?: InputMaybe<UserRelateToOneInput>;
  v?: InputMaybe<Scalars['Int']['input']>;
};

export type SiteAdminWhereInput = {
  AND?: InputMaybe<Array<InputMaybe<SiteAdminWhereInput>>>;
  OR?: InputMaybe<Array<InputMaybe<SiteAdminWhereInput>>>;
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdAt_gt?: InputMaybe<Scalars['String']['input']>;
  createdAt_gte?: InputMaybe<Scalars['String']['input']>;
  createdAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdAt_lt?: InputMaybe<Scalars['String']['input']>;
  createdAt_lte?: InputMaybe<Scalars['String']['input']>;
  createdAt_not?: InputMaybe<Scalars['String']['input']>;
  createdAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdBy?: InputMaybe<UserWhereInput>;
  createdBy_is_null?: InputMaybe<Scalars['Boolean']['input']>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_gt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_gte?: InputMaybe<Scalars['String']['input']>;
  deletedAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  deletedAt_lt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_lte?: InputMaybe<Scalars['String']['input']>;
  deletedAt_not?: InputMaybe<Scalars['String']['input']>;
  deletedAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  dv_gt?: InputMaybe<Scalars['Int']['input']>;
  dv_gte?: InputMaybe<Scalars['Int']['input']>;
  dv_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  dv_lt?: InputMaybe<Scalars['Int']['input']>;
  dv_lte?: InputMaybe<Scalars['Int']['input']>;
  dv_not?: InputMaybe<Scalars['Int']['input']>;
  dv_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  id?: InputMaybe<Scalars['ID']['input']>;
  id_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  id_not?: InputMaybe<Scalars['ID']['input']>;
  id_not_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  newId?: InputMaybe<Scalars['String']['input']>;
  newId_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  newId_not?: InputMaybe<Scalars['String']['input']>;
  newId_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  sender?: InputMaybe<SenderFieldInput>;
  sender_in?: InputMaybe<Array<InputMaybe<SenderFieldInput>>>;
  sender_not?: InputMaybe<SenderFieldInput>;
  sender_not_in?: InputMaybe<Array<InputMaybe<SenderFieldInput>>>;
  site?: InputMaybe<SiteWhereInput>;
  site_is_null?: InputMaybe<Scalars['Boolean']['input']>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_gt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_gte?: InputMaybe<Scalars['String']['input']>;
  updatedAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedAt_lt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_lte?: InputMaybe<Scalars['String']['input']>;
  updatedAt_not?: InputMaybe<Scalars['String']['input']>;
  updatedAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedBy?: InputMaybe<UserWhereInput>;
  updatedBy_is_null?: InputMaybe<Scalars['Boolean']['input']>;
  user?: InputMaybe<UserWhereInput>;
  user_is_null?: InputMaybe<Scalars['Boolean']['input']>;
  v?: InputMaybe<Scalars['Int']['input']>;
  v_gt?: InputMaybe<Scalars['Int']['input']>;
  v_gte?: InputMaybe<Scalars['Int']['input']>;
  v_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  v_lt?: InputMaybe<Scalars['Int']['input']>;
  v_lte?: InputMaybe<Scalars['Int']['input']>;
  v_not?: InputMaybe<Scalars['Int']['input']>;
  v_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
};

export type SiteAdminWhereUniqueInput = {
  id: Scalars['ID']['input'];
};

export type SiteAdminsCreateInput = {
  data?: InputMaybe<SiteAdminCreateInput>;
};

export type SiteAdminsUpdateInput = {
  data?: InputMaybe<SiteAdminUpdateInput>;
  id: Scalars['ID']['input'];
};

export type SiteCreateInput = {
  approvalTimeoutSec?: InputMaybe<Scalars['Int']['input']>;
  condoOrganizationId?: InputMaybe<Scalars['ID']['input']>;
  condoPropertyId?: InputMaybe<Scalars['ID']['input']>;
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdBy?: InputMaybe<UserRelateToOneInput>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  maxEscalationLevel?: InputMaybe<Scalars['Int']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  newId?: InputMaybe<Scalars['String']['input']>;
  sender?: InputMaybe<SenderFieldInput>;
  siteType?: InputMaybe<SiteSiteTypeType>;
  timezone?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<UserRelateToOneInput>;
  v?: InputMaybe<Scalars['Int']['input']>;
  visitorDataRetentionDays?: InputMaybe<Scalars['Int']['input']>;
};

/**  A keystone list  */
export type SiteHistoryRecord = {
  __typename?: 'SiteHistoryRecord';
  /**
   * This virtual field will be resolved in one of the following ways (in this order):
   *  1. Execution of 'labelResolver' set on the SiteHistoryRecord List config, or
   *  2. As an alias to the field set on 'labelField' in the SiteHistoryRecord List config, or
   *  3. As an alias to a 'name' field on the SiteHistoryRecord List (if one exists), or
   *  4. As an alias to the 'id' field on the SiteHistoryRecord List.
   */
  _label_?: Maybe<Scalars['String']['output']>;
  approvalTimeoutSec?: Maybe<Scalars['Int']['output']>;
  condoOrganizationId?: Maybe<Scalars['ID']['output']>;
  condoPropertyId?: Maybe<Scalars['ID']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  deletedAt?: Maybe<Scalars['String']['output']>;
  dv?: Maybe<Scalars['Int']['output']>;
  history_action?: Maybe<SiteHistoryRecordHistoryActionType>;
  history_date?: Maybe<Scalars['String']['output']>;
  history_id?: Maybe<Scalars['String']['output']>;
  id: Scalars['ID']['output'];
  maxEscalationLevel?: Maybe<Scalars['Int']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  newId?: Maybe<Scalars['JSON']['output']>;
  sender?: Maybe<Scalars['JSON']['output']>;
  siteType?: Maybe<Scalars['String']['output']>;
  timezone?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  v?: Maybe<Scalars['Int']['output']>;
  visitorDataRetentionDays?: Maybe<Scalars['Int']['output']>;
};

export type SiteHistoryRecordCreateInput = {
  approvalTimeoutSec?: InputMaybe<Scalars['Int']['input']>;
  condoOrganizationId?: InputMaybe<Scalars['ID']['input']>;
  condoPropertyId?: InputMaybe<Scalars['ID']['input']>;
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdBy?: InputMaybe<Scalars['String']['input']>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  history_action?: InputMaybe<SiteHistoryRecordHistoryActionType>;
  history_date?: InputMaybe<Scalars['String']['input']>;
  history_id?: InputMaybe<Scalars['String']['input']>;
  maxEscalationLevel?: InputMaybe<Scalars['Int']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  newId?: InputMaybe<Scalars['JSON']['input']>;
  sender?: InputMaybe<Scalars['JSON']['input']>;
  siteType?: InputMaybe<Scalars['String']['input']>;
  timezone?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<Scalars['String']['input']>;
  v?: InputMaybe<Scalars['Int']['input']>;
  visitorDataRetentionDays?: InputMaybe<Scalars['Int']['input']>;
};

export enum SiteHistoryRecordHistoryActionType {
  C = 'c',
  D = 'd',
  U = 'u'
}

export type SiteHistoryRecordUpdateInput = {
  approvalTimeoutSec?: InputMaybe<Scalars['Int']['input']>;
  condoOrganizationId?: InputMaybe<Scalars['ID']['input']>;
  condoPropertyId?: InputMaybe<Scalars['ID']['input']>;
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdBy?: InputMaybe<Scalars['String']['input']>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  history_action?: InputMaybe<SiteHistoryRecordHistoryActionType>;
  history_date?: InputMaybe<Scalars['String']['input']>;
  history_id?: InputMaybe<Scalars['String']['input']>;
  maxEscalationLevel?: InputMaybe<Scalars['Int']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  newId?: InputMaybe<Scalars['JSON']['input']>;
  sender?: InputMaybe<Scalars['JSON']['input']>;
  siteType?: InputMaybe<Scalars['String']['input']>;
  timezone?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<Scalars['String']['input']>;
  v?: InputMaybe<Scalars['Int']['input']>;
  visitorDataRetentionDays?: InputMaybe<Scalars['Int']['input']>;
};

export type SiteHistoryRecordWhereInput = {
  AND?: InputMaybe<Array<InputMaybe<SiteHistoryRecordWhereInput>>>;
  OR?: InputMaybe<Array<InputMaybe<SiteHistoryRecordWhereInput>>>;
  approvalTimeoutSec?: InputMaybe<Scalars['Int']['input']>;
  approvalTimeoutSec_gt?: InputMaybe<Scalars['Int']['input']>;
  approvalTimeoutSec_gte?: InputMaybe<Scalars['Int']['input']>;
  approvalTimeoutSec_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  approvalTimeoutSec_lt?: InputMaybe<Scalars['Int']['input']>;
  approvalTimeoutSec_lte?: InputMaybe<Scalars['Int']['input']>;
  approvalTimeoutSec_not?: InputMaybe<Scalars['Int']['input']>;
  approvalTimeoutSec_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  condoOrganizationId?: InputMaybe<Scalars['ID']['input']>;
  condoOrganizationId_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  condoOrganizationId_not?: InputMaybe<Scalars['ID']['input']>;
  condoOrganizationId_not_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  condoPropertyId?: InputMaybe<Scalars['ID']['input']>;
  condoPropertyId_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  condoPropertyId_not?: InputMaybe<Scalars['ID']['input']>;
  condoPropertyId_not_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdAt_gt?: InputMaybe<Scalars['String']['input']>;
  createdAt_gte?: InputMaybe<Scalars['String']['input']>;
  createdAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdAt_lt?: InputMaybe<Scalars['String']['input']>;
  createdAt_lte?: InputMaybe<Scalars['String']['input']>;
  createdAt_not?: InputMaybe<Scalars['String']['input']>;
  createdAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdBy?: InputMaybe<Scalars['String']['input']>;
  createdBy_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdBy_not?: InputMaybe<Scalars['String']['input']>;
  createdBy_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_gt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_gte?: InputMaybe<Scalars['String']['input']>;
  deletedAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  deletedAt_lt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_lte?: InputMaybe<Scalars['String']['input']>;
  deletedAt_not?: InputMaybe<Scalars['String']['input']>;
  deletedAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  dv_gt?: InputMaybe<Scalars['Int']['input']>;
  dv_gte?: InputMaybe<Scalars['Int']['input']>;
  dv_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  dv_lt?: InputMaybe<Scalars['Int']['input']>;
  dv_lte?: InputMaybe<Scalars['Int']['input']>;
  dv_not?: InputMaybe<Scalars['Int']['input']>;
  dv_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  history_action?: InputMaybe<SiteHistoryRecordHistoryActionType>;
  history_action_in?: InputMaybe<Array<InputMaybe<SiteHistoryRecordHistoryActionType>>>;
  history_action_not?: InputMaybe<SiteHistoryRecordHistoryActionType>;
  history_action_not_in?: InputMaybe<Array<InputMaybe<SiteHistoryRecordHistoryActionType>>>;
  history_date?: InputMaybe<Scalars['String']['input']>;
  history_date_gt?: InputMaybe<Scalars['String']['input']>;
  history_date_gte?: InputMaybe<Scalars['String']['input']>;
  history_date_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  history_date_lt?: InputMaybe<Scalars['String']['input']>;
  history_date_lte?: InputMaybe<Scalars['String']['input']>;
  history_date_not?: InputMaybe<Scalars['String']['input']>;
  history_date_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  history_id?: InputMaybe<Scalars['String']['input']>;
  history_id_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  history_id_not?: InputMaybe<Scalars['String']['input']>;
  history_id_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  id?: InputMaybe<Scalars['ID']['input']>;
  id_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  id_not?: InputMaybe<Scalars['ID']['input']>;
  id_not_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  maxEscalationLevel?: InputMaybe<Scalars['Int']['input']>;
  maxEscalationLevel_gt?: InputMaybe<Scalars['Int']['input']>;
  maxEscalationLevel_gte?: InputMaybe<Scalars['Int']['input']>;
  maxEscalationLevel_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  maxEscalationLevel_lt?: InputMaybe<Scalars['Int']['input']>;
  maxEscalationLevel_lte?: InputMaybe<Scalars['Int']['input']>;
  maxEscalationLevel_not?: InputMaybe<Scalars['Int']['input']>;
  maxEscalationLevel_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  name?: InputMaybe<Scalars['String']['input']>;
  name_contains?: InputMaybe<Scalars['String']['input']>;
  name_contains_i?: InputMaybe<Scalars['String']['input']>;
  name_ends_with?: InputMaybe<Scalars['String']['input']>;
  name_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  name_i?: InputMaybe<Scalars['String']['input']>;
  name_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  name_not?: InputMaybe<Scalars['String']['input']>;
  name_not_contains?: InputMaybe<Scalars['String']['input']>;
  name_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  name_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  name_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  name_not_i?: InputMaybe<Scalars['String']['input']>;
  name_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  name_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  name_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  name_starts_with?: InputMaybe<Scalars['String']['input']>;
  name_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  newId?: InputMaybe<Scalars['JSON']['input']>;
  newId_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  newId_not?: InputMaybe<Scalars['JSON']['input']>;
  newId_not_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  sender?: InputMaybe<Scalars['JSON']['input']>;
  sender_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  sender_not?: InputMaybe<Scalars['JSON']['input']>;
  sender_not_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  siteType?: InputMaybe<Scalars['String']['input']>;
  siteType_contains?: InputMaybe<Scalars['String']['input']>;
  siteType_contains_i?: InputMaybe<Scalars['String']['input']>;
  siteType_ends_with?: InputMaybe<Scalars['String']['input']>;
  siteType_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  siteType_i?: InputMaybe<Scalars['String']['input']>;
  siteType_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  siteType_not?: InputMaybe<Scalars['String']['input']>;
  siteType_not_contains?: InputMaybe<Scalars['String']['input']>;
  siteType_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  siteType_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  siteType_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  siteType_not_i?: InputMaybe<Scalars['String']['input']>;
  siteType_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  siteType_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  siteType_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  siteType_starts_with?: InputMaybe<Scalars['String']['input']>;
  siteType_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  timezone?: InputMaybe<Scalars['String']['input']>;
  timezone_contains?: InputMaybe<Scalars['String']['input']>;
  timezone_contains_i?: InputMaybe<Scalars['String']['input']>;
  timezone_ends_with?: InputMaybe<Scalars['String']['input']>;
  timezone_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  timezone_i?: InputMaybe<Scalars['String']['input']>;
  timezone_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  timezone_not?: InputMaybe<Scalars['String']['input']>;
  timezone_not_contains?: InputMaybe<Scalars['String']['input']>;
  timezone_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  timezone_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  timezone_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  timezone_not_i?: InputMaybe<Scalars['String']['input']>;
  timezone_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  timezone_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  timezone_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  timezone_starts_with?: InputMaybe<Scalars['String']['input']>;
  timezone_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_gt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_gte?: InputMaybe<Scalars['String']['input']>;
  updatedAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedAt_lt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_lte?: InputMaybe<Scalars['String']['input']>;
  updatedAt_not?: InputMaybe<Scalars['String']['input']>;
  updatedAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedBy?: InputMaybe<Scalars['String']['input']>;
  updatedBy_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedBy_not?: InputMaybe<Scalars['String']['input']>;
  updatedBy_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  v?: InputMaybe<Scalars['Int']['input']>;
  v_gt?: InputMaybe<Scalars['Int']['input']>;
  v_gte?: InputMaybe<Scalars['Int']['input']>;
  v_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  v_lt?: InputMaybe<Scalars['Int']['input']>;
  v_lte?: InputMaybe<Scalars['Int']['input']>;
  v_not?: InputMaybe<Scalars['Int']['input']>;
  v_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  visitorDataRetentionDays?: InputMaybe<Scalars['Int']['input']>;
  visitorDataRetentionDays_gt?: InputMaybe<Scalars['Int']['input']>;
  visitorDataRetentionDays_gte?: InputMaybe<Scalars['Int']['input']>;
  visitorDataRetentionDays_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  visitorDataRetentionDays_lt?: InputMaybe<Scalars['Int']['input']>;
  visitorDataRetentionDays_lte?: InputMaybe<Scalars['Int']['input']>;
  visitorDataRetentionDays_not?: InputMaybe<Scalars['Int']['input']>;
  visitorDataRetentionDays_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
};

export type SiteHistoryRecordWhereUniqueInput = {
  id: Scalars['ID']['input'];
};

export type SiteHistoryRecordsCreateInput = {
  data?: InputMaybe<SiteHistoryRecordCreateInput>;
};

export type SiteHistoryRecordsUpdateInput = {
  data?: InputMaybe<SiteHistoryRecordUpdateInput>;
  id: Scalars['ID']['input'];
};

export type SiteRelateToOneInput = {
  connect?: InputMaybe<SiteWhereUniqueInput>;
  create?: InputMaybe<SiteCreateInput>;
  disconnect?: InputMaybe<SiteWhereUniqueInput>;
  disconnectAll?: InputMaybe<Scalars['Boolean']['input']>;
};

export enum SiteSiteTypeType {
  Factory = 'factory',
  Society = 'society'
}

export type SiteUpdateInput = {
  approvalTimeoutSec?: InputMaybe<Scalars['Int']['input']>;
  condoOrganizationId?: InputMaybe<Scalars['ID']['input']>;
  condoPropertyId?: InputMaybe<Scalars['ID']['input']>;
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdBy?: InputMaybe<UserRelateToOneInput>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  maxEscalationLevel?: InputMaybe<Scalars['Int']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  newId?: InputMaybe<Scalars['String']['input']>;
  sender?: InputMaybe<SenderFieldInput>;
  siteType?: InputMaybe<SiteSiteTypeType>;
  timezone?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<UserRelateToOneInput>;
  v?: InputMaybe<Scalars['Int']['input']>;
  visitorDataRetentionDays?: InputMaybe<Scalars['Int']['input']>;
};

export type SiteWhereInput = {
  AND?: InputMaybe<Array<InputMaybe<SiteWhereInput>>>;
  OR?: InputMaybe<Array<InputMaybe<SiteWhereInput>>>;
  approvalTimeoutSec?: InputMaybe<Scalars['Int']['input']>;
  approvalTimeoutSec_gt?: InputMaybe<Scalars['Int']['input']>;
  approvalTimeoutSec_gte?: InputMaybe<Scalars['Int']['input']>;
  approvalTimeoutSec_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  approvalTimeoutSec_lt?: InputMaybe<Scalars['Int']['input']>;
  approvalTimeoutSec_lte?: InputMaybe<Scalars['Int']['input']>;
  approvalTimeoutSec_not?: InputMaybe<Scalars['Int']['input']>;
  approvalTimeoutSec_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  condoOrganizationId?: InputMaybe<Scalars['ID']['input']>;
  condoOrganizationId_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  condoOrganizationId_not?: InputMaybe<Scalars['ID']['input']>;
  condoOrganizationId_not_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  condoPropertyId?: InputMaybe<Scalars['ID']['input']>;
  condoPropertyId_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  condoPropertyId_not?: InputMaybe<Scalars['ID']['input']>;
  condoPropertyId_not_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdAt_gt?: InputMaybe<Scalars['String']['input']>;
  createdAt_gte?: InputMaybe<Scalars['String']['input']>;
  createdAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdAt_lt?: InputMaybe<Scalars['String']['input']>;
  createdAt_lte?: InputMaybe<Scalars['String']['input']>;
  createdAt_not?: InputMaybe<Scalars['String']['input']>;
  createdAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdBy?: InputMaybe<UserWhereInput>;
  createdBy_is_null?: InputMaybe<Scalars['Boolean']['input']>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_gt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_gte?: InputMaybe<Scalars['String']['input']>;
  deletedAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  deletedAt_lt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_lte?: InputMaybe<Scalars['String']['input']>;
  deletedAt_not?: InputMaybe<Scalars['String']['input']>;
  deletedAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  dv_gt?: InputMaybe<Scalars['Int']['input']>;
  dv_gte?: InputMaybe<Scalars['Int']['input']>;
  dv_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  dv_lt?: InputMaybe<Scalars['Int']['input']>;
  dv_lte?: InputMaybe<Scalars['Int']['input']>;
  dv_not?: InputMaybe<Scalars['Int']['input']>;
  dv_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  id?: InputMaybe<Scalars['ID']['input']>;
  id_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  id_not?: InputMaybe<Scalars['ID']['input']>;
  id_not_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  maxEscalationLevel?: InputMaybe<Scalars['Int']['input']>;
  maxEscalationLevel_gt?: InputMaybe<Scalars['Int']['input']>;
  maxEscalationLevel_gte?: InputMaybe<Scalars['Int']['input']>;
  maxEscalationLevel_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  maxEscalationLevel_lt?: InputMaybe<Scalars['Int']['input']>;
  maxEscalationLevel_lte?: InputMaybe<Scalars['Int']['input']>;
  maxEscalationLevel_not?: InputMaybe<Scalars['Int']['input']>;
  maxEscalationLevel_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  name?: InputMaybe<Scalars['String']['input']>;
  name_contains?: InputMaybe<Scalars['String']['input']>;
  name_contains_i?: InputMaybe<Scalars['String']['input']>;
  name_ends_with?: InputMaybe<Scalars['String']['input']>;
  name_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  name_i?: InputMaybe<Scalars['String']['input']>;
  name_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  name_not?: InputMaybe<Scalars['String']['input']>;
  name_not_contains?: InputMaybe<Scalars['String']['input']>;
  name_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  name_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  name_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  name_not_i?: InputMaybe<Scalars['String']['input']>;
  name_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  name_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  name_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  name_starts_with?: InputMaybe<Scalars['String']['input']>;
  name_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  newId?: InputMaybe<Scalars['String']['input']>;
  newId_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  newId_not?: InputMaybe<Scalars['String']['input']>;
  newId_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  sender?: InputMaybe<SenderFieldInput>;
  sender_in?: InputMaybe<Array<InputMaybe<SenderFieldInput>>>;
  sender_not?: InputMaybe<SenderFieldInput>;
  sender_not_in?: InputMaybe<Array<InputMaybe<SenderFieldInput>>>;
  siteType?: InputMaybe<SiteSiteTypeType>;
  siteType_in?: InputMaybe<Array<InputMaybe<SiteSiteTypeType>>>;
  siteType_not?: InputMaybe<SiteSiteTypeType>;
  siteType_not_in?: InputMaybe<Array<InputMaybe<SiteSiteTypeType>>>;
  timezone?: InputMaybe<Scalars['String']['input']>;
  timezone_contains?: InputMaybe<Scalars['String']['input']>;
  timezone_contains_i?: InputMaybe<Scalars['String']['input']>;
  timezone_ends_with?: InputMaybe<Scalars['String']['input']>;
  timezone_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  timezone_i?: InputMaybe<Scalars['String']['input']>;
  timezone_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  timezone_not?: InputMaybe<Scalars['String']['input']>;
  timezone_not_contains?: InputMaybe<Scalars['String']['input']>;
  timezone_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  timezone_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  timezone_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  timezone_not_i?: InputMaybe<Scalars['String']['input']>;
  timezone_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  timezone_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  timezone_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  timezone_starts_with?: InputMaybe<Scalars['String']['input']>;
  timezone_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_gt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_gte?: InputMaybe<Scalars['String']['input']>;
  updatedAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedAt_lt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_lte?: InputMaybe<Scalars['String']['input']>;
  updatedAt_not?: InputMaybe<Scalars['String']['input']>;
  updatedAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedBy?: InputMaybe<UserWhereInput>;
  updatedBy_is_null?: InputMaybe<Scalars['Boolean']['input']>;
  v?: InputMaybe<Scalars['Int']['input']>;
  v_gt?: InputMaybe<Scalars['Int']['input']>;
  v_gte?: InputMaybe<Scalars['Int']['input']>;
  v_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  v_lt?: InputMaybe<Scalars['Int']['input']>;
  v_lte?: InputMaybe<Scalars['Int']['input']>;
  v_not?: InputMaybe<Scalars['Int']['input']>;
  v_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  visitorDataRetentionDays?: InputMaybe<Scalars['Int']['input']>;
  visitorDataRetentionDays_gt?: InputMaybe<Scalars['Int']['input']>;
  visitorDataRetentionDays_gte?: InputMaybe<Scalars['Int']['input']>;
  visitorDataRetentionDays_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  visitorDataRetentionDays_lt?: InputMaybe<Scalars['Int']['input']>;
  visitorDataRetentionDays_lte?: InputMaybe<Scalars['Int']['input']>;
  visitorDataRetentionDays_not?: InputMaybe<Scalars['Int']['input']>;
  visitorDataRetentionDays_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
};

export type SiteWhereUniqueInput = {
  id: Scalars['ID']['input'];
};

export type SitesCreateInput = {
  data?: InputMaybe<SiteCreateInput>;
};

export type SitesUpdateInput = {
  data?: InputMaybe<SiteUpdateInput>;
  id: Scalars['ID']['input'];
};

export enum SortAttendanceHistoryRecordsBy {
  CreatedAtAsc = 'createdAt_ASC',
  CreatedAtDesc = 'createdAt_DESC',
  DeletedAtAsc = 'deletedAt_ASC',
  DeletedAtDesc = 'deletedAt_DESC',
  DvAsc = 'dv_ASC',
  DvDesc = 'dv_DESC',
  HistoryActionAsc = 'history_action_ASC',
  HistoryActionDesc = 'history_action_DESC',
  HistoryDateAsc = 'history_date_ASC',
  HistoryDateDesc = 'history_date_DESC',
  IdAsc = 'id_ASC',
  IdDesc = 'id_DESC',
  InAtAsc = 'inAt_ASC',
  InAtDesc = 'inAt_DESC',
  OutAtAsc = 'outAt_ASC',
  OutAtDesc = 'outAt_DESC',
  UpdatedAtAsc = 'updatedAt_ASC',
  UpdatedAtDesc = 'updatedAt_DESC',
  VAsc = 'v_ASC',
  VDesc = 'v_DESC'
}

export enum SortAttendancesBy {
  CreatedAtAsc = 'createdAt_ASC',
  CreatedAtDesc = 'createdAt_DESC',
  CreatedByAsc = 'createdBy_ASC',
  CreatedByDesc = 'createdBy_DESC',
  DeletedAtAsc = 'deletedAt_ASC',
  DeletedAtDesc = 'deletedAt_DESC',
  DvAsc = 'dv_ASC',
  DvDesc = 'dv_DESC',
  GateAsc = 'gate_ASC',
  GateDesc = 'gate_DESC',
  IdAsc = 'id_ASC',
  IdDesc = 'id_DESC',
  InAtAsc = 'inAt_ASC',
  InAtDesc = 'inAt_DESC',
  OutAtAsc = 'outAt_ASC',
  OutAtDesc = 'outAt_DESC',
  RegularVisitorAsc = 'regularVisitor_ASC',
  RegularVisitorDesc = 'regularVisitor_DESC',
  UpdatedAtAsc = 'updatedAt_ASC',
  UpdatedAtDesc = 'updatedAt_DESC',
  UpdatedByAsc = 'updatedBy_ASC',
  UpdatedByDesc = 'updatedBy_DESC',
  VAsc = 'v_ASC',
  VDesc = 'v_DESC'
}

export enum SortDeliveriesBy {
  ClientRequestIdAsc = 'clientRequestId_ASC',
  ClientRequestIdDesc = 'clientRequestId_DESC',
  CollectedAtAsc = 'collectedAt_ASC',
  CollectedAtDesc = 'collectedAt_DESC',
  CollectionOtpAsc = 'collectionOtp_ASC',
  CollectionOtpDesc = 'collectionOtp_DESC',
  CourierAsc = 'courier_ASC',
  CourierDesc = 'courier_DESC',
  CreatedAtAsc = 'createdAt_ASC',
  CreatedAtDesc = 'createdAt_DESC',
  CreatedByAsc = 'createdBy_ASC',
  CreatedByDesc = 'createdBy_DESC',
  DeletedAtAsc = 'deletedAt_ASC',
  DeletedAtDesc = 'deletedAt_DESC',
  DvAsc = 'dv_ASC',
  DvDesc = 'dv_DESC',
  GateAsc = 'gate_ASC',
  GateDesc = 'gate_DESC',
  HostLocationAsc = 'hostLocation_ASC',
  HostLocationDesc = 'hostLocation_DESC',
  IdAsc = 'id_ASC',
  IdDesc = 'id_DESC',
  NoteAsc = 'note_ASC',
  NoteDesc = 'note_DESC',
  ReceivedAtAsc = 'receivedAt_ASC',
  ReceivedAtDesc = 'receivedAt_DESC',
  StatusAsc = 'status_ASC',
  StatusDesc = 'status_DESC',
  UpdatedAtAsc = 'updatedAt_ASC',
  UpdatedAtDesc = 'updatedAt_DESC',
  UpdatedByAsc = 'updatedBy_ASC',
  UpdatedByDesc = 'updatedBy_DESC',
  VAsc = 'v_ASC',
  VDesc = 'v_DESC',
  VisitAsc = 'visit_ASC',
  VisitDesc = 'visit_DESC'
}

export enum SortDeliveryHistoryRecordsBy {
  ClientRequestIdAsc = 'clientRequestId_ASC',
  ClientRequestIdDesc = 'clientRequestId_DESC',
  CollectedAtAsc = 'collectedAt_ASC',
  CollectedAtDesc = 'collectedAt_DESC',
  CollectionOtpAsc = 'collectionOtp_ASC',
  CollectionOtpDesc = 'collectionOtp_DESC',
  CourierAsc = 'courier_ASC',
  CourierDesc = 'courier_DESC',
  CreatedAtAsc = 'createdAt_ASC',
  CreatedAtDesc = 'createdAt_DESC',
  DeletedAtAsc = 'deletedAt_ASC',
  DeletedAtDesc = 'deletedAt_DESC',
  DvAsc = 'dv_ASC',
  DvDesc = 'dv_DESC',
  HistoryActionAsc = 'history_action_ASC',
  HistoryActionDesc = 'history_action_DESC',
  HistoryDateAsc = 'history_date_ASC',
  HistoryDateDesc = 'history_date_DESC',
  IdAsc = 'id_ASC',
  IdDesc = 'id_DESC',
  NoteAsc = 'note_ASC',
  NoteDesc = 'note_DESC',
  ReceivedAtAsc = 'receivedAt_ASC',
  ReceivedAtDesc = 'receivedAt_DESC',
  StatusAsc = 'status_ASC',
  StatusDesc = 'status_DESC',
  UpdatedAtAsc = 'updatedAt_ASC',
  UpdatedAtDesc = 'updatedAt_DESC',
  VAsc = 'v_ASC',
  VDesc = 'v_DESC'
}

export enum SortEntryLogHistoryRecordsBy {
  CreatedAtAsc = 'createdAt_ASC',
  CreatedAtDesc = 'createdAt_DESC',
  DeletedAtAsc = 'deletedAt_ASC',
  DeletedAtDesc = 'deletedAt_DESC',
  DvAsc = 'dv_ASC',
  DvDesc = 'dv_DESC',
  ExitClientRequestIdAsc = 'exitClientRequestId_ASC',
  ExitClientRequestIdDesc = 'exitClientRequestId_DESC',
  HistoryActionAsc = 'history_action_ASC',
  HistoryActionDesc = 'history_action_DESC',
  HistoryDateAsc = 'history_date_ASC',
  HistoryDateDesc = 'history_date_DESC',
  IdAsc = 'id_ASC',
  IdDesc = 'id_DESC',
  InAtAsc = 'inAt_ASC',
  InAtDesc = 'inAt_DESC',
  KindAsc = 'kind_ASC',
  KindDesc = 'kind_DESC',
  OutAtAsc = 'outAt_ASC',
  OutAtDesc = 'outAt_DESC',
  PersonNameAsc = 'personName_ASC',
  PersonNameDesc = 'personName_DESC',
  SourceIdAsc = 'sourceId_ASC',
  SourceIdDesc = 'sourceId_DESC',
  UpdatedAtAsc = 'updatedAt_ASC',
  UpdatedAtDesc = 'updatedAt_DESC',
  VAsc = 'v_ASC',
  VDesc = 'v_DESC'
}

export enum SortEntryLogsBy {
  CreatedAtAsc = 'createdAt_ASC',
  CreatedAtDesc = 'createdAt_DESC',
  CreatedByAsc = 'createdBy_ASC',
  CreatedByDesc = 'createdBy_DESC',
  DeletedAtAsc = 'deletedAt_ASC',
  DeletedAtDesc = 'deletedAt_DESC',
  DvAsc = 'dv_ASC',
  DvDesc = 'dv_DESC',
  ExitClientRequestIdAsc = 'exitClientRequestId_ASC',
  ExitClientRequestIdDesc = 'exitClientRequestId_DESC',
  ExitGateAsc = 'exitGate_ASC',
  ExitGateDesc = 'exitGate_DESC',
  GateAsc = 'gate_ASC',
  GateDesc = 'gate_DESC',
  HostLocationAsc = 'hostLocation_ASC',
  HostLocationDesc = 'hostLocation_DESC',
  IdAsc = 'id_ASC',
  IdDesc = 'id_DESC',
  InAtAsc = 'inAt_ASC',
  InAtDesc = 'inAt_DESC',
  KindAsc = 'kind_ASC',
  KindDesc = 'kind_DESC',
  OutAtAsc = 'outAt_ASC',
  OutAtDesc = 'outAt_DESC',
  PersonNameAsc = 'personName_ASC',
  PersonNameDesc = 'personName_DESC',
  SiteAsc = 'site_ASC',
  SiteDesc = 'site_DESC',
  SourceIdAsc = 'sourceId_ASC',
  SourceIdDesc = 'sourceId_DESC',
  UpdatedAtAsc = 'updatedAt_ASC',
  UpdatedAtDesc = 'updatedAt_DESC',
  UpdatedByAsc = 'updatedBy_ASC',
  UpdatedByDesc = 'updatedBy_DESC',
  VAsc = 'v_ASC',
  VDesc = 'v_DESC'
}

export enum SortGateHistoryRecordsBy {
  CreatedAtAsc = 'createdAt_ASC',
  CreatedAtDesc = 'createdAt_DESC',
  DeletedAtAsc = 'deletedAt_ASC',
  DeletedAtDesc = 'deletedAt_DESC',
  DvAsc = 'dv_ASC',
  DvDesc = 'dv_DESC',
  HistoryActionAsc = 'history_action_ASC',
  HistoryActionDesc = 'history_action_DESC',
  HistoryDateAsc = 'history_date_ASC',
  HistoryDateDesc = 'history_date_DESC',
  IdAsc = 'id_ASC',
  IdDesc = 'id_DESC',
  IsActiveAsc = 'isActive_ASC',
  IsActiveDesc = 'isActive_DESC',
  NameAsc = 'name_ASC',
  NameDesc = 'name_DESC',
  UpdatedAtAsc = 'updatedAt_ASC',
  UpdatedAtDesc = 'updatedAt_DESC',
  VAsc = 'v_ASC',
  VDesc = 'v_DESC'
}

export enum SortGatesBy {
  CreatedAtAsc = 'createdAt_ASC',
  CreatedAtDesc = 'createdAt_DESC',
  CreatedByAsc = 'createdBy_ASC',
  CreatedByDesc = 'createdBy_DESC',
  DeletedAtAsc = 'deletedAt_ASC',
  DeletedAtDesc = 'deletedAt_DESC',
  DvAsc = 'dv_ASC',
  DvDesc = 'dv_DESC',
  IdAsc = 'id_ASC',
  IdDesc = 'id_DESC',
  IsActiveAsc = 'isActive_ASC',
  IsActiveDesc = 'isActive_DESC',
  NameAsc = 'name_ASC',
  NameDesc = 'name_DESC',
  SiteAsc = 'site_ASC',
  SiteDesc = 'site_DESC',
  UpdatedAtAsc = 'updatedAt_ASC',
  UpdatedAtDesc = 'updatedAt_DESC',
  UpdatedByAsc = 'updatedBy_ASC',
  UpdatedByDesc = 'updatedBy_DESC',
  VAsc = 'v_ASC',
  VDesc = 'v_DESC'
}

export enum SortGuardDeviceHistoryRecordsBy {
  CreatedAtAsc = 'createdAt_ASC',
  CreatedAtDesc = 'createdAt_DESC',
  DeletedAtAsc = 'deletedAt_ASC',
  DeletedAtDesc = 'deletedAt_DESC',
  DeviceIdAsc = 'deviceId_ASC',
  DeviceIdDesc = 'deviceId_DESC',
  DvAsc = 'dv_ASC',
  DvDesc = 'dv_DESC',
  HistoryActionAsc = 'history_action_ASC',
  HistoryActionDesc = 'history_action_DESC',
  HistoryDateAsc = 'history_date_ASC',
  HistoryDateDesc = 'history_date_DESC',
  IdAsc = 'id_ASC',
  IdDesc = 'id_DESC',
  LabelAsc = 'label_ASC',
  LabelDesc = 'label_DESC',
  LastSeenAtAsc = 'lastSeenAt_ASC',
  LastSeenAtDesc = 'lastSeenAt_DESC',
  OnDutyGuardNameAsc = 'onDutyGuardName_ASC',
  OnDutyGuardNameDesc = 'onDutyGuardName_DESC',
  UpdatedAtAsc = 'updatedAt_ASC',
  UpdatedAtDesc = 'updatedAt_DESC',
  VAsc = 'v_ASC',
  VDesc = 'v_DESC'
}

export enum SortGuardDevicesBy {
  CreatedAtAsc = 'createdAt_ASC',
  CreatedAtDesc = 'createdAt_DESC',
  CreatedByAsc = 'createdBy_ASC',
  CreatedByDesc = 'createdBy_DESC',
  DeletedAtAsc = 'deletedAt_ASC',
  DeletedAtDesc = 'deletedAt_DESC',
  DeviceIdAsc = 'deviceId_ASC',
  DeviceIdDesc = 'deviceId_DESC',
  DvAsc = 'dv_ASC',
  DvDesc = 'dv_DESC',
  GateAsc = 'gate_ASC',
  GateDesc = 'gate_DESC',
  IdAsc = 'id_ASC',
  IdDesc = 'id_DESC',
  LabelAsc = 'label_ASC',
  LabelDesc = 'label_DESC',
  LastSeenAtAsc = 'lastSeenAt_ASC',
  LastSeenAtDesc = 'lastSeenAt_DESC',
  OnDutyGuardNameAsc = 'onDutyGuardName_ASC',
  OnDutyGuardNameDesc = 'onDutyGuardName_DESC',
  UpdatedAtAsc = 'updatedAt_ASC',
  UpdatedAtDesc = 'updatedAt_DESC',
  UpdatedByAsc = 'updatedBy_ASC',
  UpdatedByDesc = 'updatedBy_DESC',
  UserAsc = 'user_ASC',
  UserDesc = 'user_DESC',
  VAsc = 'v_ASC',
  VDesc = 'v_DESC'
}

export enum SortGuardPinHistoryRecordsBy {
  CreatedAtAsc = 'createdAt_ASC',
  CreatedAtDesc = 'createdAt_DESC',
  DeletedAtAsc = 'deletedAt_ASC',
  DeletedAtDesc = 'deletedAt_DESC',
  DvAsc = 'dv_ASC',
  DvDesc = 'dv_DESC',
  HistoryActionAsc = 'history_action_ASC',
  HistoryActionDesc = 'history_action_DESC',
  HistoryDateAsc = 'history_date_ASC',
  HistoryDateDesc = 'history_date_DESC',
  IdAsc = 'id_ASC',
  IdDesc = 'id_DESC',
  LabelAsc = 'label_ASC',
  LabelDesc = 'label_DESC',
  PinHashAsc = 'pinHash_ASC',
  PinHashDesc = 'pinHash_DESC',
  UpdatedAtAsc = 'updatedAt_ASC',
  UpdatedAtDesc = 'updatedAt_DESC',
  VAsc = 'v_ASC',
  VDesc = 'v_DESC'
}

export enum SortGuardPinsBy {
  CreatedAtAsc = 'createdAt_ASC',
  CreatedAtDesc = 'createdAt_DESC',
  CreatedByAsc = 'createdBy_ASC',
  CreatedByDesc = 'createdBy_DESC',
  DeletedAtAsc = 'deletedAt_ASC',
  DeletedAtDesc = 'deletedAt_DESC',
  DvAsc = 'dv_ASC',
  DvDesc = 'dv_DESC',
  GateAsc = 'gate_ASC',
  GateDesc = 'gate_DESC',
  IdAsc = 'id_ASC',
  IdDesc = 'id_DESC',
  LabelAsc = 'label_ASC',
  LabelDesc = 'label_DESC',
  PinHashAsc = 'pinHash_ASC',
  PinHashDesc = 'pinHash_DESC',
  UpdatedAtAsc = 'updatedAt_ASC',
  UpdatedAtDesc = 'updatedAt_DESC',
  UpdatedByAsc = 'updatedBy_ASC',
  UpdatedByDesc = 'updatedBy_DESC',
  VAsc = 'v_ASC',
  VDesc = 'v_DESC'
}

export enum SortHostHistoryRecordsBy {
  CondoUserIdAsc = 'condoUserId_ASC',
  CondoUserIdDesc = 'condoUserId_DESC',
  CreatedAtAsc = 'createdAt_ASC',
  CreatedAtDesc = 'createdAt_DESC',
  DeletedAtAsc = 'deletedAt_ASC',
  DeletedAtDesc = 'deletedAt_DESC',
  DvAsc = 'dv_ASC',
  DvDesc = 'dv_DESC',
  EscalationOrderAsc = 'escalationOrder_ASC',
  EscalationOrderDesc = 'escalationOrder_DESC',
  HistoryActionAsc = 'history_action_ASC',
  HistoryActionDesc = 'history_action_DESC',
  HistoryDateAsc = 'history_date_ASC',
  HistoryDateDesc = 'history_date_DESC',
  IdAsc = 'id_ASC',
  IdDesc = 'id_DESC',
  IsLocationHeadAsc = 'isLocationHead_ASC',
  IsLocationHeadDesc = 'isLocationHead_DESC',
  NameAsc = 'name_ASC',
  NameDesc = 'name_DESC',
  PhoneAsc = 'phone_ASC',
  PhoneDesc = 'phone_DESC',
  ReceivesApprovalsAsc = 'receivesApprovals_ASC',
  ReceivesApprovalsDesc = 'receivesApprovals_DESC',
  UpdatedAtAsc = 'updatedAt_ASC',
  UpdatedAtDesc = 'updatedAt_DESC',
  VAsc = 'v_ASC',
  VDesc = 'v_DESC'
}

export enum SortHostLocationHistoryRecordsBy {
  CondoPropertyIdAsc = 'condoPropertyId_ASC',
  CondoPropertyIdDesc = 'condoPropertyId_DESC',
  CondoUnitNameAsc = 'condoUnitName_ASC',
  CondoUnitNameDesc = 'condoUnitName_DESC',
  CondoUnitTypeAsc = 'condoUnitType_ASC',
  CondoUnitTypeDesc = 'condoUnitType_DESC',
  CreatedAtAsc = 'createdAt_ASC',
  CreatedAtDesc = 'createdAt_DESC',
  DeletedAtAsc = 'deletedAt_ASC',
  DeletedAtDesc = 'deletedAt_DESC',
  DvAsc = 'dv_ASC',
  DvDesc = 'dv_DESC',
  HistoryActionAsc = 'history_action_ASC',
  HistoryActionDesc = 'history_action_DESC',
  HistoryDateAsc = 'history_date_ASC',
  HistoryDateDesc = 'history_date_DESC',
  IdAsc = 'id_ASC',
  IdDesc = 'id_DESC',
  NameAsc = 'name_ASC',
  NameDesc = 'name_DESC',
  UpdatedAtAsc = 'updatedAt_ASC',
  UpdatedAtDesc = 'updatedAt_DESC',
  VAsc = 'v_ASC',
  VDesc = 'v_DESC'
}

export enum SortHostLocationsBy {
  CondoPropertyIdAsc = 'condoPropertyId_ASC',
  CondoPropertyIdDesc = 'condoPropertyId_DESC',
  CondoUnitNameAsc = 'condoUnitName_ASC',
  CondoUnitNameDesc = 'condoUnitName_DESC',
  CondoUnitTypeAsc = 'condoUnitType_ASC',
  CondoUnitTypeDesc = 'condoUnitType_DESC',
  CreatedAtAsc = 'createdAt_ASC',
  CreatedAtDesc = 'createdAt_DESC',
  CreatedByAsc = 'createdBy_ASC',
  CreatedByDesc = 'createdBy_DESC',
  DeletedAtAsc = 'deletedAt_ASC',
  DeletedAtDesc = 'deletedAt_DESC',
  DvAsc = 'dv_ASC',
  DvDesc = 'dv_DESC',
  IdAsc = 'id_ASC',
  IdDesc = 'id_DESC',
  NameAsc = 'name_ASC',
  NameDesc = 'name_DESC',
  SiteAsc = 'site_ASC',
  SiteDesc = 'site_DESC',
  UpdatedAtAsc = 'updatedAt_ASC',
  UpdatedAtDesc = 'updatedAt_DESC',
  UpdatedByAsc = 'updatedBy_ASC',
  UpdatedByDesc = 'updatedBy_DESC',
  VAsc = 'v_ASC',
  VDesc = 'v_DESC'
}

export enum SortHostsBy {
  CondoUserIdAsc = 'condoUserId_ASC',
  CondoUserIdDesc = 'condoUserId_DESC',
  CreatedAtAsc = 'createdAt_ASC',
  CreatedAtDesc = 'createdAt_DESC',
  CreatedByAsc = 'createdBy_ASC',
  CreatedByDesc = 'createdBy_DESC',
  DeletedAtAsc = 'deletedAt_ASC',
  DeletedAtDesc = 'deletedAt_DESC',
  DvAsc = 'dv_ASC',
  DvDesc = 'dv_DESC',
  EscalationOrderAsc = 'escalationOrder_ASC',
  EscalationOrderDesc = 'escalationOrder_DESC',
  HostLocationAsc = 'hostLocation_ASC',
  HostLocationDesc = 'hostLocation_DESC',
  IdAsc = 'id_ASC',
  IdDesc = 'id_DESC',
  IsLocationHeadAsc = 'isLocationHead_ASC',
  IsLocationHeadDesc = 'isLocationHead_DESC',
  NameAsc = 'name_ASC',
  NameDesc = 'name_DESC',
  PhoneAsc = 'phone_ASC',
  PhoneDesc = 'phone_DESC',
  ReceivesApprovalsAsc = 'receivesApprovals_ASC',
  ReceivesApprovalsDesc = 'receivesApprovals_DESC',
  SiteAsc = 'site_ASC',
  SiteDesc = 'site_DESC',
  UpdatedAtAsc = 'updatedAt_ASC',
  UpdatedAtDesc = 'updatedAt_DESC',
  UpdatedByAsc = 'updatedBy_ASC',
  UpdatedByDesc = 'updatedBy_DESC',
  UserAsc = 'user_ASC',
  UserDesc = 'user_DESC',
  VAsc = 'v_ASC',
  VDesc = 'v_DESC'
}

export enum SortHouseholdInviteHistoryRecordsBy {
  AcceptedAtAsc = 'acceptedAt_ASC',
  AcceptedAtDesc = 'acceptedAt_DESC',
  CreatedAtAsc = 'createdAt_ASC',
  CreatedAtDesc = 'createdAt_DESC',
  DeletedAtAsc = 'deletedAt_ASC',
  DeletedAtDesc = 'deletedAt_DESC',
  DvAsc = 'dv_ASC',
  DvDesc = 'dv_DESC',
  ExpiresAtAsc = 'expiresAt_ASC',
  ExpiresAtDesc = 'expiresAt_DESC',
  HistoryActionAsc = 'history_action_ASC',
  HistoryActionDesc = 'history_action_DESC',
  HistoryDateAsc = 'history_date_ASC',
  HistoryDateDesc = 'history_date_DESC',
  IdAsc = 'id_ASC',
  IdDesc = 'id_DESC',
  InvitedNameAsc = 'invitedName_ASC',
  InvitedNameDesc = 'invitedName_DESC',
  InvitedPhoneAsc = 'invitedPhone_ASC',
  InvitedPhoneDesc = 'invitedPhone_DESC',
  ReceivesApprovalsAsc = 'receivesApprovals_ASC',
  ReceivesApprovalsDesc = 'receivesApprovals_DESC',
  RelationAsc = 'relation_ASC',
  RelationDesc = 'relation_DESC',
  StatusAsc = 'status_ASC',
  StatusDesc = 'status_DESC',
  UpdatedAtAsc = 'updatedAt_ASC',
  UpdatedAtDesc = 'updatedAt_DESC',
  VAsc = 'v_ASC',
  VDesc = 'v_DESC'
}

export enum SortHouseholdInvitesBy {
  AcceptedAtAsc = 'acceptedAt_ASC',
  AcceptedAtDesc = 'acceptedAt_DESC',
  AcceptedHostAsc = 'acceptedHost_ASC',
  AcceptedHostDesc = 'acceptedHost_DESC',
  CreatedAtAsc = 'createdAt_ASC',
  CreatedAtDesc = 'createdAt_DESC',
  CreatedByAsc = 'createdBy_ASC',
  CreatedByDesc = 'createdBy_DESC',
  DeletedAtAsc = 'deletedAt_ASC',
  DeletedAtDesc = 'deletedAt_DESC',
  DvAsc = 'dv_ASC',
  DvDesc = 'dv_DESC',
  ExpiresAtAsc = 'expiresAt_ASC',
  ExpiresAtDesc = 'expiresAt_DESC',
  HostLocationAsc = 'hostLocation_ASC',
  HostLocationDesc = 'hostLocation_DESC',
  IdAsc = 'id_ASC',
  IdDesc = 'id_DESC',
  InvitedByAsc = 'invitedBy_ASC',
  InvitedByDesc = 'invitedBy_DESC',
  InvitedNameAsc = 'invitedName_ASC',
  InvitedNameDesc = 'invitedName_DESC',
  InvitedPhoneAsc = 'invitedPhone_ASC',
  InvitedPhoneDesc = 'invitedPhone_DESC',
  ReceivesApprovalsAsc = 'receivesApprovals_ASC',
  ReceivesApprovalsDesc = 'receivesApprovals_DESC',
  RelationAsc = 'relation_ASC',
  RelationDesc = 'relation_DESC',
  SiteAsc = 'site_ASC',
  SiteDesc = 'site_DESC',
  StatusAsc = 'status_ASC',
  StatusDesc = 'status_DESC',
  UpdatedAtAsc = 'updatedAt_ASC',
  UpdatedAtDesc = 'updatedAt_DESC',
  UpdatedByAsc = 'updatedBy_ASC',
  UpdatedByDesc = 'updatedBy_DESC',
  VAsc = 'v_ASC',
  VDesc = 'v_DESC'
}

export enum SortPassHistoryRecordsBy {
  CodeAsc = 'code_ASC',
  CodeDesc = 'code_DESC',
  CreatedAtAsc = 'createdAt_ASC',
  CreatedAtDesc = 'createdAt_DESC',
  DeletedAtAsc = 'deletedAt_ASC',
  DeletedAtDesc = 'deletedAt_DESC',
  DvAsc = 'dv_ASC',
  DvDesc = 'dv_DESC',
  HistoryActionAsc = 'history_action_ASC',
  HistoryActionDesc = 'history_action_DESC',
  HistoryDateAsc = 'history_date_ASC',
  HistoryDateDesc = 'history_date_DESC',
  IdAsc = 'id_ASC',
  IdDesc = 'id_DESC',
  IsRevokedAsc = 'isRevoked_ASC',
  IsRevokedDesc = 'isRevoked_DESC',
  KindAsc = 'kind_ASC',
  KindDesc = 'kind_DESC',
  MaxUsesAsc = 'maxUses_ASC',
  MaxUsesDesc = 'maxUses_DESC',
  QrTokenAsc = 'qrToken_ASC',
  QrTokenDesc = 'qrToken_DESC',
  UpdatedAtAsc = 'updatedAt_ASC',
  UpdatedAtDesc = 'updatedAt_DESC',
  UsesAsc = 'uses_ASC',
  UsesDesc = 'uses_DESC',
  VAsc = 'v_ASC',
  VDesc = 'v_DESC',
  ValidFromAsc = 'validFrom_ASC',
  ValidFromDesc = 'validFrom_DESC',
  ValidToAsc = 'validTo_ASC',
  ValidToDesc = 'validTo_DESC',
  VisitorNameAsc = 'visitorName_ASC',
  VisitorNameDesc = 'visitorName_DESC',
  VisitorPhoneAsc = 'visitorPhone_ASC',
  VisitorPhoneDesc = 'visitorPhone_DESC'
}

export enum SortPassesBy {
  CodeAsc = 'code_ASC',
  CodeDesc = 'code_DESC',
  CreatedAtAsc = 'createdAt_ASC',
  CreatedAtDesc = 'createdAt_DESC',
  CreatedByAsc = 'createdBy_ASC',
  CreatedByDesc = 'createdBy_DESC',
  DeletedAtAsc = 'deletedAt_ASC',
  DeletedAtDesc = 'deletedAt_DESC',
  DvAsc = 'dv_ASC',
  DvDesc = 'dv_DESC',
  HostLocationAsc = 'hostLocation_ASC',
  HostLocationDesc = 'hostLocation_DESC',
  IdAsc = 'id_ASC',
  IdDesc = 'id_DESC',
  IsRevokedAsc = 'isRevoked_ASC',
  IsRevokedDesc = 'isRevoked_DESC',
  IssuedByAsc = 'issuedBy_ASC',
  IssuedByDesc = 'issuedBy_DESC',
  KindAsc = 'kind_ASC',
  KindDesc = 'kind_DESC',
  MaxUsesAsc = 'maxUses_ASC',
  MaxUsesDesc = 'maxUses_DESC',
  QrTokenAsc = 'qrToken_ASC',
  QrTokenDesc = 'qrToken_DESC',
  UpdatedAtAsc = 'updatedAt_ASC',
  UpdatedAtDesc = 'updatedAt_DESC',
  UpdatedByAsc = 'updatedBy_ASC',
  UpdatedByDesc = 'updatedBy_DESC',
  UsesAsc = 'uses_ASC',
  UsesDesc = 'uses_DESC',
  VAsc = 'v_ASC',
  VDesc = 'v_DESC',
  ValidFromAsc = 'validFrom_ASC',
  ValidFromDesc = 'validFrom_DESC',
  ValidToAsc = 'validTo_ASC',
  ValidToDesc = 'validTo_DESC',
  VisitorNameAsc = 'visitorName_ASC',
  VisitorNameDesc = 'visitorName_DESC',
  VisitorPhoneAsc = 'visitorPhone_ASC',
  VisitorPhoneDesc = 'visitorPhone_DESC'
}

export enum SortPushDeviceHistoryRecordsBy {
  AppAsc = 'app_ASC',
  AppDesc = 'app_DESC',
  CreatedAtAsc = 'createdAt_ASC',
  CreatedAtDesc = 'createdAt_DESC',
  DeletedAtAsc = 'deletedAt_ASC',
  DeletedAtDesc = 'deletedAt_DESC',
  DvAsc = 'dv_ASC',
  DvDesc = 'dv_DESC',
  HistoryActionAsc = 'history_action_ASC',
  HistoryActionDesc = 'history_action_DESC',
  HistoryDateAsc = 'history_date_ASC',
  HistoryDateDesc = 'history_date_DESC',
  IdAsc = 'id_ASC',
  IdDesc = 'id_DESC',
  PlatformAsc = 'platform_ASC',
  PlatformDesc = 'platform_DESC',
  TokenAsc = 'token_ASC',
  TokenDesc = 'token_DESC',
  UpdatedAtAsc = 'updatedAt_ASC',
  UpdatedAtDesc = 'updatedAt_DESC',
  VAsc = 'v_ASC',
  VDesc = 'v_DESC'
}

export enum SortPushDevicesBy {
  AppAsc = 'app_ASC',
  AppDesc = 'app_DESC',
  CreatedAtAsc = 'createdAt_ASC',
  CreatedAtDesc = 'createdAt_DESC',
  CreatedByAsc = 'createdBy_ASC',
  CreatedByDesc = 'createdBy_DESC',
  DeletedAtAsc = 'deletedAt_ASC',
  DeletedAtDesc = 'deletedAt_DESC',
  DvAsc = 'dv_ASC',
  DvDesc = 'dv_DESC',
  IdAsc = 'id_ASC',
  IdDesc = 'id_DESC',
  PlatformAsc = 'platform_ASC',
  PlatformDesc = 'platform_DESC',
  TokenAsc = 'token_ASC',
  TokenDesc = 'token_DESC',
  UpdatedAtAsc = 'updatedAt_ASC',
  UpdatedAtDesc = 'updatedAt_DESC',
  UpdatedByAsc = 'updatedBy_ASC',
  UpdatedByDesc = 'updatedBy_DESC',
  UserAsc = 'user_ASC',
  UserDesc = 'user_DESC',
  VAsc = 'v_ASC',
  VDesc = 'v_DESC'
}

export enum SortRegularVisitorHistoryRecordsBy {
  AccessCodeAsc = 'accessCode_ASC',
  AccessCodeDesc = 'accessCode_DESC',
  CreatedAtAsc = 'createdAt_ASC',
  CreatedAtDesc = 'createdAt_DESC',
  DeletedAtAsc = 'deletedAt_ASC',
  DeletedAtDesc = 'deletedAt_DESC',
  DvAsc = 'dv_ASC',
  DvDesc = 'dv_DESC',
  EntryAlertsEnabledAsc = 'entryAlertsEnabled_ASC',
  EntryAlertsEnabledDesc = 'entryAlertsEnabled_DESC',
  HistoryActionAsc = 'history_action_ASC',
  HistoryActionDesc = 'history_action_DESC',
  HistoryDateAsc = 'history_date_ASC',
  HistoryDateDesc = 'history_date_DESC',
  IdAsc = 'id_ASC',
  IdDesc = 'id_DESC',
  IsActiveAsc = 'isActive_ASC',
  IsActiveDesc = 'isActive_DESC',
  NameAsc = 'name_ASC',
  NameDesc = 'name_DESC',
  PermitExpiresOnAsc = 'permitExpiresOn_ASC',
  PermitExpiresOnDesc = 'permitExpiresOn_DESC',
  PhoneAsc = 'phone_ASC',
  PhoneDesc = 'phone_DESC',
  QrTokenAsc = 'qrToken_ASC',
  QrTokenDesc = 'qrToken_DESC',
  RoleAsc = 'role_ASC',
  RoleDesc = 'role_DESC',
  UpdatedAtAsc = 'updatedAt_ASC',
  UpdatedAtDesc = 'updatedAt_DESC',
  VAsc = 'v_ASC',
  VDesc = 'v_DESC'
}

export enum SortRegularVisitorsBy {
  AccessCodeAsc = 'accessCode_ASC',
  AccessCodeDesc = 'accessCode_DESC',
  CreatedAtAsc = 'createdAt_ASC',
  CreatedAtDesc = 'createdAt_DESC',
  CreatedByAsc = 'createdBy_ASC',
  CreatedByDesc = 'createdBy_DESC',
  DeletedAtAsc = 'deletedAt_ASC',
  DeletedAtDesc = 'deletedAt_DESC',
  DvAsc = 'dv_ASC',
  DvDesc = 'dv_DESC',
  EntryAlertsEnabledAsc = 'entryAlertsEnabled_ASC',
  EntryAlertsEnabledDesc = 'entryAlertsEnabled_DESC',
  HostLocationsAsc = 'hostLocations_ASC',
  HostLocationsDesc = 'hostLocations_DESC',
  IdAsc = 'id_ASC',
  IdDesc = 'id_DESC',
  IsActiveAsc = 'isActive_ASC',
  IsActiveDesc = 'isActive_DESC',
  NameAsc = 'name_ASC',
  NameDesc = 'name_DESC',
  PermitExpiresOnAsc = 'permitExpiresOn_ASC',
  PermitExpiresOnDesc = 'permitExpiresOn_DESC',
  PhoneAsc = 'phone_ASC',
  PhoneDesc = 'phone_DESC',
  QrTokenAsc = 'qrToken_ASC',
  QrTokenDesc = 'qrToken_DESC',
  RoleAsc = 'role_ASC',
  RoleDesc = 'role_DESC',
  SiteAsc = 'site_ASC',
  SiteDesc = 'site_DESC',
  UpdatedAtAsc = 'updatedAt_ASC',
  UpdatedAtDesc = 'updatedAt_DESC',
  UpdatedByAsc = 'updatedBy_ASC',
  UpdatedByDesc = 'updatedBy_DESC',
  VAsc = 'v_ASC',
  VDesc = 'v_DESC'
}

export enum SortSiteAdminHistoryRecordsBy {
  CreatedAtAsc = 'createdAt_ASC',
  CreatedAtDesc = 'createdAt_DESC',
  DeletedAtAsc = 'deletedAt_ASC',
  DeletedAtDesc = 'deletedAt_DESC',
  DvAsc = 'dv_ASC',
  DvDesc = 'dv_DESC',
  HistoryActionAsc = 'history_action_ASC',
  HistoryActionDesc = 'history_action_DESC',
  HistoryDateAsc = 'history_date_ASC',
  HistoryDateDesc = 'history_date_DESC',
  IdAsc = 'id_ASC',
  IdDesc = 'id_DESC',
  UpdatedAtAsc = 'updatedAt_ASC',
  UpdatedAtDesc = 'updatedAt_DESC',
  VAsc = 'v_ASC',
  VDesc = 'v_DESC'
}

export enum SortSiteAdminsBy {
  CreatedAtAsc = 'createdAt_ASC',
  CreatedAtDesc = 'createdAt_DESC',
  CreatedByAsc = 'createdBy_ASC',
  CreatedByDesc = 'createdBy_DESC',
  DeletedAtAsc = 'deletedAt_ASC',
  DeletedAtDesc = 'deletedAt_DESC',
  DvAsc = 'dv_ASC',
  DvDesc = 'dv_DESC',
  IdAsc = 'id_ASC',
  IdDesc = 'id_DESC',
  SiteAsc = 'site_ASC',
  SiteDesc = 'site_DESC',
  UpdatedAtAsc = 'updatedAt_ASC',
  UpdatedAtDesc = 'updatedAt_DESC',
  UpdatedByAsc = 'updatedBy_ASC',
  UpdatedByDesc = 'updatedBy_DESC',
  UserAsc = 'user_ASC',
  UserDesc = 'user_DESC',
  VAsc = 'v_ASC',
  VDesc = 'v_DESC'
}

export enum SortSiteHistoryRecordsBy {
  ApprovalTimeoutSecAsc = 'approvalTimeoutSec_ASC',
  ApprovalTimeoutSecDesc = 'approvalTimeoutSec_DESC',
  CondoOrganizationIdAsc = 'condoOrganizationId_ASC',
  CondoOrganizationIdDesc = 'condoOrganizationId_DESC',
  CondoPropertyIdAsc = 'condoPropertyId_ASC',
  CondoPropertyIdDesc = 'condoPropertyId_DESC',
  CreatedAtAsc = 'createdAt_ASC',
  CreatedAtDesc = 'createdAt_DESC',
  DeletedAtAsc = 'deletedAt_ASC',
  DeletedAtDesc = 'deletedAt_DESC',
  DvAsc = 'dv_ASC',
  DvDesc = 'dv_DESC',
  HistoryActionAsc = 'history_action_ASC',
  HistoryActionDesc = 'history_action_DESC',
  HistoryDateAsc = 'history_date_ASC',
  HistoryDateDesc = 'history_date_DESC',
  IdAsc = 'id_ASC',
  IdDesc = 'id_DESC',
  MaxEscalationLevelAsc = 'maxEscalationLevel_ASC',
  MaxEscalationLevelDesc = 'maxEscalationLevel_DESC',
  NameAsc = 'name_ASC',
  NameDesc = 'name_DESC',
  SiteTypeAsc = 'siteType_ASC',
  SiteTypeDesc = 'siteType_DESC',
  TimezoneAsc = 'timezone_ASC',
  TimezoneDesc = 'timezone_DESC',
  UpdatedAtAsc = 'updatedAt_ASC',
  UpdatedAtDesc = 'updatedAt_DESC',
  VAsc = 'v_ASC',
  VDesc = 'v_DESC',
  VisitorDataRetentionDaysAsc = 'visitorDataRetentionDays_ASC',
  VisitorDataRetentionDaysDesc = 'visitorDataRetentionDays_DESC'
}

export enum SortSitesBy {
  ApprovalTimeoutSecAsc = 'approvalTimeoutSec_ASC',
  ApprovalTimeoutSecDesc = 'approvalTimeoutSec_DESC',
  CondoOrganizationIdAsc = 'condoOrganizationId_ASC',
  CondoOrganizationIdDesc = 'condoOrganizationId_DESC',
  CondoPropertyIdAsc = 'condoPropertyId_ASC',
  CondoPropertyIdDesc = 'condoPropertyId_DESC',
  CreatedAtAsc = 'createdAt_ASC',
  CreatedAtDesc = 'createdAt_DESC',
  CreatedByAsc = 'createdBy_ASC',
  CreatedByDesc = 'createdBy_DESC',
  DeletedAtAsc = 'deletedAt_ASC',
  DeletedAtDesc = 'deletedAt_DESC',
  DvAsc = 'dv_ASC',
  DvDesc = 'dv_DESC',
  IdAsc = 'id_ASC',
  IdDesc = 'id_DESC',
  MaxEscalationLevelAsc = 'maxEscalationLevel_ASC',
  MaxEscalationLevelDesc = 'maxEscalationLevel_DESC',
  NameAsc = 'name_ASC',
  NameDesc = 'name_DESC',
  SiteTypeAsc = 'siteType_ASC',
  SiteTypeDesc = 'siteType_DESC',
  TimezoneAsc = 'timezone_ASC',
  TimezoneDesc = 'timezone_DESC',
  UpdatedAtAsc = 'updatedAt_ASC',
  UpdatedAtDesc = 'updatedAt_DESC',
  UpdatedByAsc = 'updatedBy_ASC',
  UpdatedByDesc = 'updatedBy_DESC',
  VAsc = 'v_ASC',
  VDesc = 'v_DESC',
  VisitorDataRetentionDaysAsc = 'visitorDataRetentionDays_ASC',
  VisitorDataRetentionDaysDesc = 'visitorDataRetentionDays_DESC'
}

export enum SortUserHistoryRecordsBy {
  CondoUserIdAsc = 'condoUserId_ASC',
  CondoUserIdDesc = 'condoUserId_DESC',
  CreatedAtAsc = 'createdAt_ASC',
  CreatedAtDesc = 'createdAt_DESC',
  DeletedAtAsc = 'deletedAt_ASC',
  DeletedAtDesc = 'deletedAt_DESC',
  DvAsc = 'dv_ASC',
  DvDesc = 'dv_DESC',
  EmailAsc = 'email_ASC',
  EmailDesc = 'email_DESC',
  HistoryActionAsc = 'history_action_ASC',
  HistoryActionDesc = 'history_action_DESC',
  HistoryDateAsc = 'history_date_ASC',
  HistoryDateDesc = 'history_date_DESC',
  IdAsc = 'id_ASC',
  IdDesc = 'id_DESC',
  IsAdminAsc = 'isAdmin_ASC',
  IsAdminDesc = 'isAdmin_DESC',
  IsSupportAsc = 'isSupport_ASC',
  IsSupportDesc = 'isSupport_DESC',
  LastSignInAtAsc = 'lastSignInAt_ASC',
  LastSignInAtDesc = 'lastSignInAt_DESC',
  NameAsc = 'name_ASC',
  NameDesc = 'name_DESC',
  PasswordAsc = 'password_ASC',
  PasswordDesc = 'password_DESC',
  PhoneAsc = 'phone_ASC',
  PhoneDesc = 'phone_DESC',
  TypeAsc = 'type_ASC',
  TypeDesc = 'type_DESC',
  UpdatedAtAsc = 'updatedAt_ASC',
  UpdatedAtDesc = 'updatedAt_DESC',
  VAsc = 'v_ASC',
  VDesc = 'v_DESC'
}

export enum SortUsersBy {
  CondoUserIdAsc = 'condoUserId_ASC',
  CondoUserIdDesc = 'condoUserId_DESC',
  CreatedAtAsc = 'createdAt_ASC',
  CreatedAtDesc = 'createdAt_DESC',
  CreatedByAsc = 'createdBy_ASC',
  CreatedByDesc = 'createdBy_DESC',
  DeletedAtAsc = 'deletedAt_ASC',
  DeletedAtDesc = 'deletedAt_DESC',
  DvAsc = 'dv_ASC',
  DvDesc = 'dv_DESC',
  EmailAsc = 'email_ASC',
  EmailDesc = 'email_DESC',
  IdAsc = 'id_ASC',
  IdDesc = 'id_DESC',
  IsAdminAsc = 'isAdmin_ASC',
  IsAdminDesc = 'isAdmin_DESC',
  IsSupportAsc = 'isSupport_ASC',
  IsSupportDesc = 'isSupport_DESC',
  LastSignInAtAsc = 'lastSignInAt_ASC',
  LastSignInAtDesc = 'lastSignInAt_DESC',
  NameAsc = 'name_ASC',
  NameDesc = 'name_DESC',
  PhoneAsc = 'phone_ASC',
  PhoneDesc = 'phone_DESC',
  TypeAsc = 'type_ASC',
  TypeDesc = 'type_DESC',
  UpdatedAtAsc = 'updatedAt_ASC',
  UpdatedAtDesc = 'updatedAt_DESC',
  UpdatedByAsc = 'updatedBy_ASC',
  UpdatedByDesc = 'updatedBy_DESC',
  VAsc = 'v_ASC',
  VDesc = 'v_DESC'
}

export enum SortVisitHistoryRecordsBy {
  ClientRequestIdAsc = 'clientRequestId_ASC',
  ClientRequestIdDesc = 'clientRequestId_DESC',
  CreatedAtAsc = 'createdAt_ASC',
  CreatedAtDesc = 'createdAt_DESC',
  DecidedAtAsc = 'decidedAt_ASC',
  DecidedAtDesc = 'decidedAt_DESC',
  DeletedAtAsc = 'deletedAt_ASC',
  DeletedAtDesc = 'deletedAt_DESC',
  DvAsc = 'dv_ASC',
  DvDesc = 'dv_DESC',
  EscalationLevelAsc = 'escalationLevel_ASC',
  EscalationLevelDesc = 'escalationLevel_DESC',
  HistoryActionAsc = 'history_action_ASC',
  HistoryActionDesc = 'history_action_DESC',
  HistoryDateAsc = 'history_date_ASC',
  HistoryDateDesc = 'history_date_DESC',
  IdAsc = 'id_ASC',
  IdDesc = 'id_DESC',
  NextEscalationAtAsc = 'nextEscalationAt_ASC',
  NextEscalationAtDesc = 'nextEscalationAt_DESC',
  NoteAsc = 'note_ASC',
  NoteDesc = 'note_DESC',
  PurposeAsc = 'purpose_ASC',
  PurposeDesc = 'purpose_DESC',
  StatusAsc = 'status_ASC',
  StatusDesc = 'status_DESC',
  UpdatedAtAsc = 'updatedAt_ASC',
  UpdatedAtDesc = 'updatedAt_DESC',
  VAsc = 'v_ASC',
  VDesc = 'v_DESC',
  VisitorNameAsc = 'visitorName_ASC',
  VisitorNameDesc = 'visitorName_DESC',
  VisitorPhoneAsc = 'visitorPhone_ASC',
  VisitorPhoneDesc = 'visitorPhone_DESC'
}

export enum SortVisitsBy {
  ClientRequestIdAsc = 'clientRequestId_ASC',
  ClientRequestIdDesc = 'clientRequestId_DESC',
  CreatedAtAsc = 'createdAt_ASC',
  CreatedAtDesc = 'createdAt_DESC',
  CreatedByDeviceAsc = 'createdByDevice_ASC',
  CreatedByDeviceDesc = 'createdByDevice_DESC',
  CreatedByAsc = 'createdBy_ASC',
  CreatedByDesc = 'createdBy_DESC',
  DecidedAtAsc = 'decidedAt_ASC',
  DecidedAtDesc = 'decidedAt_DESC',
  DecidedByAsc = 'decidedBy_ASC',
  DecidedByDesc = 'decidedBy_DESC',
  DeletedAtAsc = 'deletedAt_ASC',
  DeletedAtDesc = 'deletedAt_DESC',
  DvAsc = 'dv_ASC',
  DvDesc = 'dv_DESC',
  EscalationLevelAsc = 'escalationLevel_ASC',
  EscalationLevelDesc = 'escalationLevel_DESC',
  GateAsc = 'gate_ASC',
  GateDesc = 'gate_DESC',
  HostLocationAsc = 'hostLocation_ASC',
  HostLocationDesc = 'hostLocation_DESC',
  IdAsc = 'id_ASC',
  IdDesc = 'id_DESC',
  NextEscalationAtAsc = 'nextEscalationAt_ASC',
  NextEscalationAtDesc = 'nextEscalationAt_DESC',
  NoteAsc = 'note_ASC',
  NoteDesc = 'note_DESC',
  PassAsc = 'pass_ASC',
  PassDesc = 'pass_DESC',
  PurposeAsc = 'purpose_ASC',
  PurposeDesc = 'purpose_DESC',
  StatusAsc = 'status_ASC',
  StatusDesc = 'status_DESC',
  UpdatedAtAsc = 'updatedAt_ASC',
  UpdatedAtDesc = 'updatedAt_DESC',
  UpdatedByAsc = 'updatedBy_ASC',
  UpdatedByDesc = 'updatedBy_DESC',
  VAsc = 'v_ASC',
  VDesc = 'v_DESC',
  VisitorNameAsc = 'visitorName_ASC',
  VisitorNameDesc = 'visitorName_DESC',
  VisitorPhoneAsc = 'visitorPhone_ASC',
  VisitorPhoneDesc = 'visitorPhone_DESC'
}

export type UpdateHouseholdMemberInput = {
  escalationOrder?: InputMaybe<Scalars['Int']['input']>;
  hostId: Scalars['ID']['input'];
  receivesApprovals?: InputMaybe<Scalars['Boolean']['input']>;
};

/**  Users authorized by oidc auth  */
export type User = {
  __typename?: 'User';
  /**
   * This virtual field will be resolved in one of the following ways (in this order):
   *  1. Execution of 'labelResolver' set on the User List config, or
   *  2. As an alias to the field set on 'labelField' in the User List config, or
   *  3. As an alias to a 'name' field on the User List (if one exists), or
   *  4. As an alias to the 'id' field on the User List.
   */
  _label_?: Maybe<Scalars['String']['output']>;
  /**  Id of the Condo user behind this account (set when the user signed in with a Condo token)  */
  condoUserId?: Maybe<Scalars['ID']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  /**  Identifies a user, which has created this record. It is a technical connection, that can represent real users, as well as automated systems (bots, scripts). This field should not participate in business logic.  */
  createdBy?: Maybe<User>;
  deletedAt?: Maybe<Scalars['String']['output']>;
  /**  Data structure Version  */
  dv?: Maybe<Scalars['Int']['output']>;
  /**  The user's email  */
  email?: Maybe<Scalars['String']['output']>;
  id: Scalars['ID']['output'];
  /**  Whether the user admin or not  */
  isAdmin?: Maybe<Scalars['Boolean']['output']>;
  /**  Whether the user support or not  */
  isSupport?: Maybe<Scalars['Boolean']['output']>;
  /**  Last sign-in to the Resident or Guard app (pilot adoption metrics)  */
  lastSignInAt?: Maybe<Scalars['String']['output']>;
  /**  The user's name  */
  name?: Maybe<Scalars['String']['output']>;
  newId?: Maybe<Scalars['String']['output']>;
  /**  The user's password  */
  password_is_set?: Maybe<Scalars['Boolean']['output']>;
  /**  The user's phone in E.164 format (residents and employees)  */
  phone?: Maybe<Scalars['String']['output']>;
  /**  Client-side device identification used for the anti-fraud detection. Example `{ "dv":1, "fingerprint":"VaxSw2aXZa"}`. Where the `fingerprint` should be the same for the same devices and it's not linked to the user ID. It's the device ID like browser / mobile application / remote system  */
  sender?: Maybe<SenderField>;
  /**  condo.User.type  */
  type?: Maybe<UserTypeType>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  /**  Identifies a user, which has updated this record. It is a technical connection, that can represent real users, as well as automated systems (bots, scripts). This field should not participate in business logic.  */
  updatedBy?: Maybe<User>;
  v?: Maybe<Scalars['Int']['output']>;
};

export type UserCreateInput = {
  condoUserId?: InputMaybe<Scalars['ID']['input']>;
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdBy?: InputMaybe<UserRelateToOneInput>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  email?: InputMaybe<Scalars['String']['input']>;
  isAdmin?: InputMaybe<Scalars['Boolean']['input']>;
  isSupport?: InputMaybe<Scalars['Boolean']['input']>;
  lastSignInAt?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  newId?: InputMaybe<Scalars['String']['input']>;
  password?: InputMaybe<Scalars['String']['input']>;
  phone?: InputMaybe<Scalars['String']['input']>;
  sender?: InputMaybe<SenderFieldInput>;
  type?: InputMaybe<UserTypeType>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<UserRelateToOneInput>;
  v?: InputMaybe<Scalars['Int']['input']>;
};

/**  A keystone list  */
export type UserHistoryRecord = {
  __typename?: 'UserHistoryRecord';
  /**
   * This virtual field will be resolved in one of the following ways (in this order):
   *  1. Execution of 'labelResolver' set on the UserHistoryRecord List config, or
   *  2. As an alias to the field set on 'labelField' in the UserHistoryRecord List config, or
   *  3. As an alias to a 'name' field on the UserHistoryRecord List (if one exists), or
   *  4. As an alias to the 'id' field on the UserHistoryRecord List.
   */
  _label_?: Maybe<Scalars['String']['output']>;
  condoUserId?: Maybe<Scalars['ID']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  deletedAt?: Maybe<Scalars['String']['output']>;
  dv?: Maybe<Scalars['Int']['output']>;
  email?: Maybe<Scalars['String']['output']>;
  history_action?: Maybe<UserHistoryRecordHistoryActionType>;
  history_date?: Maybe<Scalars['String']['output']>;
  history_id?: Maybe<Scalars['String']['output']>;
  id: Scalars['ID']['output'];
  isAdmin?: Maybe<Scalars['Boolean']['output']>;
  isSupport?: Maybe<Scalars['Boolean']['output']>;
  lastSignInAt?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  newId?: Maybe<Scalars['JSON']['output']>;
  password?: Maybe<Scalars['String']['output']>;
  phone?: Maybe<Scalars['String']['output']>;
  sender?: Maybe<Scalars['JSON']['output']>;
  type?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  v?: Maybe<Scalars['Int']['output']>;
};

export type UserHistoryRecordCreateInput = {
  condoUserId?: InputMaybe<Scalars['ID']['input']>;
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdBy?: InputMaybe<Scalars['String']['input']>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  email?: InputMaybe<Scalars['String']['input']>;
  history_action?: InputMaybe<UserHistoryRecordHistoryActionType>;
  history_date?: InputMaybe<Scalars['String']['input']>;
  history_id?: InputMaybe<Scalars['String']['input']>;
  isAdmin?: InputMaybe<Scalars['Boolean']['input']>;
  isSupport?: InputMaybe<Scalars['Boolean']['input']>;
  lastSignInAt?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  newId?: InputMaybe<Scalars['JSON']['input']>;
  password?: InputMaybe<Scalars['String']['input']>;
  phone?: InputMaybe<Scalars['String']['input']>;
  sender?: InputMaybe<Scalars['JSON']['input']>;
  type?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<Scalars['String']['input']>;
  v?: InputMaybe<Scalars['Int']['input']>;
};

export enum UserHistoryRecordHistoryActionType {
  C = 'c',
  D = 'd',
  U = 'u'
}

export type UserHistoryRecordUpdateInput = {
  condoUserId?: InputMaybe<Scalars['ID']['input']>;
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdBy?: InputMaybe<Scalars['String']['input']>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  email?: InputMaybe<Scalars['String']['input']>;
  history_action?: InputMaybe<UserHistoryRecordHistoryActionType>;
  history_date?: InputMaybe<Scalars['String']['input']>;
  history_id?: InputMaybe<Scalars['String']['input']>;
  isAdmin?: InputMaybe<Scalars['Boolean']['input']>;
  isSupport?: InputMaybe<Scalars['Boolean']['input']>;
  lastSignInAt?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  newId?: InputMaybe<Scalars['JSON']['input']>;
  password?: InputMaybe<Scalars['String']['input']>;
  phone?: InputMaybe<Scalars['String']['input']>;
  sender?: InputMaybe<Scalars['JSON']['input']>;
  type?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<Scalars['String']['input']>;
  v?: InputMaybe<Scalars['Int']['input']>;
};

export type UserHistoryRecordWhereInput = {
  AND?: InputMaybe<Array<InputMaybe<UserHistoryRecordWhereInput>>>;
  OR?: InputMaybe<Array<InputMaybe<UserHistoryRecordWhereInput>>>;
  condoUserId?: InputMaybe<Scalars['ID']['input']>;
  condoUserId_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  condoUserId_not?: InputMaybe<Scalars['ID']['input']>;
  condoUserId_not_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdAt_gt?: InputMaybe<Scalars['String']['input']>;
  createdAt_gte?: InputMaybe<Scalars['String']['input']>;
  createdAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdAt_lt?: InputMaybe<Scalars['String']['input']>;
  createdAt_lte?: InputMaybe<Scalars['String']['input']>;
  createdAt_not?: InputMaybe<Scalars['String']['input']>;
  createdAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdBy?: InputMaybe<Scalars['String']['input']>;
  createdBy_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdBy_not?: InputMaybe<Scalars['String']['input']>;
  createdBy_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_gt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_gte?: InputMaybe<Scalars['String']['input']>;
  deletedAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  deletedAt_lt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_lte?: InputMaybe<Scalars['String']['input']>;
  deletedAt_not?: InputMaybe<Scalars['String']['input']>;
  deletedAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  dv_gt?: InputMaybe<Scalars['Int']['input']>;
  dv_gte?: InputMaybe<Scalars['Int']['input']>;
  dv_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  dv_lt?: InputMaybe<Scalars['Int']['input']>;
  dv_lte?: InputMaybe<Scalars['Int']['input']>;
  dv_not?: InputMaybe<Scalars['Int']['input']>;
  dv_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  email?: InputMaybe<Scalars['String']['input']>;
  email_contains?: InputMaybe<Scalars['String']['input']>;
  email_contains_i?: InputMaybe<Scalars['String']['input']>;
  email_ends_with?: InputMaybe<Scalars['String']['input']>;
  email_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  email_i?: InputMaybe<Scalars['String']['input']>;
  email_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  email_not?: InputMaybe<Scalars['String']['input']>;
  email_not_contains?: InputMaybe<Scalars['String']['input']>;
  email_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  email_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  email_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  email_not_i?: InputMaybe<Scalars['String']['input']>;
  email_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  email_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  email_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  email_starts_with?: InputMaybe<Scalars['String']['input']>;
  email_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  history_action?: InputMaybe<UserHistoryRecordHistoryActionType>;
  history_action_in?: InputMaybe<Array<InputMaybe<UserHistoryRecordHistoryActionType>>>;
  history_action_not?: InputMaybe<UserHistoryRecordHistoryActionType>;
  history_action_not_in?: InputMaybe<Array<InputMaybe<UserHistoryRecordHistoryActionType>>>;
  history_date?: InputMaybe<Scalars['String']['input']>;
  history_date_gt?: InputMaybe<Scalars['String']['input']>;
  history_date_gte?: InputMaybe<Scalars['String']['input']>;
  history_date_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  history_date_lt?: InputMaybe<Scalars['String']['input']>;
  history_date_lte?: InputMaybe<Scalars['String']['input']>;
  history_date_not?: InputMaybe<Scalars['String']['input']>;
  history_date_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  history_id?: InputMaybe<Scalars['String']['input']>;
  history_id_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  history_id_not?: InputMaybe<Scalars['String']['input']>;
  history_id_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  id?: InputMaybe<Scalars['ID']['input']>;
  id_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  id_not?: InputMaybe<Scalars['ID']['input']>;
  id_not_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  isAdmin?: InputMaybe<Scalars['Boolean']['input']>;
  isAdmin_not?: InputMaybe<Scalars['Boolean']['input']>;
  isSupport?: InputMaybe<Scalars['Boolean']['input']>;
  isSupport_not?: InputMaybe<Scalars['Boolean']['input']>;
  lastSignInAt?: InputMaybe<Scalars['String']['input']>;
  lastSignInAt_gt?: InputMaybe<Scalars['String']['input']>;
  lastSignInAt_gte?: InputMaybe<Scalars['String']['input']>;
  lastSignInAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  lastSignInAt_lt?: InputMaybe<Scalars['String']['input']>;
  lastSignInAt_lte?: InputMaybe<Scalars['String']['input']>;
  lastSignInAt_not?: InputMaybe<Scalars['String']['input']>;
  lastSignInAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  name?: InputMaybe<Scalars['String']['input']>;
  name_contains?: InputMaybe<Scalars['String']['input']>;
  name_contains_i?: InputMaybe<Scalars['String']['input']>;
  name_ends_with?: InputMaybe<Scalars['String']['input']>;
  name_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  name_i?: InputMaybe<Scalars['String']['input']>;
  name_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  name_not?: InputMaybe<Scalars['String']['input']>;
  name_not_contains?: InputMaybe<Scalars['String']['input']>;
  name_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  name_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  name_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  name_not_i?: InputMaybe<Scalars['String']['input']>;
  name_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  name_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  name_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  name_starts_with?: InputMaybe<Scalars['String']['input']>;
  name_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  newId?: InputMaybe<Scalars['JSON']['input']>;
  newId_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  newId_not?: InputMaybe<Scalars['JSON']['input']>;
  newId_not_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  password?: InputMaybe<Scalars['String']['input']>;
  password_contains?: InputMaybe<Scalars['String']['input']>;
  password_contains_i?: InputMaybe<Scalars['String']['input']>;
  password_ends_with?: InputMaybe<Scalars['String']['input']>;
  password_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  password_i?: InputMaybe<Scalars['String']['input']>;
  password_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  password_not?: InputMaybe<Scalars['String']['input']>;
  password_not_contains?: InputMaybe<Scalars['String']['input']>;
  password_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  password_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  password_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  password_not_i?: InputMaybe<Scalars['String']['input']>;
  password_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  password_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  password_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  password_starts_with?: InputMaybe<Scalars['String']['input']>;
  password_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  phone?: InputMaybe<Scalars['String']['input']>;
  phone_contains?: InputMaybe<Scalars['String']['input']>;
  phone_contains_i?: InputMaybe<Scalars['String']['input']>;
  phone_ends_with?: InputMaybe<Scalars['String']['input']>;
  phone_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  phone_i?: InputMaybe<Scalars['String']['input']>;
  phone_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  phone_not?: InputMaybe<Scalars['String']['input']>;
  phone_not_contains?: InputMaybe<Scalars['String']['input']>;
  phone_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  phone_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  phone_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  phone_not_i?: InputMaybe<Scalars['String']['input']>;
  phone_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  phone_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  phone_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  phone_starts_with?: InputMaybe<Scalars['String']['input']>;
  phone_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  sender?: InputMaybe<Scalars['JSON']['input']>;
  sender_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  sender_not?: InputMaybe<Scalars['JSON']['input']>;
  sender_not_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  type?: InputMaybe<Scalars['String']['input']>;
  type_contains?: InputMaybe<Scalars['String']['input']>;
  type_contains_i?: InputMaybe<Scalars['String']['input']>;
  type_ends_with?: InputMaybe<Scalars['String']['input']>;
  type_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  type_i?: InputMaybe<Scalars['String']['input']>;
  type_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  type_not?: InputMaybe<Scalars['String']['input']>;
  type_not_contains?: InputMaybe<Scalars['String']['input']>;
  type_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  type_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  type_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  type_not_i?: InputMaybe<Scalars['String']['input']>;
  type_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  type_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  type_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  type_starts_with?: InputMaybe<Scalars['String']['input']>;
  type_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_gt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_gte?: InputMaybe<Scalars['String']['input']>;
  updatedAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedAt_lt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_lte?: InputMaybe<Scalars['String']['input']>;
  updatedAt_not?: InputMaybe<Scalars['String']['input']>;
  updatedAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedBy?: InputMaybe<Scalars['String']['input']>;
  updatedBy_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedBy_not?: InputMaybe<Scalars['String']['input']>;
  updatedBy_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  v?: InputMaybe<Scalars['Int']['input']>;
  v_gt?: InputMaybe<Scalars['Int']['input']>;
  v_gte?: InputMaybe<Scalars['Int']['input']>;
  v_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  v_lt?: InputMaybe<Scalars['Int']['input']>;
  v_lte?: InputMaybe<Scalars['Int']['input']>;
  v_not?: InputMaybe<Scalars['Int']['input']>;
  v_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
};

export type UserHistoryRecordWhereUniqueInput = {
  id: Scalars['ID']['input'];
};

export type UserHistoryRecordsCreateInput = {
  data?: InputMaybe<UserHistoryRecordCreateInput>;
};

export type UserHistoryRecordsUpdateInput = {
  data?: InputMaybe<UserHistoryRecordUpdateInput>;
  id: Scalars['ID']['input'];
};

export type UserRelateToOneInput = {
  connect?: InputMaybe<UserWhereUniqueInput>;
  create?: InputMaybe<UserCreateInput>;
  disconnect?: InputMaybe<UserWhereUniqueInput>;
  disconnectAll?: InputMaybe<Scalars['Boolean']['input']>;
};

export enum UserTypeType {
  Guard = 'guard',
  Resident = 'resident',
  Service = 'service',
  Staff = 'staff'
}

export type UserUpdateInput = {
  condoUserId?: InputMaybe<Scalars['ID']['input']>;
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdBy?: InputMaybe<UserRelateToOneInput>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  email?: InputMaybe<Scalars['String']['input']>;
  isAdmin?: InputMaybe<Scalars['Boolean']['input']>;
  isSupport?: InputMaybe<Scalars['Boolean']['input']>;
  lastSignInAt?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  newId?: InputMaybe<Scalars['String']['input']>;
  password?: InputMaybe<Scalars['String']['input']>;
  phone?: InputMaybe<Scalars['String']['input']>;
  sender?: InputMaybe<SenderFieldInput>;
  type?: InputMaybe<UserTypeType>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<UserRelateToOneInput>;
  v?: InputMaybe<Scalars['Int']['input']>;
};

export type UserWhereInput = {
  AND?: InputMaybe<Array<InputMaybe<UserWhereInput>>>;
  OR?: InputMaybe<Array<InputMaybe<UserWhereInput>>>;
  condoUserId?: InputMaybe<Scalars['ID']['input']>;
  condoUserId_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  condoUserId_not?: InputMaybe<Scalars['ID']['input']>;
  condoUserId_not_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdAt_gt?: InputMaybe<Scalars['String']['input']>;
  createdAt_gte?: InputMaybe<Scalars['String']['input']>;
  createdAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdAt_lt?: InputMaybe<Scalars['String']['input']>;
  createdAt_lte?: InputMaybe<Scalars['String']['input']>;
  createdAt_not?: InputMaybe<Scalars['String']['input']>;
  createdAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdBy?: InputMaybe<UserWhereInput>;
  createdBy_is_null?: InputMaybe<Scalars['Boolean']['input']>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_gt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_gte?: InputMaybe<Scalars['String']['input']>;
  deletedAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  deletedAt_lt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_lte?: InputMaybe<Scalars['String']['input']>;
  deletedAt_not?: InputMaybe<Scalars['String']['input']>;
  deletedAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  dv_gt?: InputMaybe<Scalars['Int']['input']>;
  dv_gte?: InputMaybe<Scalars['Int']['input']>;
  dv_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  dv_lt?: InputMaybe<Scalars['Int']['input']>;
  dv_lte?: InputMaybe<Scalars['Int']['input']>;
  dv_not?: InputMaybe<Scalars['Int']['input']>;
  dv_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  email?: InputMaybe<Scalars['String']['input']>;
  email_contains?: InputMaybe<Scalars['String']['input']>;
  email_contains_i?: InputMaybe<Scalars['String']['input']>;
  email_ends_with?: InputMaybe<Scalars['String']['input']>;
  email_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  email_i?: InputMaybe<Scalars['String']['input']>;
  email_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  email_not?: InputMaybe<Scalars['String']['input']>;
  email_not_contains?: InputMaybe<Scalars['String']['input']>;
  email_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  email_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  email_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  email_not_i?: InputMaybe<Scalars['String']['input']>;
  email_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  email_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  email_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  email_starts_with?: InputMaybe<Scalars['String']['input']>;
  email_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  id?: InputMaybe<Scalars['ID']['input']>;
  id_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  id_not?: InputMaybe<Scalars['ID']['input']>;
  id_not_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  isAdmin?: InputMaybe<Scalars['Boolean']['input']>;
  isAdmin_not?: InputMaybe<Scalars['Boolean']['input']>;
  isSupport?: InputMaybe<Scalars['Boolean']['input']>;
  isSupport_not?: InputMaybe<Scalars['Boolean']['input']>;
  lastSignInAt?: InputMaybe<Scalars['String']['input']>;
  lastSignInAt_gt?: InputMaybe<Scalars['String']['input']>;
  lastSignInAt_gte?: InputMaybe<Scalars['String']['input']>;
  lastSignInAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  lastSignInAt_lt?: InputMaybe<Scalars['String']['input']>;
  lastSignInAt_lte?: InputMaybe<Scalars['String']['input']>;
  lastSignInAt_not?: InputMaybe<Scalars['String']['input']>;
  lastSignInAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  name?: InputMaybe<Scalars['String']['input']>;
  name_contains?: InputMaybe<Scalars['String']['input']>;
  name_contains_i?: InputMaybe<Scalars['String']['input']>;
  name_ends_with?: InputMaybe<Scalars['String']['input']>;
  name_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  name_i?: InputMaybe<Scalars['String']['input']>;
  name_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  name_not?: InputMaybe<Scalars['String']['input']>;
  name_not_contains?: InputMaybe<Scalars['String']['input']>;
  name_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  name_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  name_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  name_not_i?: InputMaybe<Scalars['String']['input']>;
  name_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  name_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  name_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  name_starts_with?: InputMaybe<Scalars['String']['input']>;
  name_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  newId?: InputMaybe<Scalars['String']['input']>;
  newId_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  newId_not?: InputMaybe<Scalars['String']['input']>;
  newId_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  password_is_set?: InputMaybe<Scalars['Boolean']['input']>;
  phone?: InputMaybe<Scalars['String']['input']>;
  phone_contains?: InputMaybe<Scalars['String']['input']>;
  phone_contains_i?: InputMaybe<Scalars['String']['input']>;
  phone_ends_with?: InputMaybe<Scalars['String']['input']>;
  phone_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  phone_i?: InputMaybe<Scalars['String']['input']>;
  phone_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  phone_not?: InputMaybe<Scalars['String']['input']>;
  phone_not_contains?: InputMaybe<Scalars['String']['input']>;
  phone_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  phone_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  phone_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  phone_not_i?: InputMaybe<Scalars['String']['input']>;
  phone_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  phone_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  phone_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  phone_starts_with?: InputMaybe<Scalars['String']['input']>;
  phone_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  sender?: InputMaybe<SenderFieldInput>;
  sender_in?: InputMaybe<Array<InputMaybe<SenderFieldInput>>>;
  sender_not?: InputMaybe<SenderFieldInput>;
  sender_not_in?: InputMaybe<Array<InputMaybe<SenderFieldInput>>>;
  type?: InputMaybe<UserTypeType>;
  type_in?: InputMaybe<Array<InputMaybe<UserTypeType>>>;
  type_not?: InputMaybe<UserTypeType>;
  type_not_in?: InputMaybe<Array<InputMaybe<UserTypeType>>>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_gt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_gte?: InputMaybe<Scalars['String']['input']>;
  updatedAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedAt_lt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_lte?: InputMaybe<Scalars['String']['input']>;
  updatedAt_not?: InputMaybe<Scalars['String']['input']>;
  updatedAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedBy?: InputMaybe<UserWhereInput>;
  updatedBy_is_null?: InputMaybe<Scalars['Boolean']['input']>;
  v?: InputMaybe<Scalars['Int']['input']>;
  v_gt?: InputMaybe<Scalars['Int']['input']>;
  v_gte?: InputMaybe<Scalars['Int']['input']>;
  v_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  v_lt?: InputMaybe<Scalars['Int']['input']>;
  v_lte?: InputMaybe<Scalars['Int']['input']>;
  v_not?: InputMaybe<Scalars['Int']['input']>;
  v_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
};

export type UserWhereUniqueInput = {
  id: Scalars['ID']['input'];
};

export type UsersCreateInput = {
  data?: InputMaybe<UserCreateInput>;
};

export type UsersUpdateInput = {
  data?: InputMaybe<UserUpdateInput>;
  id: Scalars['ID']['input'];
};

export type VerifyPassInput = {
  clientRequestId?: InputMaybe<Scalars['String']['input']>;
  code?: InputMaybe<Scalars['String']['input']>;
  gateId: Scalars['ID']['input'];
  qrToken?: InputMaybe<Scalars['String']['input']>;
};

export type VerifyPassResult = {
  __typename?: 'VerifyPassResult';
  entryLog?: Maybe<EntryLog>;
  ok: Scalars['Boolean']['output'];
  pass?: Maybe<Pass>;
  reason?: Maybe<PassRejectReason>;
};

/**  A visitor at the gate waiting for (or past) a host decision. Status runs pending -> approved | denied | leave_at_gate | no_response | cancelled. Changed only through createVisitRequest, decideVisitRequest, cancelVisitRequest and escalation  */
export type Visit = {
  __typename?: 'Visit';
  /**
   * This virtual field will be resolved in one of the following ways (in this order):
   *  1. Execution of 'labelResolver' set on the Visit List config, or
   *  2. As an alias to the field set on 'labelField' in the Visit List config, or
   *  3. As an alias to a 'name' field on the Visit List (if one exists), or
   *  4. As an alias to the 'id' field on the Visit List.
   */
  _label_?: Maybe<Scalars['String']['output']>;
  /**  Idempotency key from the guard app offline queue  */
  clientRequestId?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  /**  Identifies a user, which has created this record. It is a technical connection, that can represent real users, as well as automated systems (bots, scripts). This field should not participate in business logic.  */
  createdBy?: Maybe<User>;
  /**  Guard device that registered the visitor  */
  createdByDevice?: Maybe<GuardDevice>;
  /**  When the decision was made  */
  decidedAt?: Maybe<Scalars['String']['output']>;
  /**  Host who decided  */
  decidedBy?: Maybe<Host>;
  deletedAt?: Maybe<Scalars['String']['output']>;
  /**  Data structure Version  */
  dv?: Maybe<Scalars['Int']['output']>;
  /**  Current escalation level, starting at 1  */
  escalationLevel?: Maybe<Scalars['Int']['output']>;
  /**  Gate the visitor is at  */
  gate?: Maybe<Gate>;
  /**  Flat or department being visited  */
  hostLocation?: Maybe<HostLocation>;
  id: Scalars['ID']['output'];
  newId?: Maybe<Scalars['String']['output']>;
  /**  When the current level times out  */
  nextEscalationAt?: Maybe<Scalars['String']['output']>;
  /**  Free text: cab company, courier name, other purpose  */
  note?: Maybe<Scalars['String']['output']>;
  /**  Pass the visitor showed, when the visit came from verifyPass  */
  pass?: Maybe<Pass>;
  /**  Visitor photo taken by the guard  */
  photo?: Maybe<File>;
  /**  Why the visitor came  */
  purpose?: Maybe<VisitPurposeType>;
  /**  Client-side device identification used for the anti-fraud detection. Example `{ "dv":1, "fingerprint":"VaxSw2aXZa"}`. Where the `fingerprint` should be the same for the same devices and it's not linked to the user ID. It's the device ID like browser / mobile application / remote system  */
  sender?: Maybe<SenderField>;
  /**  Decision state  */
  status?: Maybe<VisitStatusType>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  /**  Identifies a user, which has updated this record. It is a technical connection, that can represent real users, as well as automated systems (bots, scripts). This field should not participate in business logic.  */
  updatedBy?: Maybe<User>;
  v?: Maybe<Scalars['Int']['output']>;
  /**  Visitor name as told to the guard  */
  visitorName?: Maybe<Scalars['String']['output']>;
  /**  Visitor phone  */
  visitorPhone?: Maybe<Scalars['String']['output']>;
};

export type VisitCreateInput = {
  clientRequestId?: InputMaybe<Scalars['String']['input']>;
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdBy?: InputMaybe<UserRelateToOneInput>;
  createdByDevice?: InputMaybe<GuardDeviceRelateToOneInput>;
  decidedAt?: InputMaybe<Scalars['String']['input']>;
  decidedBy?: InputMaybe<HostRelateToOneInput>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  escalationLevel?: InputMaybe<Scalars['Int']['input']>;
  gate?: InputMaybe<GateRelateToOneInput>;
  hostLocation?: InputMaybe<HostLocationRelateToOneInput>;
  newId?: InputMaybe<Scalars['String']['input']>;
  nextEscalationAt?: InputMaybe<Scalars['String']['input']>;
  note?: InputMaybe<Scalars['String']['input']>;
  pass?: InputMaybe<PassRelateToOneInput>;
  photo?: InputMaybe<Scalars['FileMeta']['input']>;
  purpose?: InputMaybe<VisitPurposeType>;
  sender?: InputMaybe<SenderFieldInput>;
  status?: InputMaybe<VisitStatusType>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<UserRelateToOneInput>;
  v?: InputMaybe<Scalars['Int']['input']>;
  visitorName?: InputMaybe<Scalars['String']['input']>;
  visitorPhone?: InputMaybe<Scalars['String']['input']>;
};

export enum VisitDecision {
  Approve = 'approve',
  Deny = 'deny',
  LeaveAtGate = 'leave_at_gate'
}

/**  A keystone list  */
export type VisitHistoryRecord = {
  __typename?: 'VisitHistoryRecord';
  /**
   * This virtual field will be resolved in one of the following ways (in this order):
   *  1. Execution of 'labelResolver' set on the VisitHistoryRecord List config, or
   *  2. As an alias to the field set on 'labelField' in the VisitHistoryRecord List config, or
   *  3. As an alias to a 'name' field on the VisitHistoryRecord List (if one exists), or
   *  4. As an alias to the 'id' field on the VisitHistoryRecord List.
   */
  _label_?: Maybe<Scalars['String']['output']>;
  clientRequestId?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['String']['output']>;
  createdBy?: Maybe<Scalars['String']['output']>;
  createdByDevice?: Maybe<Scalars['String']['output']>;
  decidedAt?: Maybe<Scalars['String']['output']>;
  decidedBy?: Maybe<Scalars['String']['output']>;
  deletedAt?: Maybe<Scalars['String']['output']>;
  dv?: Maybe<Scalars['Int']['output']>;
  escalationLevel?: Maybe<Scalars['Int']['output']>;
  gate?: Maybe<Scalars['String']['output']>;
  history_action?: Maybe<VisitHistoryRecordHistoryActionType>;
  history_date?: Maybe<Scalars['String']['output']>;
  history_id?: Maybe<Scalars['String']['output']>;
  hostLocation?: Maybe<Scalars['String']['output']>;
  id: Scalars['ID']['output'];
  newId?: Maybe<Scalars['JSON']['output']>;
  nextEscalationAt?: Maybe<Scalars['String']['output']>;
  note?: Maybe<Scalars['String']['output']>;
  pass?: Maybe<Scalars['String']['output']>;
  photo?: Maybe<Scalars['JSON']['output']>;
  purpose?: Maybe<Scalars['String']['output']>;
  sender?: Maybe<Scalars['JSON']['output']>;
  status?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  updatedBy?: Maybe<Scalars['String']['output']>;
  v?: Maybe<Scalars['Int']['output']>;
  visitorName?: Maybe<Scalars['String']['output']>;
  visitorPhone?: Maybe<Scalars['String']['output']>;
};

export type VisitHistoryRecordCreateInput = {
  clientRequestId?: InputMaybe<Scalars['String']['input']>;
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdBy?: InputMaybe<Scalars['String']['input']>;
  createdByDevice?: InputMaybe<Scalars['String']['input']>;
  decidedAt?: InputMaybe<Scalars['String']['input']>;
  decidedBy?: InputMaybe<Scalars['String']['input']>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  escalationLevel?: InputMaybe<Scalars['Int']['input']>;
  gate?: InputMaybe<Scalars['String']['input']>;
  history_action?: InputMaybe<VisitHistoryRecordHistoryActionType>;
  history_date?: InputMaybe<Scalars['String']['input']>;
  history_id?: InputMaybe<Scalars['String']['input']>;
  hostLocation?: InputMaybe<Scalars['String']['input']>;
  newId?: InputMaybe<Scalars['JSON']['input']>;
  nextEscalationAt?: InputMaybe<Scalars['String']['input']>;
  note?: InputMaybe<Scalars['String']['input']>;
  pass?: InputMaybe<Scalars['String']['input']>;
  photo?: InputMaybe<Scalars['JSON']['input']>;
  purpose?: InputMaybe<Scalars['String']['input']>;
  sender?: InputMaybe<Scalars['JSON']['input']>;
  status?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<Scalars['String']['input']>;
  v?: InputMaybe<Scalars['Int']['input']>;
  visitorName?: InputMaybe<Scalars['String']['input']>;
  visitorPhone?: InputMaybe<Scalars['String']['input']>;
};

export enum VisitHistoryRecordHistoryActionType {
  C = 'c',
  D = 'd',
  U = 'u'
}

export type VisitHistoryRecordUpdateInput = {
  clientRequestId?: InputMaybe<Scalars['String']['input']>;
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdBy?: InputMaybe<Scalars['String']['input']>;
  createdByDevice?: InputMaybe<Scalars['String']['input']>;
  decidedAt?: InputMaybe<Scalars['String']['input']>;
  decidedBy?: InputMaybe<Scalars['String']['input']>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  escalationLevel?: InputMaybe<Scalars['Int']['input']>;
  gate?: InputMaybe<Scalars['String']['input']>;
  history_action?: InputMaybe<VisitHistoryRecordHistoryActionType>;
  history_date?: InputMaybe<Scalars['String']['input']>;
  history_id?: InputMaybe<Scalars['String']['input']>;
  hostLocation?: InputMaybe<Scalars['String']['input']>;
  newId?: InputMaybe<Scalars['JSON']['input']>;
  nextEscalationAt?: InputMaybe<Scalars['String']['input']>;
  note?: InputMaybe<Scalars['String']['input']>;
  pass?: InputMaybe<Scalars['String']['input']>;
  photo?: InputMaybe<Scalars['JSON']['input']>;
  purpose?: InputMaybe<Scalars['String']['input']>;
  sender?: InputMaybe<Scalars['JSON']['input']>;
  status?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<Scalars['String']['input']>;
  v?: InputMaybe<Scalars['Int']['input']>;
  visitorName?: InputMaybe<Scalars['String']['input']>;
  visitorPhone?: InputMaybe<Scalars['String']['input']>;
};

export type VisitHistoryRecordWhereInput = {
  AND?: InputMaybe<Array<InputMaybe<VisitHistoryRecordWhereInput>>>;
  OR?: InputMaybe<Array<InputMaybe<VisitHistoryRecordWhereInput>>>;
  clientRequestId?: InputMaybe<Scalars['String']['input']>;
  clientRequestId_contains?: InputMaybe<Scalars['String']['input']>;
  clientRequestId_contains_i?: InputMaybe<Scalars['String']['input']>;
  clientRequestId_ends_with?: InputMaybe<Scalars['String']['input']>;
  clientRequestId_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  clientRequestId_i?: InputMaybe<Scalars['String']['input']>;
  clientRequestId_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  clientRequestId_not?: InputMaybe<Scalars['String']['input']>;
  clientRequestId_not_contains?: InputMaybe<Scalars['String']['input']>;
  clientRequestId_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  clientRequestId_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  clientRequestId_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  clientRequestId_not_i?: InputMaybe<Scalars['String']['input']>;
  clientRequestId_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  clientRequestId_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  clientRequestId_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  clientRequestId_starts_with?: InputMaybe<Scalars['String']['input']>;
  clientRequestId_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdAt_gt?: InputMaybe<Scalars['String']['input']>;
  createdAt_gte?: InputMaybe<Scalars['String']['input']>;
  createdAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdAt_lt?: InputMaybe<Scalars['String']['input']>;
  createdAt_lte?: InputMaybe<Scalars['String']['input']>;
  createdAt_not?: InputMaybe<Scalars['String']['input']>;
  createdAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdBy?: InputMaybe<Scalars['String']['input']>;
  createdByDevice?: InputMaybe<Scalars['String']['input']>;
  createdByDevice_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdByDevice_not?: InputMaybe<Scalars['String']['input']>;
  createdByDevice_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdBy_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdBy_not?: InputMaybe<Scalars['String']['input']>;
  createdBy_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  decidedAt?: InputMaybe<Scalars['String']['input']>;
  decidedAt_gt?: InputMaybe<Scalars['String']['input']>;
  decidedAt_gte?: InputMaybe<Scalars['String']['input']>;
  decidedAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  decidedAt_lt?: InputMaybe<Scalars['String']['input']>;
  decidedAt_lte?: InputMaybe<Scalars['String']['input']>;
  decidedAt_not?: InputMaybe<Scalars['String']['input']>;
  decidedAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  decidedBy?: InputMaybe<Scalars['String']['input']>;
  decidedBy_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  decidedBy_not?: InputMaybe<Scalars['String']['input']>;
  decidedBy_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_gt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_gte?: InputMaybe<Scalars['String']['input']>;
  deletedAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  deletedAt_lt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_lte?: InputMaybe<Scalars['String']['input']>;
  deletedAt_not?: InputMaybe<Scalars['String']['input']>;
  deletedAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  dv_gt?: InputMaybe<Scalars['Int']['input']>;
  dv_gte?: InputMaybe<Scalars['Int']['input']>;
  dv_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  dv_lt?: InputMaybe<Scalars['Int']['input']>;
  dv_lte?: InputMaybe<Scalars['Int']['input']>;
  dv_not?: InputMaybe<Scalars['Int']['input']>;
  dv_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  escalationLevel?: InputMaybe<Scalars['Int']['input']>;
  escalationLevel_gt?: InputMaybe<Scalars['Int']['input']>;
  escalationLevel_gte?: InputMaybe<Scalars['Int']['input']>;
  escalationLevel_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  escalationLevel_lt?: InputMaybe<Scalars['Int']['input']>;
  escalationLevel_lte?: InputMaybe<Scalars['Int']['input']>;
  escalationLevel_not?: InputMaybe<Scalars['Int']['input']>;
  escalationLevel_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  gate?: InputMaybe<Scalars['String']['input']>;
  gate_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  gate_not?: InputMaybe<Scalars['String']['input']>;
  gate_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  history_action?: InputMaybe<VisitHistoryRecordHistoryActionType>;
  history_action_in?: InputMaybe<Array<InputMaybe<VisitHistoryRecordHistoryActionType>>>;
  history_action_not?: InputMaybe<VisitHistoryRecordHistoryActionType>;
  history_action_not_in?: InputMaybe<Array<InputMaybe<VisitHistoryRecordHistoryActionType>>>;
  history_date?: InputMaybe<Scalars['String']['input']>;
  history_date_gt?: InputMaybe<Scalars['String']['input']>;
  history_date_gte?: InputMaybe<Scalars['String']['input']>;
  history_date_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  history_date_lt?: InputMaybe<Scalars['String']['input']>;
  history_date_lte?: InputMaybe<Scalars['String']['input']>;
  history_date_not?: InputMaybe<Scalars['String']['input']>;
  history_date_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  history_id?: InputMaybe<Scalars['String']['input']>;
  history_id_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  history_id_not?: InputMaybe<Scalars['String']['input']>;
  history_id_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  hostLocation?: InputMaybe<Scalars['String']['input']>;
  hostLocation_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  hostLocation_not?: InputMaybe<Scalars['String']['input']>;
  hostLocation_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  id?: InputMaybe<Scalars['ID']['input']>;
  id_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  id_not?: InputMaybe<Scalars['ID']['input']>;
  id_not_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  newId?: InputMaybe<Scalars['JSON']['input']>;
  newId_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  newId_not?: InputMaybe<Scalars['JSON']['input']>;
  newId_not_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  nextEscalationAt?: InputMaybe<Scalars['String']['input']>;
  nextEscalationAt_gt?: InputMaybe<Scalars['String']['input']>;
  nextEscalationAt_gte?: InputMaybe<Scalars['String']['input']>;
  nextEscalationAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  nextEscalationAt_lt?: InputMaybe<Scalars['String']['input']>;
  nextEscalationAt_lte?: InputMaybe<Scalars['String']['input']>;
  nextEscalationAt_not?: InputMaybe<Scalars['String']['input']>;
  nextEscalationAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  note?: InputMaybe<Scalars['String']['input']>;
  note_contains?: InputMaybe<Scalars['String']['input']>;
  note_contains_i?: InputMaybe<Scalars['String']['input']>;
  note_ends_with?: InputMaybe<Scalars['String']['input']>;
  note_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  note_i?: InputMaybe<Scalars['String']['input']>;
  note_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  note_not?: InputMaybe<Scalars['String']['input']>;
  note_not_contains?: InputMaybe<Scalars['String']['input']>;
  note_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  note_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  note_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  note_not_i?: InputMaybe<Scalars['String']['input']>;
  note_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  note_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  note_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  note_starts_with?: InputMaybe<Scalars['String']['input']>;
  note_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  pass?: InputMaybe<Scalars['String']['input']>;
  pass_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  pass_not?: InputMaybe<Scalars['String']['input']>;
  pass_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  photo?: InputMaybe<Scalars['JSON']['input']>;
  photo_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  photo_not?: InputMaybe<Scalars['JSON']['input']>;
  photo_not_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  purpose?: InputMaybe<Scalars['String']['input']>;
  purpose_contains?: InputMaybe<Scalars['String']['input']>;
  purpose_contains_i?: InputMaybe<Scalars['String']['input']>;
  purpose_ends_with?: InputMaybe<Scalars['String']['input']>;
  purpose_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  purpose_i?: InputMaybe<Scalars['String']['input']>;
  purpose_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  purpose_not?: InputMaybe<Scalars['String']['input']>;
  purpose_not_contains?: InputMaybe<Scalars['String']['input']>;
  purpose_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  purpose_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  purpose_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  purpose_not_i?: InputMaybe<Scalars['String']['input']>;
  purpose_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  purpose_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  purpose_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  purpose_starts_with?: InputMaybe<Scalars['String']['input']>;
  purpose_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  sender?: InputMaybe<Scalars['JSON']['input']>;
  sender_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  sender_not?: InputMaybe<Scalars['JSON']['input']>;
  sender_not_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  status?: InputMaybe<Scalars['String']['input']>;
  status_contains?: InputMaybe<Scalars['String']['input']>;
  status_contains_i?: InputMaybe<Scalars['String']['input']>;
  status_ends_with?: InputMaybe<Scalars['String']['input']>;
  status_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  status_i?: InputMaybe<Scalars['String']['input']>;
  status_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  status_not?: InputMaybe<Scalars['String']['input']>;
  status_not_contains?: InputMaybe<Scalars['String']['input']>;
  status_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  status_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  status_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  status_not_i?: InputMaybe<Scalars['String']['input']>;
  status_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  status_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  status_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  status_starts_with?: InputMaybe<Scalars['String']['input']>;
  status_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_gt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_gte?: InputMaybe<Scalars['String']['input']>;
  updatedAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedAt_lt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_lte?: InputMaybe<Scalars['String']['input']>;
  updatedAt_not?: InputMaybe<Scalars['String']['input']>;
  updatedAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedBy?: InputMaybe<Scalars['String']['input']>;
  updatedBy_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedBy_not?: InputMaybe<Scalars['String']['input']>;
  updatedBy_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  v?: InputMaybe<Scalars['Int']['input']>;
  v_gt?: InputMaybe<Scalars['Int']['input']>;
  v_gte?: InputMaybe<Scalars['Int']['input']>;
  v_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  v_lt?: InputMaybe<Scalars['Int']['input']>;
  v_lte?: InputMaybe<Scalars['Int']['input']>;
  v_not?: InputMaybe<Scalars['Int']['input']>;
  v_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  visitorName?: InputMaybe<Scalars['String']['input']>;
  visitorName_contains?: InputMaybe<Scalars['String']['input']>;
  visitorName_contains_i?: InputMaybe<Scalars['String']['input']>;
  visitorName_ends_with?: InputMaybe<Scalars['String']['input']>;
  visitorName_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  visitorName_i?: InputMaybe<Scalars['String']['input']>;
  visitorName_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  visitorName_not?: InputMaybe<Scalars['String']['input']>;
  visitorName_not_contains?: InputMaybe<Scalars['String']['input']>;
  visitorName_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  visitorName_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  visitorName_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  visitorName_not_i?: InputMaybe<Scalars['String']['input']>;
  visitorName_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  visitorName_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  visitorName_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  visitorName_starts_with?: InputMaybe<Scalars['String']['input']>;
  visitorName_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  visitorPhone?: InputMaybe<Scalars['String']['input']>;
  visitorPhone_contains?: InputMaybe<Scalars['String']['input']>;
  visitorPhone_contains_i?: InputMaybe<Scalars['String']['input']>;
  visitorPhone_ends_with?: InputMaybe<Scalars['String']['input']>;
  visitorPhone_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  visitorPhone_i?: InputMaybe<Scalars['String']['input']>;
  visitorPhone_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  visitorPhone_not?: InputMaybe<Scalars['String']['input']>;
  visitorPhone_not_contains?: InputMaybe<Scalars['String']['input']>;
  visitorPhone_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  visitorPhone_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  visitorPhone_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  visitorPhone_not_i?: InputMaybe<Scalars['String']['input']>;
  visitorPhone_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  visitorPhone_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  visitorPhone_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  visitorPhone_starts_with?: InputMaybe<Scalars['String']['input']>;
  visitorPhone_starts_with_i?: InputMaybe<Scalars['String']['input']>;
};

export type VisitHistoryRecordWhereUniqueInput = {
  id: Scalars['ID']['input'];
};

export type VisitHistoryRecordsCreateInput = {
  data?: InputMaybe<VisitHistoryRecordCreateInput>;
};

export type VisitHistoryRecordsUpdateInput = {
  data?: InputMaybe<VisitHistoryRecordUpdateInput>;
  id: Scalars['ID']['input'];
};

export enum VisitPurposeType {
  Cab = 'cab',
  Delivery = 'delivery',
  Guest = 'guest',
  Meeting = 'meeting',
  Other = 'other',
  Service = 'service'
}

export type VisitRelateToOneInput = {
  connect?: InputMaybe<VisitWhereUniqueInput>;
  create?: InputMaybe<VisitCreateInput>;
  disconnect?: InputMaybe<VisitWhereUniqueInput>;
  disconnectAll?: InputMaybe<Scalars['Boolean']['input']>;
};

export enum VisitStatusType {
  Approved = 'approved',
  Cancelled = 'cancelled',
  Denied = 'denied',
  LeaveAtGate = 'leave_at_gate',
  NoResponse = 'no_response',
  Pending = 'pending'
}

export type VisitUpdateInput = {
  clientRequestId?: InputMaybe<Scalars['String']['input']>;
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdBy?: InputMaybe<UserRelateToOneInput>;
  createdByDevice?: InputMaybe<GuardDeviceRelateToOneInput>;
  decidedAt?: InputMaybe<Scalars['String']['input']>;
  decidedBy?: InputMaybe<HostRelateToOneInput>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  escalationLevel?: InputMaybe<Scalars['Int']['input']>;
  gate?: InputMaybe<GateRelateToOneInput>;
  hostLocation?: InputMaybe<HostLocationRelateToOneInput>;
  newId?: InputMaybe<Scalars['String']['input']>;
  nextEscalationAt?: InputMaybe<Scalars['String']['input']>;
  note?: InputMaybe<Scalars['String']['input']>;
  pass?: InputMaybe<PassRelateToOneInput>;
  photo?: InputMaybe<Scalars['FileMeta']['input']>;
  purpose?: InputMaybe<VisitPurposeType>;
  sender?: InputMaybe<SenderFieldInput>;
  status?: InputMaybe<VisitStatusType>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<UserRelateToOneInput>;
  v?: InputMaybe<Scalars['Int']['input']>;
  visitorName?: InputMaybe<Scalars['String']['input']>;
  visitorPhone?: InputMaybe<Scalars['String']['input']>;
};

export type VisitWhereInput = {
  AND?: InputMaybe<Array<InputMaybe<VisitWhereInput>>>;
  OR?: InputMaybe<Array<InputMaybe<VisitWhereInput>>>;
  clientRequestId?: InputMaybe<Scalars['String']['input']>;
  clientRequestId_contains?: InputMaybe<Scalars['String']['input']>;
  clientRequestId_contains_i?: InputMaybe<Scalars['String']['input']>;
  clientRequestId_ends_with?: InputMaybe<Scalars['String']['input']>;
  clientRequestId_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  clientRequestId_i?: InputMaybe<Scalars['String']['input']>;
  clientRequestId_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  clientRequestId_not?: InputMaybe<Scalars['String']['input']>;
  clientRequestId_not_contains?: InputMaybe<Scalars['String']['input']>;
  clientRequestId_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  clientRequestId_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  clientRequestId_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  clientRequestId_not_i?: InputMaybe<Scalars['String']['input']>;
  clientRequestId_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  clientRequestId_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  clientRequestId_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  clientRequestId_starts_with?: InputMaybe<Scalars['String']['input']>;
  clientRequestId_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdAt_gt?: InputMaybe<Scalars['String']['input']>;
  createdAt_gte?: InputMaybe<Scalars['String']['input']>;
  createdAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdAt_lt?: InputMaybe<Scalars['String']['input']>;
  createdAt_lte?: InputMaybe<Scalars['String']['input']>;
  createdAt_not?: InputMaybe<Scalars['String']['input']>;
  createdAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  createdBy?: InputMaybe<UserWhereInput>;
  createdByDevice?: InputMaybe<GuardDeviceWhereInput>;
  createdByDevice_is_null?: InputMaybe<Scalars['Boolean']['input']>;
  createdBy_is_null?: InputMaybe<Scalars['Boolean']['input']>;
  decidedAt?: InputMaybe<Scalars['String']['input']>;
  decidedAt_gt?: InputMaybe<Scalars['String']['input']>;
  decidedAt_gte?: InputMaybe<Scalars['String']['input']>;
  decidedAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  decidedAt_lt?: InputMaybe<Scalars['String']['input']>;
  decidedAt_lte?: InputMaybe<Scalars['String']['input']>;
  decidedAt_not?: InputMaybe<Scalars['String']['input']>;
  decidedAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  decidedBy?: InputMaybe<HostWhereInput>;
  decidedBy_is_null?: InputMaybe<Scalars['Boolean']['input']>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_gt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_gte?: InputMaybe<Scalars['String']['input']>;
  deletedAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  deletedAt_lt?: InputMaybe<Scalars['String']['input']>;
  deletedAt_lte?: InputMaybe<Scalars['String']['input']>;
  deletedAt_not?: InputMaybe<Scalars['String']['input']>;
  deletedAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  dv_gt?: InputMaybe<Scalars['Int']['input']>;
  dv_gte?: InputMaybe<Scalars['Int']['input']>;
  dv_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  dv_lt?: InputMaybe<Scalars['Int']['input']>;
  dv_lte?: InputMaybe<Scalars['Int']['input']>;
  dv_not?: InputMaybe<Scalars['Int']['input']>;
  dv_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  escalationLevel?: InputMaybe<Scalars['Int']['input']>;
  escalationLevel_gt?: InputMaybe<Scalars['Int']['input']>;
  escalationLevel_gte?: InputMaybe<Scalars['Int']['input']>;
  escalationLevel_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  escalationLevel_lt?: InputMaybe<Scalars['Int']['input']>;
  escalationLevel_lte?: InputMaybe<Scalars['Int']['input']>;
  escalationLevel_not?: InputMaybe<Scalars['Int']['input']>;
  escalationLevel_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  gate?: InputMaybe<GateWhereInput>;
  gate_is_null?: InputMaybe<Scalars['Boolean']['input']>;
  hostLocation?: InputMaybe<HostLocationWhereInput>;
  hostLocation_is_null?: InputMaybe<Scalars['Boolean']['input']>;
  id?: InputMaybe<Scalars['ID']['input']>;
  id_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  id_not?: InputMaybe<Scalars['ID']['input']>;
  id_not_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  newId?: InputMaybe<Scalars['String']['input']>;
  newId_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  newId_not?: InputMaybe<Scalars['String']['input']>;
  newId_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  nextEscalationAt?: InputMaybe<Scalars['String']['input']>;
  nextEscalationAt_gt?: InputMaybe<Scalars['String']['input']>;
  nextEscalationAt_gte?: InputMaybe<Scalars['String']['input']>;
  nextEscalationAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  nextEscalationAt_lt?: InputMaybe<Scalars['String']['input']>;
  nextEscalationAt_lte?: InputMaybe<Scalars['String']['input']>;
  nextEscalationAt_not?: InputMaybe<Scalars['String']['input']>;
  nextEscalationAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  note?: InputMaybe<Scalars['String']['input']>;
  note_contains?: InputMaybe<Scalars['String']['input']>;
  note_contains_i?: InputMaybe<Scalars['String']['input']>;
  note_ends_with?: InputMaybe<Scalars['String']['input']>;
  note_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  note_i?: InputMaybe<Scalars['String']['input']>;
  note_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  note_not?: InputMaybe<Scalars['String']['input']>;
  note_not_contains?: InputMaybe<Scalars['String']['input']>;
  note_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  note_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  note_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  note_not_i?: InputMaybe<Scalars['String']['input']>;
  note_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  note_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  note_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  note_starts_with?: InputMaybe<Scalars['String']['input']>;
  note_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  pass?: InputMaybe<PassWhereInput>;
  pass_is_null?: InputMaybe<Scalars['Boolean']['input']>;
  photo?: InputMaybe<Scalars['String']['input']>;
  photo_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  photo_not?: InputMaybe<Scalars['String']['input']>;
  photo_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  purpose?: InputMaybe<VisitPurposeType>;
  purpose_in?: InputMaybe<Array<InputMaybe<VisitPurposeType>>>;
  purpose_not?: InputMaybe<VisitPurposeType>;
  purpose_not_in?: InputMaybe<Array<InputMaybe<VisitPurposeType>>>;
  sender?: InputMaybe<SenderFieldInput>;
  sender_in?: InputMaybe<Array<InputMaybe<SenderFieldInput>>>;
  sender_not?: InputMaybe<SenderFieldInput>;
  sender_not_in?: InputMaybe<Array<InputMaybe<SenderFieldInput>>>;
  status?: InputMaybe<VisitStatusType>;
  status_in?: InputMaybe<Array<InputMaybe<VisitStatusType>>>;
  status_not?: InputMaybe<VisitStatusType>;
  status_not_in?: InputMaybe<Array<InputMaybe<VisitStatusType>>>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_gt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_gte?: InputMaybe<Scalars['String']['input']>;
  updatedAt_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedAt_lt?: InputMaybe<Scalars['String']['input']>;
  updatedAt_lte?: InputMaybe<Scalars['String']['input']>;
  updatedAt_not?: InputMaybe<Scalars['String']['input']>;
  updatedAt_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  updatedBy?: InputMaybe<UserWhereInput>;
  updatedBy_is_null?: InputMaybe<Scalars['Boolean']['input']>;
  v?: InputMaybe<Scalars['Int']['input']>;
  v_gt?: InputMaybe<Scalars['Int']['input']>;
  v_gte?: InputMaybe<Scalars['Int']['input']>;
  v_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  v_lt?: InputMaybe<Scalars['Int']['input']>;
  v_lte?: InputMaybe<Scalars['Int']['input']>;
  v_not?: InputMaybe<Scalars['Int']['input']>;
  v_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  visitorName?: InputMaybe<Scalars['String']['input']>;
  visitorName_contains?: InputMaybe<Scalars['String']['input']>;
  visitorName_contains_i?: InputMaybe<Scalars['String']['input']>;
  visitorName_ends_with?: InputMaybe<Scalars['String']['input']>;
  visitorName_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  visitorName_i?: InputMaybe<Scalars['String']['input']>;
  visitorName_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  visitorName_not?: InputMaybe<Scalars['String']['input']>;
  visitorName_not_contains?: InputMaybe<Scalars['String']['input']>;
  visitorName_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  visitorName_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  visitorName_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  visitorName_not_i?: InputMaybe<Scalars['String']['input']>;
  visitorName_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  visitorName_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  visitorName_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  visitorName_starts_with?: InputMaybe<Scalars['String']['input']>;
  visitorName_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  visitorPhone?: InputMaybe<Scalars['String']['input']>;
  visitorPhone_contains?: InputMaybe<Scalars['String']['input']>;
  visitorPhone_contains_i?: InputMaybe<Scalars['String']['input']>;
  visitorPhone_ends_with?: InputMaybe<Scalars['String']['input']>;
  visitorPhone_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  visitorPhone_i?: InputMaybe<Scalars['String']['input']>;
  visitorPhone_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  visitorPhone_not?: InputMaybe<Scalars['String']['input']>;
  visitorPhone_not_contains?: InputMaybe<Scalars['String']['input']>;
  visitorPhone_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  visitorPhone_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  visitorPhone_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  visitorPhone_not_i?: InputMaybe<Scalars['String']['input']>;
  visitorPhone_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  visitorPhone_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  visitorPhone_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  visitorPhone_starts_with?: InputMaybe<Scalars['String']['input']>;
  visitorPhone_starts_with_i?: InputMaybe<Scalars['String']['input']>;
};

export type VisitWhereUniqueInput = {
  id: Scalars['ID']['input'];
};

export type VisitsCreateInput = {
  data?: InputMaybe<VisitCreateInput>;
};

export type VisitsUpdateInput = {
  data?: InputMaybe<VisitUpdateInput>;
  id: Scalars['ID']['input'];
};

export type _ListAccess = {
  __typename?: '_ListAccess';
  /**
   * Access Control settings for the currently logged in (or anonymous)
   * user when performing 'auth' operations.
   */
  auth?: Maybe<Scalars['JSON']['output']>;
  /**
   * Access Control settings for the currently logged in (or anonymous)
   * user when performing 'create' operations.
   * NOTE: 'create' can only return a Boolean.
   * It is not possible to specify a declarative Where clause for this
   * operation
   */
  create?: Maybe<Scalars['Boolean']['output']>;
  /**
   * Access Control settings for the currently logged in (or anonymous)
   * user when performing 'delete' operations.
   */
  delete?: Maybe<Scalars['JSON']['output']>;
  /**
   * Access Control settings for the currently logged in (or anonymous)
   * user when performing 'read' operations.
   */
  read?: Maybe<Scalars['JSON']['output']>;
  /**
   * Access Control settings for the currently logged in (or anonymous)
   * user when performing 'update' operations.
   */
  update?: Maybe<Scalars['JSON']['output']>;
};

export type _ListInputTypes = {
  __typename?: '_ListInputTypes';
  /** Create mutation input type name */
  createInput?: Maybe<Scalars['String']['output']>;
  /** Create many mutation input type name */
  createManyInput?: Maybe<Scalars['String']['output']>;
  /** Update mutation name input */
  updateInput?: Maybe<Scalars['String']['output']>;
  /** Update many mutation name input */
  updateManyInput?: Maybe<Scalars['String']['output']>;
  /** Input type for matching multiple items */
  whereInput?: Maybe<Scalars['String']['output']>;
  /** Input type for matching a unique item */
  whereUniqueInput?: Maybe<Scalars['String']['output']>;
};

export type _ListMeta = {
  __typename?: '_ListMeta';
  /** Access control configuration for the currently authenticated request */
  access?: Maybe<_ListAccess>;
  /** The list's user-facing description */
  description?: Maybe<Scalars['String']['output']>;
  /** The Keystone list key */
  key?: Maybe<Scalars['String']['output']>;
  /** The list's display name in the Admin UI */
  label?: Maybe<Scalars['String']['output']>;
  /**
   * The Keystone List name
   * @deprecated Use `key` instead
   */
  name?: Maybe<Scalars['String']['output']>;
  /** The list's data path */
  path?: Maybe<Scalars['String']['output']>;
  /** The list's plural display name */
  plural?: Maybe<Scalars['String']['output']>;
  /** Information on the generated GraphQL schema */
  schema?: Maybe<_ListSchema>;
  /** The list's singular display name */
  singular?: Maybe<Scalars['String']['output']>;
};

export type _ListMutations = {
  __typename?: '_ListMutations';
  /** Create mutation name */
  create?: Maybe<Scalars['String']['output']>;
  /** Create many mutation name */
  createMany?: Maybe<Scalars['String']['output']>;
  /** Delete mutation name */
  delete?: Maybe<Scalars['String']['output']>;
  /** Delete many mutation name */
  deleteMany?: Maybe<Scalars['String']['output']>;
  /** Update mutation name */
  update?: Maybe<Scalars['String']['output']>;
  /** Update many mutation name */
  updateMany?: Maybe<Scalars['String']['output']>;
};

export type _ListQueries = {
  __typename?: '_ListQueries';
  /** Single-item query name */
  item?: Maybe<Scalars['String']['output']>;
  /** All-items query name */
  list?: Maybe<Scalars['String']['output']>;
  /** List metadata query name */
  meta?: Maybe<Scalars['String']['output']>;
};

export type _ListSchema = {
  __typename?: '_ListSchema';
  /** Information about fields defined on this list */
  fields?: Maybe<Array<Maybe<_ListSchemaFields>>>;
  /** Top-level GraphQL input types */
  inputTypes?: Maybe<_ListInputTypes>;
  /** Top-level GraphQL mutation names */
  mutations?: Maybe<_ListMutations>;
  /**
   * Top level GraphQL query names which either return this type, or
   * provide aggregate information about this type
   */
  queries?: Maybe<_ListQueries>;
  /**
   * Information about fields on other types which return this type, or
   * provide aggregate information about this type
   */
  relatedFields?: Maybe<Array<Maybe<_ListSchemaRelatedFields>>>;
  /** The typename as used in GraphQL queries */
  type?: Maybe<Scalars['String']['output']>;
};


export type _ListSchemaFieldsArgs = {
  where?: InputMaybe<_ListSchemaFieldsInput>;
};

export type _ListSchemaFields = {
  __typename?: '_ListSchemaFields';
  /**
   * The name of the field in its list
   * @deprecated Use `path` instead
   */
  name?: Maybe<Scalars['String']['output']>;
  /** The path of the field in its list */
  path?: Maybe<Scalars['String']['output']>;
  /** The field type (ie, Checkbox, Text, etc) */
  type?: Maybe<Scalars['String']['output']>;
};

export type _ListSchemaFieldsInput = {
  type?: InputMaybe<Scalars['String']['input']>;
};

export type _ListSchemaRelatedFields = {
  __typename?: '_ListSchemaRelatedFields';
  /** A list of GraphQL field names */
  fields?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  /** The typename as used in GraphQL queries */
  type?: Maybe<Scalars['String']['output']>;
};

export type _QueryMeta = {
  __typename?: '_QueryMeta';
  count?: Maybe<Scalars['Int']['output']>;
};

export type _KsListsMetaInput = {
  /** Whether this is an auxiliary helper list */
  auxiliary?: InputMaybe<Scalars['Boolean']['input']>;
  key?: InputMaybe<Scalars['String']['input']>;
};

export type AuthenticateUserOutput = {
  __typename?: 'authenticateUserOutput';
  /**  Retrieve information on the newly authenticated User here.  */
  item?: Maybe<User>;
  /**  Used to make subsequent authenticated requests by setting this token in a header: 'Authorization: Bearer <token>'.  */
  token?: Maybe<Scalars['String']['output']>;
};

export type UnauthenticateUserOutput = {
  __typename?: 'unauthenticateUserOutput';
  /**
   * `true` when unauthentication succeeds.
   * NOTE: unauthentication always succeeds when the request has an invalid or missing authentication token.
   */
  success?: Maybe<Scalars['Boolean']['output']>;
};
