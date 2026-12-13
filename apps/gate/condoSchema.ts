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

/**  B2B app  */
export type B2BApp = {
  __typename?: 'B2BApp';
  id: Scalars['ID']['output'];
  /**  Name of B2B App  */
  name?: Maybe<Scalars['String']['output']>;
};

export enum B2BAppAccessRightSetTypeType {
  Global = 'GLOBAL',
  Scoped = 'SCOPED'
}

export type B2BAppAccessRightSetWhereInput = {
  AND?: InputMaybe<Array<InputMaybe<B2BAppAccessRightSetWhereInput>>>;
  OR?: InputMaybe<Array<InputMaybe<B2BAppAccessRightSetWhereInput>>>;
  app?: InputMaybe<B2BAppWhereInput>;
  app_is_null?: InputMaybe<Scalars['Boolean']['input']>;
  canExecuteGetNewsItemsRecipientsCounters?: InputMaybe<Scalars['Boolean']['input']>;
  canExecuteGetNewsItemsRecipientsCounters_not?: InputMaybe<Scalars['Boolean']['input']>;
  canExecuteRegisterBillingReceiptFile?: InputMaybe<Scalars['Boolean']['input']>;
  canExecuteRegisterBillingReceiptFile_not?: InputMaybe<Scalars['Boolean']['input']>;
  canExecuteRegisterBillingReceipts?: InputMaybe<Scalars['Boolean']['input']>;
  canExecuteRegisterBillingReceipts_not?: InputMaybe<Scalars['Boolean']['input']>;
  canExecuteRegisterExternalPayments?: InputMaybe<Scalars['Boolean']['input']>;
  canExecuteRegisterExternalPayments_not?: InputMaybe<Scalars['Boolean']['input']>;
  canExecuteRegisterMetersReadings?: InputMaybe<Scalars['Boolean']['input']>;
  canExecuteRegisterMetersReadings_not?: InputMaybe<Scalars['Boolean']['input']>;
  canExecuteRegisterPropertyMetersReadings?: InputMaybe<Scalars['Boolean']['input']>;
  canExecuteRegisterPropertyMetersReadings_not?: InputMaybe<Scalars['Boolean']['input']>;
  canExecuteSendB2BAppPushMessage?: InputMaybe<Scalars['Boolean']['input']>;
  canExecuteSendB2BAppPushMessage_not?: InputMaybe<Scalars['Boolean']['input']>;
  canExecuteSetPaymentPosReceiptUrl?: InputMaybe<Scalars['Boolean']['input']>;
  canExecuteSetPaymentPosReceiptUrl_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageB2BAccessTokens?: InputMaybe<Scalars['Boolean']['input']>;
  canManageB2BAccessTokens_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageBillingAccounts?: InputMaybe<Scalars['Boolean']['input']>;
  canManageBillingAccounts_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageBillingIntegrationOrganizationContexts?: InputMaybe<Scalars['Boolean']['input']>;
  canManageBillingIntegrationOrganizationContexts_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageBillingProperties?: InputMaybe<Scalars['Boolean']['input']>;
  canManageBillingProperties_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageBillingReceiptFiles?: InputMaybe<Scalars['Boolean']['input']>;
  canManageBillingReceiptFiles_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageBillingReceipts?: InputMaybe<Scalars['Boolean']['input']>;
  canManageBillingReceipts_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageBillingRecipients?: InputMaybe<Scalars['Boolean']['input']>;
  canManageBillingRecipients_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageCallRecords?: InputMaybe<Scalars['Boolean']['input']>;
  canManageCallRecords_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageContacts?: InputMaybe<Scalars['Boolean']['input']>;
  canManageContacts_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageCustomValues?: InputMaybe<Scalars['Boolean']['input']>;
  canManageCustomValues_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageInvoices?: InputMaybe<Scalars['Boolean']['input']>;
  canManageInvoices_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageMeterReadings?: InputMaybe<Scalars['Boolean']['input']>;
  canManageMeterReadings_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageMeterReportingPeriods?: InputMaybe<Scalars['Boolean']['input']>;
  canManageMeterReportingPeriods_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageMeters?: InputMaybe<Scalars['Boolean']['input']>;
  canManageMeters_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageNewsItemFiles?: InputMaybe<Scalars['Boolean']['input']>;
  canManageNewsItemFiles_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageNewsItemRecipientsExportTasks?: InputMaybe<Scalars['Boolean']['input']>;
  canManageNewsItemRecipientsExportTasks_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageNewsItemScopes?: InputMaybe<Scalars['Boolean']['input']>;
  canManageNewsItemScopes_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageNewsItems?: InputMaybe<Scalars['Boolean']['input']>;
  canManageNewsItems_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageOrganizationEmployeeRoles?: InputMaybe<Scalars['Boolean']['input']>;
  canManageOrganizationEmployeeRoles_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageOrganizationEmployees?: InputMaybe<Scalars['Boolean']['input']>;
  canManageOrganizationEmployees_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageOrganizations?: InputMaybe<Scalars['Boolean']['input']>;
  canManageOrganizations_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManagePayments?: InputMaybe<Scalars['Boolean']['input']>;
  canManagePayments_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageProperties?: InputMaybe<Scalars['Boolean']['input']>;
  canManageProperties_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManagePropertyMeterReadings?: InputMaybe<Scalars['Boolean']['input']>;
  canManagePropertyMeterReadings_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManagePropertyMeters?: InputMaybe<Scalars['Boolean']['input']>;
  canManagePropertyMeters_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageTicketCommentFiles?: InputMaybe<Scalars['Boolean']['input']>;
  canManageTicketCommentFiles_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageTicketComments?: InputMaybe<Scalars['Boolean']['input']>;
  canManageTicketComments_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageTicketFiles?: InputMaybe<Scalars['Boolean']['input']>;
  canManageTicketFiles_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageTickets?: InputMaybe<Scalars['Boolean']['input']>;
  canManageTickets_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadB2BAccessTokens?: InputMaybe<Scalars['Boolean']['input']>;
  canReadB2BAccessTokens_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadBillingAccounts?: InputMaybe<Scalars['Boolean']['input']>;
  canReadBillingAccounts_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadBillingIntegrationOrganizationContexts?: InputMaybe<Scalars['Boolean']['input']>;
  canReadBillingIntegrationOrganizationContexts_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadBillingProperties?: InputMaybe<Scalars['Boolean']['input']>;
  canReadBillingProperties_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadBillingReceiptFiles?: InputMaybe<Scalars['Boolean']['input']>;
  canReadBillingReceiptFiles_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadBillingReceipts?: InputMaybe<Scalars['Boolean']['input']>;
  canReadBillingReceipts_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadBillingRecipients?: InputMaybe<Scalars['Boolean']['input']>;
  canReadBillingRecipients_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadCallRecords?: InputMaybe<Scalars['Boolean']['input']>;
  canReadCallRecords_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadContacts?: InputMaybe<Scalars['Boolean']['input']>;
  canReadContacts_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadCustomValues?: InputMaybe<Scalars['Boolean']['input']>;
  canReadCustomValues_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadInvoices?: InputMaybe<Scalars['Boolean']['input']>;
  canReadInvoices_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadMeterReadings?: InputMaybe<Scalars['Boolean']['input']>;
  canReadMeterReadings_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadMeterReportingPeriods?: InputMaybe<Scalars['Boolean']['input']>;
  canReadMeterReportingPeriods_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadMeters?: InputMaybe<Scalars['Boolean']['input']>;
  canReadMeters_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadNewsItemFiles?: InputMaybe<Scalars['Boolean']['input']>;
  canReadNewsItemFiles_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadNewsItemRecipientsExportTasks?: InputMaybe<Scalars['Boolean']['input']>;
  canReadNewsItemRecipientsExportTasks_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadNewsItemScopes?: InputMaybe<Scalars['Boolean']['input']>;
  canReadNewsItemScopes_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadNewsItems?: InputMaybe<Scalars['Boolean']['input']>;
  canReadNewsItems_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadOrganizationEmployeeRoles?: InputMaybe<Scalars['Boolean']['input']>;
  canReadOrganizationEmployeeRoles_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadOrganizationEmployees?: InputMaybe<Scalars['Boolean']['input']>;
  canReadOrganizationEmployees_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadOrganizations?: InputMaybe<Scalars['Boolean']['input']>;
  canReadOrganizations_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadPayments?: InputMaybe<Scalars['Boolean']['input']>;
  canReadPayments_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadProperties?: InputMaybe<Scalars['Boolean']['input']>;
  canReadProperties_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadPropertyMeterReadings?: InputMaybe<Scalars['Boolean']['input']>;
  canReadPropertyMeterReadings_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadPropertyMeters?: InputMaybe<Scalars['Boolean']['input']>;
  canReadPropertyMeters_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadTicketCommentFiles?: InputMaybe<Scalars['Boolean']['input']>;
  canReadTicketCommentFiles_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadTicketComments?: InputMaybe<Scalars['Boolean']['input']>;
  canReadTicketComments_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadTicketFiles?: InputMaybe<Scalars['Boolean']['input']>;
  canReadTicketFiles_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadTickets?: InputMaybe<Scalars['Boolean']['input']>;
  canReadTickets_not?: InputMaybe<Scalars['Boolean']['input']>;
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
  importId?: InputMaybe<Scalars['String']['input']>;
  importId_contains?: InputMaybe<Scalars['String']['input']>;
  importId_contains_i?: InputMaybe<Scalars['String']['input']>;
  importId_ends_with?: InputMaybe<Scalars['String']['input']>;
  importId_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  importId_i?: InputMaybe<Scalars['String']['input']>;
  importId_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  importId_not?: InputMaybe<Scalars['String']['input']>;
  importId_not_contains?: InputMaybe<Scalars['String']['input']>;
  importId_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  importId_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  importId_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  importId_not_i?: InputMaybe<Scalars['String']['input']>;
  importId_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  importId_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  importId_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  importId_starts_with?: InputMaybe<Scalars['String']['input']>;
  importId_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem_contains?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem_contains_i?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem_ends_with?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem_i?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  importRemoteSystem_not?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem_not_contains?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem_not_i?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  importRemoteSystem_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem_starts_with?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem_starts_with_i?: InputMaybe<Scalars['String']['input']>;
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
  type?: InputMaybe<B2BAppAccessRightSetTypeType>;
  type_in?: InputMaybe<Array<InputMaybe<B2BAppAccessRightSetTypeType>>>;
  type_not?: InputMaybe<B2BAppAccessRightSetTypeType>;
  type_not_in?: InputMaybe<Array<InputMaybe<B2BAppAccessRightSetTypeType>>>;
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

export type B2BAppAccessRightWhereInput = {
  AND?: InputMaybe<Array<InputMaybe<B2BAppAccessRightWhereInput>>>;
  OR?: InputMaybe<Array<InputMaybe<B2BAppAccessRightWhereInput>>>;
  accessRightSet?: InputMaybe<B2BAppAccessRightSetWhereInput>;
  accessRightSet_is_null?: InputMaybe<Scalars['Boolean']['input']>;
  app?: InputMaybe<B2BAppWhereInput>;
  app_is_null?: InputMaybe<Scalars['Boolean']['input']>;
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
  importId?: InputMaybe<Scalars['String']['input']>;
  importId_contains?: InputMaybe<Scalars['String']['input']>;
  importId_contains_i?: InputMaybe<Scalars['String']['input']>;
  importId_ends_with?: InputMaybe<Scalars['String']['input']>;
  importId_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  importId_i?: InputMaybe<Scalars['String']['input']>;
  importId_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  importId_not?: InputMaybe<Scalars['String']['input']>;
  importId_not_contains?: InputMaybe<Scalars['String']['input']>;
  importId_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  importId_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  importId_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  importId_not_i?: InputMaybe<Scalars['String']['input']>;
  importId_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  importId_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  importId_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  importId_starts_with?: InputMaybe<Scalars['String']['input']>;
  importId_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem_contains?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem_contains_i?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem_ends_with?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem_i?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  importRemoteSystem_not?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem_not_contains?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem_not_i?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  importRemoteSystem_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem_starts_with?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  newId?: InputMaybe<Scalars['String']['input']>;
  newId_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  newId_not?: InputMaybe<Scalars['String']['input']>;
  newId_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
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

export type B2BAppBillingEmbeddingConfigWhereInput = {
  AND?: InputMaybe<Array<InputMaybe<B2BAppBillingEmbeddingConfigWhereInput>>>;
  OR?: InputMaybe<Array<InputMaybe<B2BAppBillingEmbeddingConfigWhereInput>>>;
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
  tabUrl?: InputMaybe<Scalars['String']['input']>;
  tabUrl_contains?: InputMaybe<Scalars['String']['input']>;
  tabUrl_contains_i?: InputMaybe<Scalars['String']['input']>;
  tabUrl_ends_with?: InputMaybe<Scalars['String']['input']>;
  tabUrl_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  tabUrl_i?: InputMaybe<Scalars['String']['input']>;
  tabUrl_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  tabUrl_not?: InputMaybe<Scalars['String']['input']>;
  tabUrl_not_contains?: InputMaybe<Scalars['String']['input']>;
  tabUrl_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  tabUrl_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  tabUrl_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  tabUrl_not_i?: InputMaybe<Scalars['String']['input']>;
  tabUrl_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  tabUrl_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  tabUrl_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  tabUrl_starts_with?: InputMaybe<Scalars['String']['input']>;
  tabUrl_starts_with_i?: InputMaybe<Scalars['String']['input']>;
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

export enum B2BAppCategoryType {
  BusinessDevelopment = 'BUSINESS_DEVELOPMENT',
  Dispatching = 'DISPATCHING',
  Finance = 'FINANCE',
  Gis = 'GIS',
  Other = 'OTHER',
  SmartHome = 'SMART_HOME'
}

/**  Object which connects B2B App and Organization. Used to determine if app is connected or not, and store settings / state of app for specific organization  */
export type B2BAppContext = {
  __typename?: 'B2BAppContext';
  /**  B2B App  */
  app?: Maybe<B2BApp>;
  createdAt?: Maybe<Scalars['String']['output']>;
  /**  Identifies a user, which has created this record. It is a technical connection, that can represent real users, as well as automated systems (bots, scripts). This field should not participate in business logic.  */
  createdBy?: Maybe<User>;
  deletedAt?: Maybe<Scalars['String']['output']>;
  /**  Data structure Version  */
  dv?: Maybe<Scalars['Int']['output']>;
  id: Scalars['ID']['output'];
  newId?: Maybe<Scalars['String']['output']>;
  /**  Organization  */
  organization?: Maybe<Organization>;
  /**  Client-side device identification used for the anti-fraud detection. Example `{ "dv":1, "fingerprint":"VaxSw2aXZa"}`. Where the `fingerprint` should be the same for the same devices and it's not linked to the user ID. It's the device ID like browser / mobile application / remote system  */
  sender?: Maybe<SenderField>;
  /**  Status of B2BApp connection, Can be one of the following: ["InProgress", "Error", "Finished"]. If not specified explicitly on creation, uses default value from related B2BApp model  */
  status?: Maybe<B2BAppContextStatusType>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  /**  Identifies a user, which has updated this record. It is a technical connection, that can represent real users, as well as automated systems (bots, scripts). This field should not participate in business logic.  */
  updatedBy?: Maybe<User>;
  v?: Maybe<Scalars['Int']['output']>;
};

export enum B2BAppContextDefaultStatusType {
  Error = 'Error',
  Finished = 'Finished',
  InProgress = 'InProgress'
}

export enum B2BAppContextErrorReasonType {
  NoSubscription = 'NoSubscription'
}

export enum B2BAppContextStatusType {
  Error = 'Error',
  Finished = 'Finished',
  InProgress = 'InProgress'
}

export type B2BAppContextWhereInput = {
  AND?: InputMaybe<Array<InputMaybe<B2BAppContextWhereInput>>>;
  OR?: InputMaybe<Array<InputMaybe<B2BAppContextWhereInput>>>;
  app?: InputMaybe<B2BAppWhereInput>;
  app_is_null?: InputMaybe<Scalars['Boolean']['input']>;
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
  errorReason?: InputMaybe<B2BAppContextErrorReasonType>;
  errorReason_in?: InputMaybe<Array<InputMaybe<B2BAppContextErrorReasonType>>>;
  errorReason_not?: InputMaybe<B2BAppContextErrorReasonType>;
  errorReason_not_in?: InputMaybe<Array<InputMaybe<B2BAppContextErrorReasonType>>>;
  id?: InputMaybe<Scalars['ID']['input']>;
  id_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  id_not?: InputMaybe<Scalars['ID']['input']>;
  id_not_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  meta?: InputMaybe<Scalars['JSON']['input']>;
  meta_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  meta_not?: InputMaybe<Scalars['JSON']['input']>;
  meta_not_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  newId?: InputMaybe<Scalars['String']['input']>;
  newId_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  newId_not?: InputMaybe<Scalars['String']['input']>;
  newId_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  organization?: InputMaybe<OrganizationWhereInput>;
  organization_is_null?: InputMaybe<Scalars['Boolean']['input']>;
  sender?: InputMaybe<SenderFieldInput>;
  sender_in?: InputMaybe<Array<InputMaybe<SenderFieldInput>>>;
  sender_not?: InputMaybe<SenderFieldInput>;
  sender_not_in?: InputMaybe<Array<InputMaybe<SenderFieldInput>>>;
  status?: InputMaybe<B2BAppContextStatusType>;
  status_in?: InputMaybe<Array<InputMaybe<B2BAppContextStatusType>>>;
  status_not?: InputMaybe<B2BAppContextStatusType>;
  status_not_in?: InputMaybe<Array<InputMaybe<B2BAppContextStatusType>>>;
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

export type B2BAppContextWhereUniqueInput = {
  id: Scalars['ID']['input'];
};

export enum B2BAppGlobalFeature {
  AttachCallRecordToTicket = 'AttachCallRecordToTicket',
  PropertyMapGeneration = 'PropertyMapGeneration'
}

export enum B2BAppIconType {
  AlertCircle = 'AlertCircle',
  ArrowDownUp = 'ArrowDownUp',
  ArrowLeft = 'ArrowLeft',
  ArrowRight = 'ArrowRight',
  ArrowUp = 'ArrowUp',
  BarChartHorizontal = 'BarChartHorizontal',
  BarChartVertical = 'BarChartVertical',
  Bell = 'Bell',
  Bill = 'Bill',
  Bold = 'Bold',
  Briefcase = 'Briefcase',
  Building = 'Building',
  CalendarDays = 'CalendarDays',
  Car = 'Car',
  Check = 'Check',
  CheckCircle = 'CheckCircle',
  CheckSquare = 'CheckSquare',
  ChevronDown = 'ChevronDown',
  ChevronLeft = 'ChevronLeft',
  ChevronRight = 'ChevronRight',
  ChevronUp = 'ChevronUp',
  CircleEllipsis = 'CircleEllipsis',
  Clock = 'Clock',
  Close = 'Close',
  Contacts = 'Contacts',
  Copy = 'Copy',
  CreditCard = 'CreditCard',
  DoorOpen = 'DoorOpen',
  Doors = 'Doors',
  Download = 'Download',
  Edit = 'Edit',
  Employee = 'Employee',
  ExternalLink = 'ExternalLink',
  Eye = 'Eye',
  EyeOff = 'EyeOff',
  FileCheck = 'FileCheck',
  FileDown = 'FileDown',
  FileEdit = 'FileEdit',
  FileText = 'FileText',
  FileUp = 'FileUp',
  Filter = 'Filter',
  Flat = 'Flat',
  Floor = 'Floor',
  FloorParking = 'FloorParking',
  Frown = 'Frown',
  Globe = 'Globe',
  GripHorizontal = 'GripHorizontal',
  Guide = 'Guide',
  History = 'History',
  Home = 'Home',
  House = 'House',
  Inbox = 'Inbox',
  Info = 'Info',
  Interfloor = 'Interfloor',
  Italic = 'Italic',
  Key = 'Key',
  Layers = 'Layers',
  LayoutList = 'LayoutList',
  Link = 'Link',
  List = 'List',
  Lock = 'Lock',
  LogOut = 'LogOut',
  Mail = 'Mail',
  Market = 'Market',
  Menu = 'Menu',
  Meters = 'Meters',
  Mic = 'Mic',
  MicOff = 'MicOff',
  MinusCircle = 'MinusCircle',
  Monitor = 'Monitor',
  MoreHorizontal = 'MoreHorizontal',
  MoreVertical = 'MoreVertical',
  NewAppeal = 'NewAppeal',
  Newspaper = 'Newspaper',
  NumberList = 'NumberList',
  OnOff = 'OnOff',
  Paperclip = 'Paperclip',
  Parking = 'Parking',
  Pause = 'Pause',
  PauseFilled = 'PauseFilled',
  Phone = 'Phone',
  PhoneIncoming = 'PhoneIncoming',
  PhoneOutgoing = 'PhoneOutgoing',
  PieChart = 'PieChart',
  Play = 'Play',
  PlayFilled = 'PlayFilled',
  Plus = 'Plus',
  PlusCircle = 'PlusCircle',
  Print = 'Print',
  QuestionCircle = 'QuestionCircle',
  Readings = 'Readings',
  Redo = 'Redo',
  RefreshCw = 'RefreshCw',
  RemoveFormatting = 'RemoveFormatting',
  Rocket = 'Rocket',
  Ruble = 'Ruble',
  Sber = 'Sber',
  Search = 'Search',
  Send = 'Send',
  Services = 'Services',
  Settings = 'Settings',
  Share = 'Share',
  Sheet = 'Sheet',
  ShoppingCartPlus = 'ShoppingCartPlus',
  Slash = 'Slash',
  SmartHome = 'SmartHome',
  Smartphone = 'Smartphone',
  Smile = 'Smile',
  SortAsc = 'SortAsc',
  SortDesc = 'SortDesc',
  Sparkles = 'Sparkles',
  Star = 'Star',
  StarFilled = 'StarFilled',
  Subtitles = 'Subtitles',
  Trash = 'Trash',
  Undo = 'Undo',
  Unlock = 'Unlock',
  User = 'User',
  UserSquare = 'UserSquare',
  Volume = 'Volume',
  VolumeOff = 'VolumeOff',
  Wallet = 'Wallet',
  XCircle = 'XCircle'
}

export enum B2BAppLabelType {
  Discount = 'DISCOUNT',
  Free = 'FREE',
  New = 'NEW',
  Popular = 'POPULAR'
}

export enum B2BAppMenuCategoryType {
  Billing = 'BILLING',
  Communication = 'COMMUNICATION',
  Dashboard = 'DASHBOARD',
  Employees = 'EMPLOYEES',
  Market = 'MARKET',
  Meters = 'METERS',
  Miniapps = 'MINIAPPS',
  Properties = 'PROPERTIES',
  Residents = 'RESIDENTS',
  Settings = 'SETTINGS',
  Tour = 'TOUR'
}

export type B2BAppMeterIntegrationConfigWhereInput = {
  AND?: InputMaybe<Array<InputMaybe<B2BAppMeterIntegrationConfigWhereInput>>>;
  OR?: InputMaybe<Array<InputMaybe<B2BAppMeterIntegrationConfigWhereInput>>>;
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
  validateMeterReadingUrl?: InputMaybe<Scalars['String']['input']>;
  validateMeterReadingUrl_contains?: InputMaybe<Scalars['String']['input']>;
  validateMeterReadingUrl_contains_i?: InputMaybe<Scalars['String']['input']>;
  validateMeterReadingUrl_ends_with?: InputMaybe<Scalars['String']['input']>;
  validateMeterReadingUrl_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  validateMeterReadingUrl_i?: InputMaybe<Scalars['String']['input']>;
  validateMeterReadingUrl_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  validateMeterReadingUrl_not?: InputMaybe<Scalars['String']['input']>;
  validateMeterReadingUrl_not_contains?: InputMaybe<Scalars['String']['input']>;
  validateMeterReadingUrl_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  validateMeterReadingUrl_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  validateMeterReadingUrl_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  validateMeterReadingUrl_not_i?: InputMaybe<Scalars['String']['input']>;
  validateMeterReadingUrl_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  validateMeterReadingUrl_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  validateMeterReadingUrl_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  validateMeterReadingUrl_starts_with?: InputMaybe<Scalars['String']['input']>;
  validateMeterReadingUrl_starts_with_i?: InputMaybe<Scalars['String']['input']>;
};

export enum B2BAppNewsSharingConfigPushNotificationSettingType {
  Disabled = 'DISABLED',
  Enabled = 'ENABLED',
  OnlyEmergency = 'ONLY_EMERGENCY'
}

export type B2BAppNewsSharingConfigWhereInput = {
  AND?: InputMaybe<Array<InputMaybe<B2BAppNewsSharingConfigWhereInput>>>;
  OR?: InputMaybe<Array<InputMaybe<B2BAppNewsSharingConfigWhereInput>>>;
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
  customFormUrl?: InputMaybe<Scalars['String']['input']>;
  customFormUrl_contains?: InputMaybe<Scalars['String']['input']>;
  customFormUrl_contains_i?: InputMaybe<Scalars['String']['input']>;
  customFormUrl_ends_with?: InputMaybe<Scalars['String']['input']>;
  customFormUrl_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  customFormUrl_i?: InputMaybe<Scalars['String']['input']>;
  customFormUrl_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  customFormUrl_not?: InputMaybe<Scalars['String']['input']>;
  customFormUrl_not_contains?: InputMaybe<Scalars['String']['input']>;
  customFormUrl_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  customFormUrl_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  customFormUrl_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  customFormUrl_not_i?: InputMaybe<Scalars['String']['input']>;
  customFormUrl_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  customFormUrl_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  customFormUrl_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  customFormUrl_starts_with?: InputMaybe<Scalars['String']['input']>;
  customFormUrl_starts_with_i?: InputMaybe<Scalars['String']['input']>;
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
  getRecipientsCountersUrl?: InputMaybe<Scalars['String']['input']>;
  getRecipientsCountersUrl_contains?: InputMaybe<Scalars['String']['input']>;
  getRecipientsCountersUrl_contains_i?: InputMaybe<Scalars['String']['input']>;
  getRecipientsCountersUrl_ends_with?: InputMaybe<Scalars['String']['input']>;
  getRecipientsCountersUrl_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  getRecipientsCountersUrl_i?: InputMaybe<Scalars['String']['input']>;
  getRecipientsCountersUrl_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  getRecipientsCountersUrl_not?: InputMaybe<Scalars['String']['input']>;
  getRecipientsCountersUrl_not_contains?: InputMaybe<Scalars['String']['input']>;
  getRecipientsCountersUrl_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  getRecipientsCountersUrl_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  getRecipientsCountersUrl_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  getRecipientsCountersUrl_not_i?: InputMaybe<Scalars['String']['input']>;
  getRecipientsCountersUrl_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  getRecipientsCountersUrl_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  getRecipientsCountersUrl_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  getRecipientsCountersUrl_starts_with?: InputMaybe<Scalars['String']['input']>;
  getRecipientsCountersUrl_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  getRecipientsUrl?: InputMaybe<Scalars['String']['input']>;
  getRecipientsUrl_contains?: InputMaybe<Scalars['String']['input']>;
  getRecipientsUrl_contains_i?: InputMaybe<Scalars['String']['input']>;
  getRecipientsUrl_ends_with?: InputMaybe<Scalars['String']['input']>;
  getRecipientsUrl_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  getRecipientsUrl_i?: InputMaybe<Scalars['String']['input']>;
  getRecipientsUrl_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  getRecipientsUrl_not?: InputMaybe<Scalars['String']['input']>;
  getRecipientsUrl_not_contains?: InputMaybe<Scalars['String']['input']>;
  getRecipientsUrl_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  getRecipientsUrl_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  getRecipientsUrl_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  getRecipientsUrl_not_i?: InputMaybe<Scalars['String']['input']>;
  getRecipientsUrl_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  getRecipientsUrl_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  getRecipientsUrl_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  getRecipientsUrl_starts_with?: InputMaybe<Scalars['String']['input']>;
  getRecipientsUrl_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  icon?: InputMaybe<Scalars['String']['input']>;
  icon_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  icon_not?: InputMaybe<Scalars['String']['input']>;
  icon_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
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
  previewPicture?: InputMaybe<Scalars['String']['input']>;
  previewPicture_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  previewPicture_not?: InputMaybe<Scalars['String']['input']>;
  previewPicture_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  previewUrl?: InputMaybe<Scalars['String']['input']>;
  previewUrl_contains?: InputMaybe<Scalars['String']['input']>;
  previewUrl_contains_i?: InputMaybe<Scalars['String']['input']>;
  previewUrl_ends_with?: InputMaybe<Scalars['String']['input']>;
  previewUrl_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  previewUrl_i?: InputMaybe<Scalars['String']['input']>;
  previewUrl_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  previewUrl_not?: InputMaybe<Scalars['String']['input']>;
  previewUrl_not_contains?: InputMaybe<Scalars['String']['input']>;
  previewUrl_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  previewUrl_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  previewUrl_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  previewUrl_not_i?: InputMaybe<Scalars['String']['input']>;
  previewUrl_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  previewUrl_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  previewUrl_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  previewUrl_starts_with?: InputMaybe<Scalars['String']['input']>;
  previewUrl_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  publishUrl?: InputMaybe<Scalars['String']['input']>;
  publishUrl_contains?: InputMaybe<Scalars['String']['input']>;
  publishUrl_contains_i?: InputMaybe<Scalars['String']['input']>;
  publishUrl_ends_with?: InputMaybe<Scalars['String']['input']>;
  publishUrl_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  publishUrl_i?: InputMaybe<Scalars['String']['input']>;
  publishUrl_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  publishUrl_not?: InputMaybe<Scalars['String']['input']>;
  publishUrl_not_contains?: InputMaybe<Scalars['String']['input']>;
  publishUrl_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  publishUrl_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  publishUrl_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  publishUrl_not_i?: InputMaybe<Scalars['String']['input']>;
  publishUrl_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  publishUrl_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  publishUrl_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  publishUrl_starts_with?: InputMaybe<Scalars['String']['input']>;
  publishUrl_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  pushNotificationSettings?: InputMaybe<B2BAppNewsSharingConfigPushNotificationSettingType>;
  pushNotificationSettings_in?: InputMaybe<Array<InputMaybe<B2BAppNewsSharingConfigPushNotificationSettingType>>>;
  pushNotificationSettings_not?: InputMaybe<B2BAppNewsSharingConfigPushNotificationSettingType>;
  pushNotificationSettings_not_in?: InputMaybe<Array<InputMaybe<B2BAppNewsSharingConfigPushNotificationSettingType>>>;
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

export type B2BAppPosIntegrationConfigWhereInput = {
  AND?: InputMaybe<Array<InputMaybe<B2BAppPosIntegrationConfigWhereInput>>>;
  OR?: InputMaybe<Array<InputMaybe<B2BAppPosIntegrationConfigWhereInput>>>;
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
  fetchLastPosReceiptUrl?: InputMaybe<Scalars['String']['input']>;
  fetchLastPosReceiptUrl_contains?: InputMaybe<Scalars['String']['input']>;
  fetchLastPosReceiptUrl_contains_i?: InputMaybe<Scalars['String']['input']>;
  fetchLastPosReceiptUrl_ends_with?: InputMaybe<Scalars['String']['input']>;
  fetchLastPosReceiptUrl_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  fetchLastPosReceiptUrl_i?: InputMaybe<Scalars['String']['input']>;
  fetchLastPosReceiptUrl_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  fetchLastPosReceiptUrl_not?: InputMaybe<Scalars['String']['input']>;
  fetchLastPosReceiptUrl_not_contains?: InputMaybe<Scalars['String']['input']>;
  fetchLastPosReceiptUrl_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  fetchLastPosReceiptUrl_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  fetchLastPosReceiptUrl_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  fetchLastPosReceiptUrl_not_i?: InputMaybe<Scalars['String']['input']>;
  fetchLastPosReceiptUrl_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  fetchLastPosReceiptUrl_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  fetchLastPosReceiptUrl_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  fetchLastPosReceiptUrl_starts_with?: InputMaybe<Scalars['String']['input']>;
  fetchLastPosReceiptUrl_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  id?: InputMaybe<Scalars['ID']['input']>;
  id_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  id_not?: InputMaybe<Scalars['ID']['input']>;
  id_not_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  newId?: InputMaybe<Scalars['String']['input']>;
  newId_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  newId_not?: InputMaybe<Scalars['String']['input']>;
  newId_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  paymentsAlertPageUrl?: InputMaybe<Scalars['String']['input']>;
  paymentsAlertPageUrl_contains?: InputMaybe<Scalars['String']['input']>;
  paymentsAlertPageUrl_contains_i?: InputMaybe<Scalars['String']['input']>;
  paymentsAlertPageUrl_ends_with?: InputMaybe<Scalars['String']['input']>;
  paymentsAlertPageUrl_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  paymentsAlertPageUrl_i?: InputMaybe<Scalars['String']['input']>;
  paymentsAlertPageUrl_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  paymentsAlertPageUrl_not?: InputMaybe<Scalars['String']['input']>;
  paymentsAlertPageUrl_not_contains?: InputMaybe<Scalars['String']['input']>;
  paymentsAlertPageUrl_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  paymentsAlertPageUrl_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  paymentsAlertPageUrl_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  paymentsAlertPageUrl_not_i?: InputMaybe<Scalars['String']['input']>;
  paymentsAlertPageUrl_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  paymentsAlertPageUrl_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  paymentsAlertPageUrl_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  paymentsAlertPageUrl_starts_with?: InputMaybe<Scalars['String']['input']>;
  paymentsAlertPageUrl_starts_with_i?: InputMaybe<Scalars['String']['input']>;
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

export type B2BAppRelateToOneInput = {
  connect?: InputMaybe<B2BAppWhereUniqueInput>;
  disconnect?: InputMaybe<B2BAppWhereUniqueInput>;
  disconnectAll?: InputMaybe<Scalars['Boolean']['input']>;
};

/**  This model links the role of the organization and mini-apps, allowing mini-apps to extend the main role template. Having this mapping between role A and mini-app B means that all employees in the organization with role A can access mini-app B. In addition, a mini-app may want to differentiate access within itself. To do this, it can create B2BAppPermissions via service user, the keys of which will appear as properties in the "permissions" field on all B2BAppRole associated with the mini-app.  By default, all existing and new permissions will be set to "true" for all roles in the organization that have "canManageB2BApps" checked, false for other employees. When connecting the miniapp will be automatically created B2BAppRole for all roles that have the "canManageB2BApps" checkbox. B2BAppRole can be created and updated manually by employees with the "canManageRoles" permission for other roles. When deleting B2BAppPermission, its key is also removed from the permissions field of all corresponding B2BAppRole, and when adding it - it is added to all roles, and the value is set according to the rules described above.  */
export type B2BAppRole = {
  __typename?: 'B2BAppRole';
  /**  Link to the application to which the role belongs  */
  app?: Maybe<B2BApp>;
  createdAt?: Maybe<Scalars['String']['output']>;
  /**  Identifies a user, which has created this record. It is a technical connection, that can represent real users, as well as automated systems (bots, scripts). This field should not participate in business logic.  */
  createdBy?: Maybe<User>;
  deletedAt?: Maybe<Scalars['String']['output']>;
  /**  Data structure Version  */
  dv?: Maybe<Scalars['Int']['output']>;
  id: Scalars['ID']['output'];
  newId?: Maybe<Scalars['String']['output']>;
  /**  A set of specific permissions within a mini-app for a specific role. Is a Json object where the key is the "key" field from B2BAppPermission and the value is Boolean. Example: "{"canManagePasses": true, "canReadConfig": false}"  */
  permissions?: Maybe<Scalars['JSON']['output']>;
  /**  Link to the role of the organization that B2BAppRole extends  */
  role?: Maybe<OrganizationEmployeeRole>;
  /**  Client-side device identification used for the anti-fraud detection. Example `{ "dv":1, "fingerprint":"VaxSw2aXZa"}`. Where the `fingerprint` should be the same for the same devices and it's not linked to the user ID. It's the device ID like browser / mobile application / remote system  */
  sender?: Maybe<SenderField>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  /**  Identifies a user, which has updated this record. It is a technical connection, that can represent real users, as well as automated systems (bots, scripts). This field should not participate in business logic.  */
  updatedBy?: Maybe<User>;
  v?: Maybe<Scalars['Int']['output']>;
};

export type B2BAppRoleCreateInput = {
  app?: InputMaybe<B2BAppRelateToOneInput>;
  createdAt?: InputMaybe<Scalars['String']['input']>;
  createdBy?: InputMaybe<UserRelateToOneInput>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  newId?: InputMaybe<Scalars['String']['input']>;
  permissions?: InputMaybe<Scalars['JSON']['input']>;
  role?: InputMaybe<OrganizationEmployeeRoleRelateToOneInput>;
  sender?: InputMaybe<SenderFieldInput>;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<UserRelateToOneInput>;
  v?: InputMaybe<Scalars['Int']['input']>;
};

export type B2BAppRoleWhereInput = {
  AND?: InputMaybe<Array<InputMaybe<B2BAppRoleWhereInput>>>;
  OR?: InputMaybe<Array<InputMaybe<B2BAppRoleWhereInput>>>;
  app?: InputMaybe<B2BAppWhereInput>;
  app_is_null?: InputMaybe<Scalars['Boolean']['input']>;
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
  permissions?: InputMaybe<Scalars['JSON']['input']>;
  permissions_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  permissions_not?: InputMaybe<Scalars['JSON']['input']>;
  permissions_not_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  role?: InputMaybe<OrganizationEmployeeRoleWhereInput>;
  role_is_null?: InputMaybe<Scalars['Boolean']['input']>;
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

export type B2BAppRoleWhereUniqueInput = {
  id: Scalars['ID']['input'];
};

export type B2BAppRolesCreateInput = {
  data?: InputMaybe<B2BAppRoleCreateInput>;
};

export type B2BAppWhereInput = {
  AND?: InputMaybe<Array<InputMaybe<B2BAppWhereInput>>>;
  OR?: InputMaybe<Array<InputMaybe<B2BAppWhereInput>>>;
  /**  condition must be true for all nodes  */
  accessRights_every?: InputMaybe<B2BAppAccessRightWhereInput>;
  /**  condition must be false for all nodes  */
  accessRights_none?: InputMaybe<B2BAppAccessRightWhereInput>;
  /**  condition must be true for at least 1 node  */
  accessRights_some?: InputMaybe<B2BAppAccessRightWhereInput>;
  additionalDomains?: InputMaybe<Array<Scalars['String']['input']>>;
  additionalDomains_in?: InputMaybe<Array<InputMaybe<Array<Scalars['String']['input']>>>>;
  additionalDomains_not?: InputMaybe<Array<Scalars['String']['input']>>;
  additionalDomains_not_in?: InputMaybe<Array<InputMaybe<Array<Scalars['String']['input']>>>>;
  appUrl?: InputMaybe<Scalars['String']['input']>;
  appUrl_contains?: InputMaybe<Scalars['String']['input']>;
  appUrl_contains_i?: InputMaybe<Scalars['String']['input']>;
  appUrl_ends_with?: InputMaybe<Scalars['String']['input']>;
  appUrl_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  appUrl_i?: InputMaybe<Scalars['String']['input']>;
  appUrl_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  appUrl_not?: InputMaybe<Scalars['String']['input']>;
  appUrl_not_contains?: InputMaybe<Scalars['String']['input']>;
  appUrl_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  appUrl_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  appUrl_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  appUrl_not_i?: InputMaybe<Scalars['String']['input']>;
  appUrl_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  appUrl_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  appUrl_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  appUrl_starts_with?: InputMaybe<Scalars['String']['input']>;
  appUrl_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  billingEmbeddingConfig?: InputMaybe<B2BAppBillingEmbeddingConfigWhereInput>;
  billingEmbeddingConfig_is_null?: InputMaybe<Scalars['Boolean']['input']>;
  category?: InputMaybe<B2BAppCategoryType>;
  category_in?: InputMaybe<Array<InputMaybe<B2BAppCategoryType>>>;
  category_not?: InputMaybe<B2BAppCategoryType>;
  category_not_in?: InputMaybe<Array<InputMaybe<B2BAppCategoryType>>>;
  contextDefaultStatus?: InputMaybe<B2BAppContextDefaultStatusType>;
  contextDefaultStatus_in?: InputMaybe<Array<InputMaybe<B2BAppContextDefaultStatusType>>>;
  contextDefaultStatus_not?: InputMaybe<B2BAppContextDefaultStatusType>;
  contextDefaultStatus_not_in?: InputMaybe<Array<InputMaybe<B2BAppContextDefaultStatusType>>>;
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
  detailedDescription?: InputMaybe<Scalars['String']['input']>;
  detailedDescription_contains?: InputMaybe<Scalars['String']['input']>;
  detailedDescription_contains_i?: InputMaybe<Scalars['String']['input']>;
  detailedDescription_ends_with?: InputMaybe<Scalars['String']['input']>;
  detailedDescription_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  detailedDescription_i?: InputMaybe<Scalars['String']['input']>;
  detailedDescription_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  detailedDescription_not?: InputMaybe<Scalars['String']['input']>;
  detailedDescription_not_contains?: InputMaybe<Scalars['String']['input']>;
  detailedDescription_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  detailedDescription_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  detailedDescription_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  detailedDescription_not_i?: InputMaybe<Scalars['String']['input']>;
  detailedDescription_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  detailedDescription_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  detailedDescription_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  detailedDescription_starts_with?: InputMaybe<Scalars['String']['input']>;
  detailedDescription_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  developer?: InputMaybe<Scalars['String']['input']>;
  developerUrl?: InputMaybe<Scalars['String']['input']>;
  developerUrl_contains?: InputMaybe<Scalars['String']['input']>;
  developerUrl_contains_i?: InputMaybe<Scalars['String']['input']>;
  developerUrl_ends_with?: InputMaybe<Scalars['String']['input']>;
  developerUrl_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  developerUrl_i?: InputMaybe<Scalars['String']['input']>;
  developerUrl_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  developerUrl_not?: InputMaybe<Scalars['String']['input']>;
  developerUrl_not_contains?: InputMaybe<Scalars['String']['input']>;
  developerUrl_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  developerUrl_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  developerUrl_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  developerUrl_not_i?: InputMaybe<Scalars['String']['input']>;
  developerUrl_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  developerUrl_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  developerUrl_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  developerUrl_starts_with?: InputMaybe<Scalars['String']['input']>;
  developerUrl_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  developer_contains?: InputMaybe<Scalars['String']['input']>;
  developer_contains_i?: InputMaybe<Scalars['String']['input']>;
  developer_ends_with?: InputMaybe<Scalars['String']['input']>;
  developer_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  developer_i?: InputMaybe<Scalars['String']['input']>;
  developer_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  developer_not?: InputMaybe<Scalars['String']['input']>;
  developer_not_contains?: InputMaybe<Scalars['String']['input']>;
  developer_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  developer_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  developer_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  developer_not_i?: InputMaybe<Scalars['String']['input']>;
  developer_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  developer_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  developer_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  developer_starts_with?: InputMaybe<Scalars['String']['input']>;
  developer_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  displayPriority?: InputMaybe<Scalars['Int']['input']>;
  displayPriority_gt?: InputMaybe<Scalars['Int']['input']>;
  displayPriority_gte?: InputMaybe<Scalars['Int']['input']>;
  displayPriority_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  displayPriority_lt?: InputMaybe<Scalars['Int']['input']>;
  displayPriority_lte?: InputMaybe<Scalars['Int']['input']>;
  displayPriority_not?: InputMaybe<Scalars['Int']['input']>;
  displayPriority_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  dv_gt?: InputMaybe<Scalars['Int']['input']>;
  dv_gte?: InputMaybe<Scalars['Int']['input']>;
  dv_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  dv_lt?: InputMaybe<Scalars['Int']['input']>;
  dv_lte?: InputMaybe<Scalars['Int']['input']>;
  dv_not?: InputMaybe<Scalars['Int']['input']>;
  dv_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  features?: InputMaybe<Array<B2BAppGlobalFeature>>;
  features_in?: InputMaybe<Array<InputMaybe<Array<B2BAppGlobalFeature>>>>;
  features_not?: InputMaybe<Array<B2BAppGlobalFeature>>;
  features_not_in?: InputMaybe<Array<InputMaybe<Array<B2BAppGlobalFeature>>>>;
  gallery?: InputMaybe<Array<Scalars['String']['input']>>;
  gallery_in?: InputMaybe<Array<InputMaybe<Array<Scalars['String']['input']>>>>;
  gallery_not?: InputMaybe<Array<Scalars['String']['input']>>;
  gallery_not_in?: InputMaybe<Array<InputMaybe<Array<Scalars['String']['input']>>>>;
  hasDynamicTitle?: InputMaybe<Scalars['Boolean']['input']>;
  hasDynamicTitle_not?: InputMaybe<Scalars['Boolean']['input']>;
  icon?: InputMaybe<B2BAppIconType>;
  icon_in?: InputMaybe<Array<InputMaybe<B2BAppIconType>>>;
  icon_not?: InputMaybe<B2BAppIconType>;
  icon_not_in?: InputMaybe<Array<InputMaybe<B2BAppIconType>>>;
  id?: InputMaybe<Scalars['ID']['input']>;
  id_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  id_not?: InputMaybe<Scalars['ID']['input']>;
  id_not_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  importId?: InputMaybe<Scalars['String']['input']>;
  importId_contains?: InputMaybe<Scalars['String']['input']>;
  importId_contains_i?: InputMaybe<Scalars['String']['input']>;
  importId_ends_with?: InputMaybe<Scalars['String']['input']>;
  importId_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  importId_i?: InputMaybe<Scalars['String']['input']>;
  importId_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  importId_not?: InputMaybe<Scalars['String']['input']>;
  importId_not_contains?: InputMaybe<Scalars['String']['input']>;
  importId_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  importId_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  importId_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  importId_not_i?: InputMaybe<Scalars['String']['input']>;
  importId_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  importId_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  importId_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  importId_starts_with?: InputMaybe<Scalars['String']['input']>;
  importId_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem_contains?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem_contains_i?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem_ends_with?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem_i?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  importRemoteSystem_not?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem_not_contains?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem_not_i?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  importRemoteSystem_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem_starts_with?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  isCameraAllowed?: InputMaybe<Scalars['Boolean']['input']>;
  isCameraAllowed_not?: InputMaybe<Scalars['Boolean']['input']>;
  isClipboardWriteAllowed?: InputMaybe<Scalars['Boolean']['input']>;
  isClipboardWriteAllowed_not?: InputMaybe<Scalars['Boolean']['input']>;
  isDomainsMappingEnabled?: InputMaybe<Scalars['Boolean']['input']>;
  isDomainsMappingEnabled_not?: InputMaybe<Scalars['Boolean']['input']>;
  isFullscreenAllowed?: InputMaybe<Scalars['Boolean']['input']>;
  isFullscreenAllowed_not?: InputMaybe<Scalars['Boolean']['input']>;
  isGlobal?: InputMaybe<Scalars['Boolean']['input']>;
  isGlobal_not?: InputMaybe<Scalars['Boolean']['input']>;
  isHidden?: InputMaybe<Scalars['Boolean']['input']>;
  isHidden_not?: InputMaybe<Scalars['Boolean']['input']>;
  isMicrophoneAllowed?: InputMaybe<Scalars['Boolean']['input']>;
  isMicrophoneAllowed_not?: InputMaybe<Scalars['Boolean']['input']>;
  isPublic?: InputMaybe<Scalars['Boolean']['input']>;
  isPublic_not?: InputMaybe<Scalars['Boolean']['input']>;
  isSpeakerSelectionAllowed?: InputMaybe<Scalars['Boolean']['input']>;
  isSpeakerSelectionAllowed_not?: InputMaybe<Scalars['Boolean']['input']>;
  label?: InputMaybe<B2BAppLabelType>;
  label_in?: InputMaybe<Array<InputMaybe<B2BAppLabelType>>>;
  label_not?: InputMaybe<B2BAppLabelType>;
  label_not_in?: InputMaybe<Array<InputMaybe<B2BAppLabelType>>>;
  logo?: InputMaybe<Scalars['String']['input']>;
  logo_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  logo_not?: InputMaybe<Scalars['String']['input']>;
  logo_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  menuCategory?: InputMaybe<B2BAppMenuCategoryType>;
  menuCategory_in?: InputMaybe<Array<InputMaybe<B2BAppMenuCategoryType>>>;
  menuCategory_not?: InputMaybe<B2BAppMenuCategoryType>;
  menuCategory_not_in?: InputMaybe<Array<InputMaybe<B2BAppMenuCategoryType>>>;
  meterIntegrationConfig?: InputMaybe<B2BAppMeterIntegrationConfigWhereInput>;
  meterIntegrationConfig_is_null?: InputMaybe<Scalars['Boolean']['input']>;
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
  newsSharingConfig?: InputMaybe<B2BAppNewsSharingConfigWhereInput>;
  newsSharingConfig_is_null?: InputMaybe<Scalars['Boolean']['input']>;
  oidcClient?: InputMaybe<OidcClientWhereInput>;
  oidcClient_is_null?: InputMaybe<Scalars['Boolean']['input']>;
  posIntegrationConfig?: InputMaybe<B2BAppPosIntegrationConfigWhereInput>;
  posIntegrationConfig_is_null?: InputMaybe<Scalars['Boolean']['input']>;
  price?: InputMaybe<Scalars['String']['input']>;
  price_contains?: InputMaybe<Scalars['String']['input']>;
  price_contains_i?: InputMaybe<Scalars['String']['input']>;
  price_ends_with?: InputMaybe<Scalars['String']['input']>;
  price_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  price_i?: InputMaybe<Scalars['String']['input']>;
  price_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  price_not?: InputMaybe<Scalars['String']['input']>;
  price_not_contains?: InputMaybe<Scalars['String']['input']>;
  price_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  price_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  price_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  price_not_i?: InputMaybe<Scalars['String']['input']>;
  price_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  price_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  price_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  price_starts_with?: InputMaybe<Scalars['String']['input']>;
  price_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  sender?: InputMaybe<SenderFieldInput>;
  sender_in?: InputMaybe<Array<InputMaybe<SenderFieldInput>>>;
  sender_not?: InputMaybe<SenderFieldInput>;
  sender_not_in?: InputMaybe<Array<InputMaybe<SenderFieldInput>>>;
  shortDescription?: InputMaybe<Scalars['String']['input']>;
  shortDescription_contains?: InputMaybe<Scalars['String']['input']>;
  shortDescription_contains_i?: InputMaybe<Scalars['String']['input']>;
  shortDescription_ends_with?: InputMaybe<Scalars['String']['input']>;
  shortDescription_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  shortDescription_i?: InputMaybe<Scalars['String']['input']>;
  shortDescription_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  shortDescription_not?: InputMaybe<Scalars['String']['input']>;
  shortDescription_not_contains?: InputMaybe<Scalars['String']['input']>;
  shortDescription_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  shortDescription_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  shortDescription_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  shortDescription_not_i?: InputMaybe<Scalars['String']['input']>;
  shortDescription_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  shortDescription_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  shortDescription_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  shortDescription_starts_with?: InputMaybe<Scalars['String']['input']>;
  shortDescription_starts_with_i?: InputMaybe<Scalars['String']['input']>;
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

export type B2BAppWhereUniqueInput = {
  id: Scalars['ID']['input'];
};

export type CustomAccessFieldRuleInput = {
  create?: InputMaybe<Scalars['Boolean']['input']>;
  field: Scalars['String']['input'];
  read?: InputMaybe<Scalars['Boolean']['input']>;
  update?: InputMaybe<Scalars['Boolean']['input']>;
};

export type CustomAccessInput = {
  accessRules?: InputMaybe<Array<InputMaybe<CustomAccessListRuleInput>>>;
};

export type CustomAccessListRuleInput = {
  create?: InputMaybe<Scalars['Boolean']['input']>;
  fields?: InputMaybe<Array<InputMaybe<CustomAccessFieldRuleInput>>>;
  list: Scalars['String']['input'];
  read?: InputMaybe<Scalars['Boolean']['input']>;
  update?: InputMaybe<Scalars['Boolean']['input']>;
};

export enum MobileApp {
  Master = 'master',
  Resident = 'resident'
}

export enum MobilePlatform {
  Android = 'android',
  Ios = 'ios'
}

export type Mutation = {
  __typename?: 'Mutation';
  /**  Create a single B2BAppRole item.  */
  createB2BAppRole?: Maybe<B2BAppRole>;
  /**  Create multiple B2BAppRole items.  */
  createB2BAppRoles?: Maybe<Array<Maybe<B2BAppRole>>>;
};


export type MutationCreateB2BAppRoleArgs = {
  data?: InputMaybe<B2BAppRoleCreateInput>;
};


export type MutationCreateB2BAppRolesArgs = {
  data?: InputMaybe<Array<InputMaybe<B2BAppRolesCreateInput>>>;
};

export type OidcClientWhereInput = {
  AND?: InputMaybe<Array<InputMaybe<OidcClientWhereInput>>>;
  OR?: InputMaybe<Array<InputMaybe<OidcClientWhereInput>>>;
  canAuthorizeSuperUsers?: InputMaybe<Scalars['Boolean']['input']>;
  canAuthorizeSuperUsers_not?: InputMaybe<Scalars['Boolean']['input']>;
  clientId?: InputMaybe<Scalars['String']['input']>;
  clientId_contains?: InputMaybe<Scalars['String']['input']>;
  clientId_contains_i?: InputMaybe<Scalars['String']['input']>;
  clientId_ends_with?: InputMaybe<Scalars['String']['input']>;
  clientId_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  clientId_i?: InputMaybe<Scalars['String']['input']>;
  clientId_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  clientId_not?: InputMaybe<Scalars['String']['input']>;
  clientId_not_contains?: InputMaybe<Scalars['String']['input']>;
  clientId_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  clientId_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  clientId_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  clientId_not_i?: InputMaybe<Scalars['String']['input']>;
  clientId_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  clientId_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  clientId_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  clientId_starts_with?: InputMaybe<Scalars['String']['input']>;
  clientId_starts_with_i?: InputMaybe<Scalars['String']['input']>;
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
  id?: InputMaybe<Scalars['ID']['input']>;
  id_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  id_not?: InputMaybe<Scalars['ID']['input']>;
  id_not_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  importId?: InputMaybe<Scalars['String']['input']>;
  importId_contains?: InputMaybe<Scalars['String']['input']>;
  importId_contains_i?: InputMaybe<Scalars['String']['input']>;
  importId_ends_with?: InputMaybe<Scalars['String']['input']>;
  importId_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  importId_i?: InputMaybe<Scalars['String']['input']>;
  importId_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  importId_not?: InputMaybe<Scalars['String']['input']>;
  importId_not_contains?: InputMaybe<Scalars['String']['input']>;
  importId_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  importId_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  importId_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  importId_not_i?: InputMaybe<Scalars['String']['input']>;
  importId_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  importId_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  importId_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  importId_starts_with?: InputMaybe<Scalars['String']['input']>;
  importId_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem_contains?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem_contains_i?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem_ends_with?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem_i?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  importRemoteSystem_not?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem_not_contains?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem_not_i?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  importRemoteSystem_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem_starts_with?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  isEnabled?: InputMaybe<Scalars['Boolean']['input']>;
  isEnabled_not?: InputMaybe<Scalars['Boolean']['input']>;
  meta?: InputMaybe<Scalars['JSON']['input']>;
  meta_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  meta_not?: InputMaybe<Scalars['JSON']['input']>;
  meta_not_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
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
  payload?: InputMaybe<Scalars['JSON']['input']>;
  payload_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  payload_not?: InputMaybe<Scalars['JSON']['input']>;
  payload_not_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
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

/**  B2B customer of the service, a legal entity or an association of legal entities (holding/group)  */
export type Organization = {
  __typename?: 'Organization';
  createdAt?: Maybe<Scalars['String']['output']>;
  /**  Identifies a user, which has created this record. It is a technical connection, that can represent real users, as well as automated systems (bots, scripts). This field should not participate in business logic.  */
  createdBy?: Maybe<User>;
  deletedAt?: Maybe<Scalars['String']['output']>;
  /**  Data structure Version  */
  dv?: Maybe<Scalars['Int']['output']>;
  id: Scalars['ID']['output'];
  /**  Customer-friendly name  */
  name?: Maybe<Scalars['String']['output']>;
  newId?: Maybe<Scalars['String']['output']>;
  /**  Client-side device identification used for the anti-fraud detection. Example `{ "dv":1, "fingerprint":"VaxSw2aXZa"}`. Where the `fingerprint` should be the same for the same devices and it's not linked to the user ID. It's the device ID like browser / mobile application / remote system  */
  sender?: Maybe<SenderField>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  /**  Identifies a user, which has updated this record. It is a technical connection, that can represent real users, as well as automated systems (bots, scripts). This field should not participate in business logic.  */
  updatedBy?: Maybe<User>;
  v?: Maybe<Scalars['Int']['output']>;
};

export enum OrganizationCountryType {
  En = 'en',
  Es = 'es',
  Ru = 'ru'
}

/**  B2B customer employees. For invite employee should use inviteNewOrganizationEmployee and reInviteOrganizationEmployee  */
export type OrganizationEmployee = {
  __typename?: 'OrganizationEmployee';
  createdAt?: Maybe<Scalars['String']['output']>;
  /**  Identifies a user, which has created this record. It is a technical connection, that can represent real users, as well as automated systems (bots, scripts). This field should not participate in business logic.  */
  createdBy?: Maybe<User>;
  deletedAt?: Maybe<Scalars['String']['output']>;
  /**  Data structure Version  */
  dv?: Maybe<Scalars['Int']['output']>;
  id: Scalars['ID']['output'];
  newId?: Maybe<Scalars['String']['output']>;
  role?: Maybe<OrganizationEmployeeRole>;
  /**  Client-side device identification used for the anti-fraud detection. Example `{ "dv":1, "fingerprint":"VaxSw2aXZa"}`. Where the `fingerprint` should be the same for the same devices and it's not linked to the user ID. It's the device ID like browser / mobile application / remote system  */
  sender?: Maybe<SenderField>;
  updatedAt?: Maybe<Scalars['String']['output']>;
  /**  Identifies a user, which has updated this record. It is a technical connection, that can represent real users, as well as automated systems (bots, scripts). This field should not participate in business logic.  */
  updatedBy?: Maybe<User>;
  /**  If user exists => invite is matched by email/phone (user can reject or accept it)  */
  user?: Maybe<User>;
  v?: Maybe<Scalars['Int']['output']>;
};

/**  Employee role name and access permissions  */
export type OrganizationEmployeeRole = {
  __typename?: 'OrganizationEmployeeRole';
  canManageRoles?: Maybe<Scalars['Boolean']['output']>;
  id: Scalars['ID']['output'];
};

export type OrganizationEmployeeRoleRelateToOneInput = {
  connect?: InputMaybe<OrganizationEmployeeRoleWhereUniqueInput>;
  disconnect?: InputMaybe<OrganizationEmployeeRoleWhereUniqueInput>;
  disconnectAll?: InputMaybe<Scalars['Boolean']['input']>;
};

export enum OrganizationEmployeeRoleTicketVisibilityTypeType {
  Assigned = 'assigned',
  Organization = 'organization',
  Property = 'property',
  PropertyAndSpecialization = 'propertyAndSpecialization'
}

export type OrganizationEmployeeRoleWhereInput = {
  AND?: InputMaybe<Array<InputMaybe<OrganizationEmployeeRoleWhereInput>>>;
  OR?: InputMaybe<Array<InputMaybe<OrganizationEmployeeRoleWhereInput>>>;
  canBeAssignedAsExecutor?: InputMaybe<Scalars['Boolean']['input']>;
  canBeAssignedAsExecutor_not?: InputMaybe<Scalars['Boolean']['input']>;
  canBeAssignedAsResponsible?: InputMaybe<Scalars['Boolean']['input']>;
  canBeAssignedAsResponsible_not?: InputMaybe<Scalars['Boolean']['input']>;
  canDownloadCallRecords?: InputMaybe<Scalars['Boolean']['input']>;
  canDownloadCallRecords_not?: InputMaybe<Scalars['Boolean']['input']>;
  canImportBillingReceipts?: InputMaybe<Scalars['Boolean']['input']>;
  canImportBillingReceipts_not?: InputMaybe<Scalars['Boolean']['input']>;
  canInviteNewOrganizationEmployees?: InputMaybe<Scalars['Boolean']['input']>;
  canInviteNewOrganizationEmployees_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageB2BApps?: InputMaybe<Scalars['Boolean']['input']>;
  canManageB2BApps_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageBankAccountReportTasks?: InputMaybe<Scalars['Boolean']['input']>;
  canManageBankAccountReportTasks_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageBankAccountReports?: InputMaybe<Scalars['Boolean']['input']>;
  canManageBankAccountReports_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageBankAccounts?: InputMaybe<Scalars['Boolean']['input']>;
  canManageBankAccounts_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageBankContractorAccounts?: InputMaybe<Scalars['Boolean']['input']>;
  canManageBankContractorAccounts_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageBankIntegrationAccountContexts?: InputMaybe<Scalars['Boolean']['input']>;
  canManageBankIntegrationAccountContexts_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageBankIntegrationOrganizationContexts?: InputMaybe<Scalars['Boolean']['input']>;
  canManageBankIntegrationOrganizationContexts_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageBankTransactions?: InputMaybe<Scalars['Boolean']['input']>;
  canManageBankTransactions_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageCallRecords?: InputMaybe<Scalars['Boolean']['input']>;
  canManageCallRecords_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageContactRoles?: InputMaybe<Scalars['Boolean']['input']>;
  canManageContactRoles_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageContacts?: InputMaybe<Scalars['Boolean']['input']>;
  canManageContacts_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageDocuments?: InputMaybe<Scalars['Boolean']['input']>;
  canManageDocuments_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageEmployees?: InputMaybe<Scalars['Boolean']['input']>;
  canManageEmployees_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageIncidents?: InputMaybe<Scalars['Boolean']['input']>;
  canManageIncidents_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageIntegrations?: InputMaybe<Scalars['Boolean']['input']>;
  canManageIntegrations_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageInvoices?: InputMaybe<Scalars['Boolean']['input']>;
  canManageInvoices_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageMarketItemPrices?: InputMaybe<Scalars['Boolean']['input']>;
  canManageMarketItemPrices_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageMarketItems?: InputMaybe<Scalars['Boolean']['input']>;
  canManageMarketItems_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageMarketPriceScopes?: InputMaybe<Scalars['Boolean']['input']>;
  canManageMarketPriceScopes_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageMarketSetting?: InputMaybe<Scalars['Boolean']['input']>;
  canManageMarketSetting_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageMarketplace?: InputMaybe<Scalars['Boolean']['input']>;
  canManageMarketplace_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageMeterReadings?: InputMaybe<Scalars['Boolean']['input']>;
  canManageMeterReadings_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageMeters?: InputMaybe<Scalars['Boolean']['input']>;
  canManageMeters_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageMobileFeatureConfigs?: InputMaybe<Scalars['Boolean']['input']>;
  canManageMobileFeatureConfigs_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageNewsItemTemplates?: InputMaybe<Scalars['Boolean']['input']>;
  canManageNewsItemTemplates_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageNewsItems?: InputMaybe<Scalars['Boolean']['input']>;
  canManageNewsItems_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageOrganization?: InputMaybe<Scalars['Boolean']['input']>;
  canManageOrganizationEmployeeRequests?: InputMaybe<Scalars['Boolean']['input']>;
  canManageOrganizationEmployeeRequests_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageOrganization_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageProperties?: InputMaybe<Scalars['Boolean']['input']>;
  canManageProperties_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManagePropertyScopes?: InputMaybe<Scalars['Boolean']['input']>;
  canManagePropertyScopes_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageRoles?: InputMaybe<Scalars['Boolean']['input']>;
  canManageRoles_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageSubscriptions?: InputMaybe<Scalars['Boolean']['input']>;
  canManageSubscriptions_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageTicketAutoAssignments?: InputMaybe<Scalars['Boolean']['input']>;
  canManageTicketAutoAssignments_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageTicketComments?: InputMaybe<Scalars['Boolean']['input']>;
  canManageTicketComments_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageTicketPropertyHints?: InputMaybe<Scalars['Boolean']['input']>;
  canManageTicketPropertyHints_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageTickets?: InputMaybe<Scalars['Boolean']['input']>;
  canManageTickets_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageTour?: InputMaybe<Scalars['Boolean']['input']>;
  canManageTour_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadAnalytics?: InputMaybe<Scalars['Boolean']['input']>;
  canReadAnalytics_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadBillingReceipts?: InputMaybe<Scalars['Boolean']['input']>;
  canReadBillingReceipts_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadCallRecords?: InputMaybe<Scalars['Boolean']['input']>;
  canReadCallRecords_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadContacts?: InputMaybe<Scalars['Boolean']['input']>;
  canReadContacts_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadDocuments?: InputMaybe<Scalars['Boolean']['input']>;
  canReadDocuments_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadEmployees?: InputMaybe<Scalars['Boolean']['input']>;
  canReadEmployees_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadExternalReports?: InputMaybe<Scalars['Boolean']['input']>;
  canReadExternalReports_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadIncidents?: InputMaybe<Scalars['Boolean']['input']>;
  canReadIncidents_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadInvoices?: InputMaybe<Scalars['Boolean']['input']>;
  canReadInvoices_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadMarketItemPrices?: InputMaybe<Scalars['Boolean']['input']>;
  canReadMarketItemPrices_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadMarketItems?: InputMaybe<Scalars['Boolean']['input']>;
  canReadMarketItems_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadMarketPriceScopes?: InputMaybe<Scalars['Boolean']['input']>;
  canReadMarketPriceScopes_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadMarketSetting?: InputMaybe<Scalars['Boolean']['input']>;
  canReadMarketSetting_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadMarketplace?: InputMaybe<Scalars['Boolean']['input']>;
  canReadMarketplace_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadMeters?: InputMaybe<Scalars['Boolean']['input']>;
  canReadMeters_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadNewsItems?: InputMaybe<Scalars['Boolean']['input']>;
  canReadNewsItems_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadPayments?: InputMaybe<Scalars['Boolean']['input']>;
  canReadPaymentsWithInvoices?: InputMaybe<Scalars['Boolean']['input']>;
  canReadPaymentsWithInvoices_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadPayments_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadProperties?: InputMaybe<Scalars['Boolean']['input']>;
  canReadProperties_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadServices?: InputMaybe<Scalars['Boolean']['input']>;
  canReadServices_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadSettings?: InputMaybe<Scalars['Boolean']['input']>;
  canReadSettings_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadTickets?: InputMaybe<Scalars['Boolean']['input']>;
  canReadTickets_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadTour?: InputMaybe<Scalars['Boolean']['input']>;
  canReadTour_not?: InputMaybe<Scalars['Boolean']['input']>;
  canShareTickets?: InputMaybe<Scalars['Boolean']['input']>;
  canShareTickets_not?: InputMaybe<Scalars['Boolean']['input']>;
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
  description?: InputMaybe<Scalars['String']['input']>;
  description_contains?: InputMaybe<Scalars['String']['input']>;
  description_contains_i?: InputMaybe<Scalars['String']['input']>;
  description_ends_with?: InputMaybe<Scalars['String']['input']>;
  description_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  description_i?: InputMaybe<Scalars['String']['input']>;
  description_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  description_not?: InputMaybe<Scalars['String']['input']>;
  description_not_contains?: InputMaybe<Scalars['String']['input']>;
  description_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  description_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  description_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  description_not_i?: InputMaybe<Scalars['String']['input']>;
  description_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  description_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  description_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  description_starts_with?: InputMaybe<Scalars['String']['input']>;
  description_starts_with_i?: InputMaybe<Scalars['String']['input']>;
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
  isDefault?: InputMaybe<Scalars['Boolean']['input']>;
  isDefault_not?: InputMaybe<Scalars['Boolean']['input']>;
  isEditable?: InputMaybe<Scalars['Boolean']['input']>;
  isEditable_not?: InputMaybe<Scalars['Boolean']['input']>;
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
  organization?: InputMaybe<OrganizationWhereInput>;
  organization_is_null?: InputMaybe<Scalars['Boolean']['input']>;
  sender?: InputMaybe<SenderFieldInput>;
  sender_in?: InputMaybe<Array<InputMaybe<SenderFieldInput>>>;
  sender_not?: InputMaybe<SenderFieldInput>;
  sender_not_in?: InputMaybe<Array<InputMaybe<SenderFieldInput>>>;
  ticketVisibilityType?: InputMaybe<OrganizationEmployeeRoleTicketVisibilityTypeType>;
  ticketVisibilityType_in?: InputMaybe<Array<InputMaybe<OrganizationEmployeeRoleTicketVisibilityTypeType>>>;
  ticketVisibilityType_not?: InputMaybe<OrganizationEmployeeRoleTicketVisibilityTypeType>;
  ticketVisibilityType_not_in?: InputMaybe<Array<InputMaybe<OrganizationEmployeeRoleTicketVisibilityTypeType>>>;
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

export type OrganizationEmployeeRoleWhereUniqueInput = {
  id: Scalars['ID']['input'];
};

export type OrganizationEmployeeWhereInput = {
  AND?: InputMaybe<Array<InputMaybe<OrganizationEmployeeWhereInput>>>;
  OR?: InputMaybe<Array<InputMaybe<OrganizationEmployeeWhereInput>>>;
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
  hasAllSpecializations?: InputMaybe<Scalars['Boolean']['input']>;
  hasAllSpecializations_not?: InputMaybe<Scalars['Boolean']['input']>;
  id?: InputMaybe<Scalars['ID']['input']>;
  id_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  id_not?: InputMaybe<Scalars['ID']['input']>;
  id_not_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  inviteCode?: InputMaybe<Scalars['ID']['input']>;
  inviteCode_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  inviteCode_not?: InputMaybe<Scalars['ID']['input']>;
  inviteCode_not_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  isAccepted?: InputMaybe<Scalars['Boolean']['input']>;
  isAccepted_not?: InputMaybe<Scalars['Boolean']['input']>;
  isBlocked?: InputMaybe<Scalars['Boolean']['input']>;
  isBlocked_not?: InputMaybe<Scalars['Boolean']['input']>;
  isRejected?: InputMaybe<Scalars['Boolean']['input']>;
  isRejected_not?: InputMaybe<Scalars['Boolean']['input']>;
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
  organization?: InputMaybe<OrganizationWhereInput>;
  organization_is_null?: InputMaybe<Scalars['Boolean']['input']>;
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
  position?: InputMaybe<Scalars['String']['input']>;
  position_contains?: InputMaybe<Scalars['String']['input']>;
  position_contains_i?: InputMaybe<Scalars['String']['input']>;
  position_ends_with?: InputMaybe<Scalars['String']['input']>;
  position_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  position_i?: InputMaybe<Scalars['String']['input']>;
  position_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  position_not?: InputMaybe<Scalars['String']['input']>;
  position_not_contains?: InputMaybe<Scalars['String']['input']>;
  position_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  position_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  position_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  position_not_i?: InputMaybe<Scalars['String']['input']>;
  position_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  position_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  position_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  position_starts_with?: InputMaybe<Scalars['String']['input']>;
  position_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  role?: InputMaybe<OrganizationEmployeeRoleWhereInput>;
  role_is_null?: InputMaybe<Scalars['Boolean']['input']>;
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

export type OrganizationEmployeeWhereUniqueInput = {
  id: Scalars['ID']['input'];
};

export enum OrganizationFeature {
  ActiveBanking = 'ACTIVE_BANKING',
  HighRevenueCustomer = 'HIGH_REVENUE_CUSTOMER',
  Spp = 'SPP'
}

export type OrganizationLinkWhereInput = {
  AND?: InputMaybe<Array<InputMaybe<OrganizationLinkWhereInput>>>;
  OR?: InputMaybe<Array<InputMaybe<OrganizationLinkWhereInput>>>;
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
  from?: InputMaybe<OrganizationWhereInput>;
  from_is_null?: InputMaybe<Scalars['Boolean']['input']>;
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
  to?: InputMaybe<OrganizationWhereInput>;
  to_is_null?: InputMaybe<Scalars['Boolean']['input']>;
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

export enum OrganizationTypeType {
  Holding = 'HOLDING',
  ManagingCompany = 'MANAGING_COMPANY',
  ServiceProvider = 'SERVICE_PROVIDER'
}

export type OrganizationWhereInput = {
  AND?: InputMaybe<Array<InputMaybe<OrganizationWhereInput>>>;
  OR?: InputMaybe<Array<InputMaybe<OrganizationWhereInput>>>;
  avatar?: InputMaybe<Scalars['String']['input']>;
  avatar_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  avatar_not?: InputMaybe<Scalars['String']['input']>;
  avatar_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  country?: InputMaybe<OrganizationCountryType>;
  country_in?: InputMaybe<Array<InputMaybe<OrganizationCountryType>>>;
  country_not?: InputMaybe<OrganizationCountryType>;
  country_not_in?: InputMaybe<Array<InputMaybe<OrganizationCountryType>>>;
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
  description?: InputMaybe<Scalars['String']['input']>;
  description_contains?: InputMaybe<Scalars['String']['input']>;
  description_contains_i?: InputMaybe<Scalars['String']['input']>;
  description_ends_with?: InputMaybe<Scalars['String']['input']>;
  description_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  description_i?: InputMaybe<Scalars['String']['input']>;
  description_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  description_not?: InputMaybe<Scalars['String']['input']>;
  description_not_contains?: InputMaybe<Scalars['String']['input']>;
  description_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  description_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  description_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  description_not_i?: InputMaybe<Scalars['String']['input']>;
  description_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  description_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  description_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  description_starts_with?: InputMaybe<Scalars['String']['input']>;
  description_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  dv?: InputMaybe<Scalars['Int']['input']>;
  dv_gt?: InputMaybe<Scalars['Int']['input']>;
  dv_gte?: InputMaybe<Scalars['Int']['input']>;
  dv_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  dv_lt?: InputMaybe<Scalars['Int']['input']>;
  dv_lte?: InputMaybe<Scalars['Int']['input']>;
  dv_not?: InputMaybe<Scalars['Int']['input']>;
  dv_not_in?: InputMaybe<Array<InputMaybe<Scalars['Int']['input']>>>;
  /**  condition must be true for all nodes  */
  employees_every?: InputMaybe<OrganizationEmployeeWhereInput>;
  /**  condition must be false for all nodes  */
  employees_none?: InputMaybe<OrganizationEmployeeWhereInput>;
  /**  condition must be true for at least 1 node  */
  employees_some?: InputMaybe<OrganizationEmployeeWhereInput>;
  features?: InputMaybe<Array<OrganizationFeature>>;
  features_in?: InputMaybe<Array<InputMaybe<Array<OrganizationFeature>>>>;
  features_not?: InputMaybe<Array<OrganizationFeature>>;
  features_not_in?: InputMaybe<Array<InputMaybe<Array<OrganizationFeature>>>>;
  id?: InputMaybe<Scalars['ID']['input']>;
  id_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  id_not?: InputMaybe<Scalars['ID']['input']>;
  id_not_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  importId?: InputMaybe<Scalars['String']['input']>;
  importId_contains?: InputMaybe<Scalars['String']['input']>;
  importId_contains_i?: InputMaybe<Scalars['String']['input']>;
  importId_ends_with?: InputMaybe<Scalars['String']['input']>;
  importId_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  importId_i?: InputMaybe<Scalars['String']['input']>;
  importId_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  importId_not?: InputMaybe<Scalars['String']['input']>;
  importId_not_contains?: InputMaybe<Scalars['String']['input']>;
  importId_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  importId_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  importId_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  importId_not_i?: InputMaybe<Scalars['String']['input']>;
  importId_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  importId_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  importId_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  importId_starts_with?: InputMaybe<Scalars['String']['input']>;
  importId_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem_contains?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem_contains_i?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem_ends_with?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem_i?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  importRemoteSystem_not?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem_not_contains?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem_not_i?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  importRemoteSystem_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem_starts_with?: InputMaybe<Scalars['String']['input']>;
  importRemoteSystem_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  isApproved?: InputMaybe<Scalars['Boolean']['input']>;
  isApproved_not?: InputMaybe<Scalars['Boolean']['input']>;
  meta?: InputMaybe<Scalars['JSON']['input']>;
  meta_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  meta_not?: InputMaybe<Scalars['JSON']['input']>;
  meta_not_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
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
  phoneNumberPrefix?: InputMaybe<Scalars['String']['input']>;
  phoneNumberPrefix_contains?: InputMaybe<Scalars['String']['input']>;
  phoneNumberPrefix_contains_i?: InputMaybe<Scalars['String']['input']>;
  phoneNumberPrefix_ends_with?: InputMaybe<Scalars['String']['input']>;
  phoneNumberPrefix_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  phoneNumberPrefix_i?: InputMaybe<Scalars['String']['input']>;
  phoneNumberPrefix_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  phoneNumberPrefix_not?: InputMaybe<Scalars['String']['input']>;
  phoneNumberPrefix_not_contains?: InputMaybe<Scalars['String']['input']>;
  phoneNumberPrefix_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  phoneNumberPrefix_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  phoneNumberPrefix_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  phoneNumberPrefix_not_i?: InputMaybe<Scalars['String']['input']>;
  phoneNumberPrefix_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  phoneNumberPrefix_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  phoneNumberPrefix_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  phoneNumberPrefix_starts_with?: InputMaybe<Scalars['String']['input']>;
  phoneNumberPrefix_starts_with_i?: InputMaybe<Scalars['String']['input']>;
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
  /**  condition must be true for all nodes  */
  relatedOrganizations_every?: InputMaybe<OrganizationLinkWhereInput>;
  /**  condition must be false for all nodes  */
  relatedOrganizations_none?: InputMaybe<OrganizationLinkWhereInput>;
  /**  condition must be true for at least 1 node  */
  relatedOrganizations_some?: InputMaybe<OrganizationLinkWhereInput>;
  sender?: InputMaybe<SenderFieldInput>;
  sender_in?: InputMaybe<Array<InputMaybe<SenderFieldInput>>>;
  sender_not?: InputMaybe<SenderFieldInput>;
  sender_not_in?: InputMaybe<Array<InputMaybe<SenderFieldInput>>>;
  tin?: InputMaybe<Scalars['String']['input']>;
  tin_contains?: InputMaybe<Scalars['String']['input']>;
  tin_contains_i?: InputMaybe<Scalars['String']['input']>;
  tin_ends_with?: InputMaybe<Scalars['String']['input']>;
  tin_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  tin_i?: InputMaybe<Scalars['String']['input']>;
  tin_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  tin_not?: InputMaybe<Scalars['String']['input']>;
  tin_not_contains?: InputMaybe<Scalars['String']['input']>;
  tin_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  tin_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  tin_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  tin_not_i?: InputMaybe<Scalars['String']['input']>;
  tin_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  tin_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  tin_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  tin_starts_with?: InputMaybe<Scalars['String']['input']>;
  tin_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  type?: InputMaybe<OrganizationTypeType>;
  type_in?: InputMaybe<Array<InputMaybe<OrganizationTypeType>>>;
  type_not?: InputMaybe<OrganizationTypeType>;
  type_not_in?: InputMaybe<Array<InputMaybe<OrganizationTypeType>>>;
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

export type OrganizationWhereUniqueInput = {
  id: Scalars['ID']['input'];
};

export type Query = {
  __typename?: 'Query';
  /**  Search for the B2BAppContext item with the matching ID.  */
  B2BAppContext?: Maybe<B2BAppContext>;
  /**  Search for the B2BAppRole item with the matching ID.  */
  B2BAppRole?: Maybe<B2BAppRole>;
  /**  Search for the Organization item with the matching ID.  */
  Organization?: Maybe<Organization>;
  /**  Search for the OrganizationEmployee item with the matching ID.  */
  OrganizationEmployee?: Maybe<OrganizationEmployee>;
  /**  Perform a meta-query on all B2BAppContext items which match the where clause.  */
  _allB2BAppContextsMeta?: Maybe<_QueryMeta>;
  /**  Perform a meta-query on all B2BAppRole items which match the where clause.  */
  _allB2BAppRolesMeta?: Maybe<_QueryMeta>;
  /**  Perform a meta-query on all OrganizationEmployee items which match the where clause.  */
  _allOrganizationEmployeesMeta?: Maybe<_QueryMeta>;
  /**  Perform a meta-query on all Organization items which match the where clause.  */
  _allOrganizationsMeta?: Maybe<_QueryMeta>;
  /**  Search for all B2BAppContext items which match the where clause.  */
  allB2BAppContexts?: Maybe<Array<Maybe<B2BAppContext>>>;
  /**  Search for all B2BAppRole items which match the where clause.  */
  allB2BAppRoles?: Maybe<Array<Maybe<B2BAppRole>>>;
  /**  Search for all OrganizationEmployee items which match the where clause.  */
  allOrganizationEmployees?: Maybe<Array<Maybe<OrganizationEmployee>>>;
  /**  Search for all Organization items which match the where clause.  */
  allOrganizations?: Maybe<Array<Maybe<Organization>>>;
};


export type QueryB2BAppContextArgs = {
  where: B2BAppContextWhereUniqueInput;
};


export type QueryB2BAppRoleArgs = {
  where: B2BAppRoleWhereUniqueInput;
};


export type QueryOrganizationArgs = {
  where: OrganizationWhereUniqueInput;
};


export type QueryOrganizationEmployeeArgs = {
  where: OrganizationEmployeeWhereUniqueInput;
};


export type Query_AllB2BAppContextsMetaArgs = {
  first?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  skip?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Array<SortB2BAppContextsBy>>;
  where?: InputMaybe<B2BAppContextWhereInput>;
};


export type Query_AllB2BAppRolesMetaArgs = {
  first?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  skip?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Array<SortB2BAppRolesBy>>;
  where?: InputMaybe<B2BAppRoleWhereInput>;
};


export type Query_AllOrganizationEmployeesMetaArgs = {
  first?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  skip?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Array<SortOrganizationEmployeesBy>>;
  where?: InputMaybe<OrganizationEmployeeWhereInput>;
};


export type Query_AllOrganizationsMetaArgs = {
  first?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  skip?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Array<SortOrganizationsBy>>;
  where?: InputMaybe<OrganizationWhereInput>;
};


export type QueryAllB2BAppContextsArgs = {
  first?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  skip?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Array<SortB2BAppContextsBy>>;
  where?: InputMaybe<B2BAppContextWhereInput>;
};


export type QueryAllB2BAppRolesArgs = {
  first?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  skip?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Array<SortB2BAppRolesBy>>;
  where?: InputMaybe<B2BAppRoleWhereInput>;
};


export type QueryAllOrganizationEmployeesArgs = {
  first?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  skip?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Array<SortOrganizationEmployeesBy>>;
  where?: InputMaybe<OrganizationEmployeeWhereInput>;
};


export type QueryAllOrganizationsArgs = {
  first?: InputMaybe<Scalars['Int']['input']>;
  orderBy?: InputMaybe<Scalars['String']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  skip?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Array<SortOrganizationsBy>>;
  where?: InputMaybe<OrganizationWhereInput>;
};

export type SenderField = {
  __typename?: 'SenderField';
  dv: Scalars['Int']['output'];
  fingerprint: Scalars['String']['output'];
};

export type SenderFieldInput = {
  dv: Scalars['Int']['input'];
  fingerprint: Scalars['String']['input'];
};

export enum SortB2BAppContextsBy {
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
  ErrorReasonAsc = 'errorReason_ASC',
  ErrorReasonDesc = 'errorReason_DESC',
  IdAsc = 'id_ASC',
  IdDesc = 'id_DESC',
  OrganizationAsc = 'organization_ASC',
  OrganizationDesc = 'organization_DESC',
  StatusAsc = 'status_ASC',
  StatusDesc = 'status_DESC',
  UpdatedAtAsc = 'updatedAt_ASC',
  UpdatedAtDesc = 'updatedAt_DESC',
  UpdatedByAsc = 'updatedBy_ASC',
  UpdatedByDesc = 'updatedBy_DESC',
  VAsc = 'v_ASC',
  VDesc = 'v_DESC'
}

export enum SortB2BAppRolesBy {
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
  RoleAsc = 'role_ASC',
  RoleDesc = 'role_DESC',
  UpdatedAtAsc = 'updatedAt_ASC',
  UpdatedAtDesc = 'updatedAt_DESC',
  UpdatedByAsc = 'updatedBy_ASC',
  UpdatedByDesc = 'updatedBy_DESC',
  VAsc = 'v_ASC',
  VDesc = 'v_DESC'
}

export enum SortOrganizationEmployeesBy {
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
  HasAllSpecializationsAsc = 'hasAllSpecializations_ASC',
  HasAllSpecializationsDesc = 'hasAllSpecializations_DESC',
  IdAsc = 'id_ASC',
  IdDesc = 'id_DESC',
  InviteCodeAsc = 'inviteCode_ASC',
  InviteCodeDesc = 'inviteCode_DESC',
  IsAcceptedAsc = 'isAccepted_ASC',
  IsAcceptedDesc = 'isAccepted_DESC',
  IsBlockedAsc = 'isBlocked_ASC',
  IsBlockedDesc = 'isBlocked_DESC',
  IsRejectedAsc = 'isRejected_ASC',
  IsRejectedDesc = 'isRejected_DESC',
  NameAsc = 'name_ASC',
  NameDesc = 'name_DESC',
  OrganizationAsc = 'organization_ASC',
  OrganizationDesc = 'organization_DESC',
  PhoneAsc = 'phone_ASC',
  PhoneDesc = 'phone_DESC',
  PositionAsc = 'position_ASC',
  PositionDesc = 'position_DESC',
  RoleAsc = 'role_ASC',
  RoleDesc = 'role_DESC',
  UpdatedAtAsc = 'updatedAt_ASC',
  UpdatedAtDesc = 'updatedAt_DESC',
  UpdatedByAsc = 'updatedBy_ASC',
  UpdatedByDesc = 'updatedBy_DESC',
  UserAsc = 'user_ASC',
  UserDesc = 'user_DESC',
  VAsc = 'v_ASC',
  VDesc = 'v_DESC'
}

export enum SortOrganizationsBy {
  CountryAsc = 'country_ASC',
  CountryDesc = 'country_DESC',
  CreatedAtAsc = 'createdAt_ASC',
  CreatedAtDesc = 'createdAt_DESC',
  CreatedByAsc = 'createdBy_ASC',
  CreatedByDesc = 'createdBy_DESC',
  DeletedAtAsc = 'deletedAt_ASC',
  DeletedAtDesc = 'deletedAt_DESC',
  DescriptionAsc = 'description_ASC',
  DescriptionDesc = 'description_DESC',
  DvAsc = 'dv_ASC',
  DvDesc = 'dv_DESC',
  EmployeesAsc = 'employees_ASC',
  EmployeesDesc = 'employees_DESC',
  IdAsc = 'id_ASC',
  IdDesc = 'id_DESC',
  ImportIdAsc = 'importId_ASC',
  ImportIdDesc = 'importId_DESC',
  ImportRemoteSystemAsc = 'importRemoteSystem_ASC',
  ImportRemoteSystemDesc = 'importRemoteSystem_DESC',
  IsApprovedAsc = 'isApproved_ASC',
  IsApprovedDesc = 'isApproved_DESC',
  NameAsc = 'name_ASC',
  NameDesc = 'name_DESC',
  PhoneNumberPrefixAsc = 'phoneNumberPrefix_ASC',
  PhoneNumberPrefixDesc = 'phoneNumberPrefix_DESC',
  PhoneAsc = 'phone_ASC',
  PhoneDesc = 'phone_DESC',
  RelatedOrganizationsAsc = 'relatedOrganizations_ASC',
  RelatedOrganizationsDesc = 'relatedOrganizations_DESC',
  TinAsc = 'tin_ASC',
  TinDesc = 'tin_DESC',
  TypeAsc = 'type_ASC',
  TypeDesc = 'type_DESC',
  UpdatedAtAsc = 'updatedAt_ASC',
  UpdatedAtDesc = 'updatedAt_DESC',
  UpdatedByAsc = 'updatedBy_ASC',
  UpdatedByDesc = 'updatedBy_DESC',
  VAsc = 'v_ASC',
  VDesc = 'v_DESC'
}

export enum Status {
  Error = 'error',
  Success = 'success'
}

/**  Individual / person / service account / impersonal company account. Used primarily for authorization purposes, optimized access control with checking of `type` field, tracking authority of performed CRUD operations. Think of `User` as a technical entity, not a business actor. Business actor entities are Resident, OrganizationEmployee etc., — they are participating in high-level business scenarios and have connected to `User`. Almost everyting, created in the system, ends up to `User` as a source of action.  */
export type User = {
  __typename?: 'User';
  id: Scalars['ID']['output'];
  /**  Name. If impersonal account should be a company name  */
  name?: Maybe<Scalars['String']['output']>;
};

export enum UserLocaleType {
  En = 'en',
  Es = 'es',
  Ru = 'ru'
}

export type UserRelateToOneInput = {
  connect?: InputMaybe<UserWhereUniqueInput>;
  disconnect?: InputMaybe<UserWhereUniqueInput>;
  disconnectAll?: InputMaybe<Scalars['Boolean']['input']>;
};

export type UserRightsSetWhereInput = {
  AND?: InputMaybe<Array<InputMaybe<UserRightsSetWhereInput>>>;
  OR?: InputMaybe<Array<InputMaybe<UserRightsSetWhereInput>>>;
  canExecuteGetAvailableSubscriptionPlans?: InputMaybe<Scalars['Boolean']['input']>;
  canExecuteGetAvailableSubscriptionPlans_not?: InputMaybe<Scalars['Boolean']['input']>;
  canExecuteInviteNewOrganizationEmployee?: InputMaybe<Scalars['Boolean']['input']>;
  canExecuteInviteNewOrganizationEmployee_not?: InputMaybe<Scalars['Boolean']['input']>;
  canExecuteRegisterNewServiceUser?: InputMaybe<Scalars['Boolean']['input']>;
  canExecuteRegisterNewServiceUser_not?: InputMaybe<Scalars['Boolean']['input']>;
  canExecuteRegisterSubscriptionContexts?: InputMaybe<Scalars['Boolean']['input']>;
  canExecuteRegisterSubscriptionContexts_not?: InputMaybe<Scalars['Boolean']['input']>;
  canExecuteSendMessage?: InputMaybe<Scalars['Boolean']['input']>;
  canExecuteSendMessage_not?: InputMaybe<Scalars['Boolean']['input']>;
  canExecuteSigninAsUser?: InputMaybe<Scalars['Boolean']['input']>;
  canExecuteSigninAsUser_not?: InputMaybe<Scalars['Boolean']['input']>;
  canExecute_allBillingReceiptsSum?: InputMaybe<Scalars['Boolean']['input']>;
  canExecute_allBillingReceiptsSum_not?: InputMaybe<Scalars['Boolean']['input']>;
  canExecute_allPaymentsSum?: InputMaybe<Scalars['Boolean']['input']>;
  canExecute_allPaymentsSum_not?: InputMaybe<Scalars['Boolean']['input']>;
  canExecute_internalSendHashedResidentPhones?: InputMaybe<Scalars['Boolean']['input']>;
  canExecute_internalSendHashedResidentPhones_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageAISkills?: InputMaybe<Scalars['Boolean']['input']>;
  canManageAISkills_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageB2BAppAccessRightSets?: InputMaybe<Scalars['Boolean']['input']>;
  canManageB2BAppAccessRightSets_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageB2BAppAccessRights?: InputMaybe<Scalars['Boolean']['input']>;
  canManageB2BAppAccessRights_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageB2BAppContexts?: InputMaybe<Scalars['Boolean']['input']>;
  canManageB2BAppContexts_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageB2BAppNewsSharingConfigs?: InputMaybe<Scalars['Boolean']['input']>;
  canManageB2BAppNewsSharingConfigs_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageB2BAppPermissions?: InputMaybe<Scalars['Boolean']['input']>;
  canManageB2BAppPermissions_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageB2BAppPromoBlocks?: InputMaybe<Scalars['Boolean']['input']>;
  canManageB2BAppPromoBlocks_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageB2BApps?: InputMaybe<Scalars['Boolean']['input']>;
  canManageB2BApps_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageB2CAppAccessRights?: InputMaybe<Scalars['Boolean']['input']>;
  canManageB2CAppAccessRights_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageB2CAppBuilds?: InputMaybe<Scalars['Boolean']['input']>;
  canManageB2CAppBuilds_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageB2CAppProperties?: InputMaybe<Scalars['Boolean']['input']>;
  canManageB2CAppProperties_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageB2CApps?: InputMaybe<Scalars['Boolean']['input']>;
  canManageB2CApps_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageBillingIntegrationOrganizationContextDeletedAtField?: InputMaybe<Scalars['Boolean']['input']>;
  canManageBillingIntegrationOrganizationContextDeletedAtField_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageMessageBatches?: InputMaybe<Scalars['Boolean']['input']>;
  canManageMessageBatches_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageOidcClients?: InputMaybe<Scalars['Boolean']['input']>;
  canManageOidcClients_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageOrganizationEmployees?: InputMaybe<Scalars['Boolean']['input']>;
  canManageOrganizationEmployees_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageOrganizationIsApprovedField?: InputMaybe<Scalars['Boolean']['input']>;
  canManageOrganizationIsApprovedField_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageOrganizationLinks?: InputMaybe<Scalars['Boolean']['input']>;
  canManageOrganizationLinks_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageOrganizations?: InputMaybe<Scalars['Boolean']['input']>;
  canManageOrganizations_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageProperties?: InputMaybe<Scalars['Boolean']['input']>;
  canManageProperties_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageResetUserLimitActions?: InputMaybe<Scalars['Boolean']['input']>;
  canManageResetUserLimitActions_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageSubscriptionContexts?: InputMaybe<Scalars['Boolean']['input']>;
  canManageSubscriptionContexts_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageTicketAutoAssignments?: InputMaybe<Scalars['Boolean']['input']>;
  canManageTicketAutoAssignments_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageTicketSentToAuthoritiesAtField?: InputMaybe<Scalars['Boolean']['input']>;
  canManageTicketSentToAuthoritiesAtField_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageTickets?: InputMaybe<Scalars['Boolean']['input']>;
  canManageTickets_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageUserHasMarketingConsentField?: InputMaybe<Scalars['Boolean']['input']>;
  canManageUserHasMarketingConsentField_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageUserRightsSetField?: InputMaybe<Scalars['Boolean']['input']>;
  canManageUserRightsSetField_not?: InputMaybe<Scalars['Boolean']['input']>;
  canManageUserRightsSets?: InputMaybe<Scalars['Boolean']['input']>;
  canManageUserRightsSets_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadAISkills?: InputMaybe<Scalars['Boolean']['input']>;
  canReadAISkills_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadB2BAppAccessRightSets?: InputMaybe<Scalars['Boolean']['input']>;
  canReadB2BAppAccessRightSets_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadB2BAppAccessRights?: InputMaybe<Scalars['Boolean']['input']>;
  canReadB2BAppAccessRights_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadB2BAppContexts?: InputMaybe<Scalars['Boolean']['input']>;
  canReadB2BAppContexts_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadB2BAppNewsSharingConfigs?: InputMaybe<Scalars['Boolean']['input']>;
  canReadB2BAppNewsSharingConfigs_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadB2BAppPermissions?: InputMaybe<Scalars['Boolean']['input']>;
  canReadB2BAppPermissions_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadB2BAppPromoBlocks?: InputMaybe<Scalars['Boolean']['input']>;
  canReadB2BAppPromoBlocks_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadB2BApps?: InputMaybe<Scalars['Boolean']['input']>;
  canReadB2BApps_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadB2CAppAccessRights?: InputMaybe<Scalars['Boolean']['input']>;
  canReadB2CAppAccessRights_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadB2CAppBuilds?: InputMaybe<Scalars['Boolean']['input']>;
  canReadB2CAppBuilds_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadB2CAppProperties?: InputMaybe<Scalars['Boolean']['input']>;
  canReadB2CAppProperties_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadB2CApps?: InputMaybe<Scalars['Boolean']['input']>;
  canReadB2CApps_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadBillingIntegrationOrganizationContexts?: InputMaybe<Scalars['Boolean']['input']>;
  canReadBillingIntegrationOrganizationContexts_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadBillingReceipts?: InputMaybe<Scalars['Boolean']['input']>;
  canReadBillingReceipts_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadMessageBatches?: InputMaybe<Scalars['Boolean']['input']>;
  canReadMessageBatches_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadMessages?: InputMaybe<Scalars['Boolean']['input']>;
  canReadMessages_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadOidcClients?: InputMaybe<Scalars['Boolean']['input']>;
  canReadOidcClients_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadOrganizationEmployees?: InputMaybe<Scalars['Boolean']['input']>;
  canReadOrganizationEmployees_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadOrganizationLinks?: InputMaybe<Scalars['Boolean']['input']>;
  canReadOrganizationLinks_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadOrganizations?: InputMaybe<Scalars['Boolean']['input']>;
  canReadOrganizations_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadPayments?: InputMaybe<Scalars['Boolean']['input']>;
  canReadPayments_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadProperties?: InputMaybe<Scalars['Boolean']['input']>;
  canReadProperties_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadResetUserLimitActions?: InputMaybe<Scalars['Boolean']['input']>;
  canReadResetUserLimitActions_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadResidents?: InputMaybe<Scalars['Boolean']['input']>;
  canReadResidents_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadSubscriptionContexts?: InputMaybe<Scalars['Boolean']['input']>;
  canReadSubscriptionContexts_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadTicketAutoAssignments?: InputMaybe<Scalars['Boolean']['input']>;
  canReadTicketAutoAssignments_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadTicketChanges?: InputMaybe<Scalars['Boolean']['input']>;
  canReadTicketChanges_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadTicketComments?: InputMaybe<Scalars['Boolean']['input']>;
  canReadTicketComments_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadTickets?: InputMaybe<Scalars['Boolean']['input']>;
  canReadTickets_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadUserEmailField?: InputMaybe<Scalars['Boolean']['input']>;
  canReadUserEmailField_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadUserPhoneField?: InputMaybe<Scalars['Boolean']['input']>;
  canReadUserPhoneField_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadUserRightsSets?: InputMaybe<Scalars['Boolean']['input']>;
  canReadUserRightsSets_not?: InputMaybe<Scalars['Boolean']['input']>;
  canReadUsers?: InputMaybe<Scalars['Boolean']['input']>;
  canReadUsers_not?: InputMaybe<Scalars['Boolean']['input']>;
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

export enum UserTypeType {
  Resident = 'resident',
  Service = 'service',
  Staff = 'staff'
}

export type UserWhereInput = {
  AND?: InputMaybe<Array<InputMaybe<UserWhereInput>>>;
  OR?: InputMaybe<Array<InputMaybe<UserWhereInput>>>;
  avatar?: InputMaybe<Scalars['String']['input']>;
  avatar_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  avatar_not?: InputMaybe<Scalars['String']['input']>;
  avatar_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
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
  customAccess?: InputMaybe<CustomAccessInput>;
  customAccess_in?: InputMaybe<Array<InputMaybe<CustomAccessInput>>>;
  customAccess_not?: InputMaybe<CustomAccessInput>;
  customAccess_not_in?: InputMaybe<Array<InputMaybe<CustomAccessInput>>>;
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
  externalEmail?: InputMaybe<Scalars['String']['input']>;
  externalEmail_contains?: InputMaybe<Scalars['String']['input']>;
  externalEmail_contains_i?: InputMaybe<Scalars['String']['input']>;
  externalEmail_ends_with?: InputMaybe<Scalars['String']['input']>;
  externalEmail_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  externalEmail_i?: InputMaybe<Scalars['String']['input']>;
  externalEmail_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  externalEmail_not?: InputMaybe<Scalars['String']['input']>;
  externalEmail_not_contains?: InputMaybe<Scalars['String']['input']>;
  externalEmail_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  externalEmail_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  externalEmail_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  externalEmail_not_i?: InputMaybe<Scalars['String']['input']>;
  externalEmail_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  externalEmail_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  externalEmail_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  externalEmail_starts_with?: InputMaybe<Scalars['String']['input']>;
  externalEmail_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  externalPhone?: InputMaybe<Scalars['String']['input']>;
  externalPhone_contains?: InputMaybe<Scalars['String']['input']>;
  externalPhone_contains_i?: InputMaybe<Scalars['String']['input']>;
  externalPhone_ends_with?: InputMaybe<Scalars['String']['input']>;
  externalPhone_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  externalPhone_i?: InputMaybe<Scalars['String']['input']>;
  externalPhone_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  externalPhone_not?: InputMaybe<Scalars['String']['input']>;
  externalPhone_not_contains?: InputMaybe<Scalars['String']['input']>;
  externalPhone_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  externalPhone_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  externalPhone_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  externalPhone_not_i?: InputMaybe<Scalars['String']['input']>;
  externalPhone_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  externalPhone_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  externalPhone_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  externalPhone_starts_with?: InputMaybe<Scalars['String']['input']>;
  externalPhone_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  externalSystemName?: InputMaybe<Scalars['String']['input']>;
  externalSystemName_contains?: InputMaybe<Scalars['String']['input']>;
  externalSystemName_contains_i?: InputMaybe<Scalars['String']['input']>;
  externalSystemName_ends_with?: InputMaybe<Scalars['String']['input']>;
  externalSystemName_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  externalSystemName_i?: InputMaybe<Scalars['String']['input']>;
  externalSystemName_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  externalSystemName_not?: InputMaybe<Scalars['String']['input']>;
  externalSystemName_not_contains?: InputMaybe<Scalars['String']['input']>;
  externalSystemName_not_contains_i?: InputMaybe<Scalars['String']['input']>;
  externalSystemName_not_ends_with?: InputMaybe<Scalars['String']['input']>;
  externalSystemName_not_ends_with_i?: InputMaybe<Scalars['String']['input']>;
  externalSystemName_not_i?: InputMaybe<Scalars['String']['input']>;
  externalSystemName_not_in?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  externalSystemName_not_starts_with?: InputMaybe<Scalars['String']['input']>;
  externalSystemName_not_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  externalSystemName_starts_with?: InputMaybe<Scalars['String']['input']>;
  externalSystemName_starts_with_i?: InputMaybe<Scalars['String']['input']>;
  hasMarketingConsent?: InputMaybe<Scalars['Boolean']['input']>;
  hasMarketingConsent_not?: InputMaybe<Scalars['Boolean']['input']>;
  id?: InputMaybe<Scalars['ID']['input']>;
  id_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  id_not?: InputMaybe<Scalars['ID']['input']>;
  id_not_in?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  isAdmin?: InputMaybe<Scalars['Boolean']['input']>;
  isAdmin_not?: InputMaybe<Scalars['Boolean']['input']>;
  isEmailVerified?: InputMaybe<Scalars['Boolean']['input']>;
  isEmailVerified_not?: InputMaybe<Scalars['Boolean']['input']>;
  isExternalEmailVerified?: InputMaybe<Scalars['Boolean']['input']>;
  isExternalEmailVerified_not?: InputMaybe<Scalars['Boolean']['input']>;
  isExternalPhoneVerified?: InputMaybe<Scalars['Boolean']['input']>;
  isExternalPhoneVerified_not?: InputMaybe<Scalars['Boolean']['input']>;
  isPhoneVerified?: InputMaybe<Scalars['Boolean']['input']>;
  isPhoneVerified_not?: InputMaybe<Scalars['Boolean']['input']>;
  isSupport?: InputMaybe<Scalars['Boolean']['input']>;
  isSupport_not?: InputMaybe<Scalars['Boolean']['input']>;
  isTwoFactorAuthenticationEnabled?: InputMaybe<Scalars['Boolean']['input']>;
  isTwoFactorAuthenticationEnabled_not?: InputMaybe<Scalars['Boolean']['input']>;
  locale?: InputMaybe<UserLocaleType>;
  locale_in?: InputMaybe<Array<InputMaybe<UserLocaleType>>>;
  locale_not?: InputMaybe<UserLocaleType>;
  locale_not_in?: InputMaybe<Array<InputMaybe<UserLocaleType>>>;
  meta?: InputMaybe<Scalars['JSON']['input']>;
  meta_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
  meta_not?: InputMaybe<Scalars['JSON']['input']>;
  meta_not_in?: InputMaybe<Array<InputMaybe<Scalars['JSON']['input']>>>;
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
  rightsSet?: InputMaybe<UserRightsSetWhereInput>;
  rightsSet_is_null?: InputMaybe<Scalars['Boolean']['input']>;
  sender?: InputMaybe<SenderFieldInput>;
  sender_in?: InputMaybe<Array<InputMaybe<SenderFieldInput>>>;
  sender_not?: InputMaybe<SenderFieldInput>;
  sender_not_in?: InputMaybe<Array<InputMaybe<SenderFieldInput>>>;
  showGlobalHints?: InputMaybe<Scalars['Boolean']['input']>;
  showGlobalHints_not?: InputMaybe<Scalars['Boolean']['input']>;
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

export type _InternalDeleteMeterAndMeterReadingsInput = {
  dv: Scalars['Int']['input'];
  organizationId: Scalars['ID']['input'];
  propertyIds?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  resourcesIds?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  sender: SenderFieldInput;
};

export type _InternalDeleteMeterAndMeterReadingsOutput = {
  __typename?: '_internalDeleteMeterAndMeterReadingsOutput';
  deletedMeters: Scalars['Int']['output'];
  metersToDelete: Scalars['Int']['output'];
  status: Status;
};

export type _InternalDeleteMeterReadingsInput = {
  dv: Scalars['Int']['input'];
  endDateTime: Scalars['String']['input'];
  organizationId: Scalars['ID']['input'];
  propertyIds?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  resourcesIds?: InputMaybe<Array<InputMaybe<Scalars['ID']['input']>>>;
  sender: SenderFieldInput;
  startDateTime: Scalars['String']['input'];
};

export type _InternalDeleteMeterReadingsOutput = {
  __typename?: '_internalDeleteMeterReadingsOutput';
  deleted: Scalars['Int']['output'];
  status: Status;
  toDelete: Scalars['Int']['output'];
};

export type _InternalScheduleTaskByNameInput = {
  dv: Scalars['Int']['input'];
  sender: Scalars['JSON']['input'];
  taskArgs?: InputMaybe<Scalars['JSON']['input']>;
  taskName: Scalars['String']['input'];
};

export type _InternalScheduleTaskByNameOutput = {
  __typename?: '_internalScheduleTaskByNameOutput';
  id: Scalars['String']['output'];
};

export type _InternalSendHashedResidentPhonesInput = {
  dv: Scalars['Int']['input'];
  sender: SenderFieldInput;
};

export type _InternalSendHashedResidentPhonesOutput = {
  __typename?: '_internalSendHashedResidentPhonesOutput';
  taskId: Scalars['ID']['output'];
};

export type _InternalSendNotificationNewMobileAppVersionInput = {
  app: MobileApp;
  body?: InputMaybe<Scalars['String']['input']>;
  buildVersion: Scalars['String']['input'];
  dv: Scalars['Int']['input'];
  organizationIds?: InputMaybe<Array<Scalars['ID']['input']>>;
  platform: MobilePlatform;
  sender: SenderFieldInput;
  title?: InputMaybe<Scalars['String']['input']>;
};

export type _InternalSendNotificationNewMobileAppVersionOutput = {
  __typename?: '_internalSendNotificationNewMobileAppVersionOutput';
  messageBatchId: Scalars['ID']['output'];
};

export type _InternalSyncContactsWithResidentsForOrganizationInput = {
  dv: Scalars['Int']['input'];
  organization: OrganizationWhereUniqueInput;
  sender: SenderFieldInput;
};

export type _InternalSyncContactsWithResidentsForOrganizationOutputRow = {
  __typename?: '_internalSyncContactsWithResidentsForOrganizationOutputRow';
  address: Scalars['String']['output'];
  email?: Maybe<Scalars['String']['output']>;
  isVerified?: Maybe<Scalars['Boolean']['output']>;
  name: Scalars['String']['output'];
  phone: Scalars['String']['output'];
  unitName?: Maybe<Scalars['String']['output']>;
  unitType?: Maybe<Scalars['String']['output']>;
};

export type _KsListsMetaInput = {
  /** Whether this is an auxiliary helper list */
  auxiliary?: InputMaybe<Scalars['Boolean']['input']>;
  key?: InputMaybe<Scalars['String']['input']>;
};
