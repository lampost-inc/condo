/**
 * GraphQL documents. Every operation name below exists in apps/condo/schema.graphql
 * (checked against the schema at commit 2388b4e, 13 Dec 2026).
 */

const USER_FIELDS = 'id name phone email type isPhoneVerified'

const FILE_FIELDS = 'id originalFilename mimetype publicUrl'

const TICKET_FIELDS = `
    id number details createdAt updatedAt unitName unitType sectionName floorName
    isResidentTicket canReadByResident deadline
    status { id name type }
    property { id address }
    organization { id name }
    classifier { id place { id name } category { id name } problem { id name } }
`

// ----- auth (phone + SMS code) -----

export const START_CONFIRM_PHONE_ACTION = `
mutation startConfirmPhoneAction($data: StartConfirmPhoneActionInput!) {
    result: startConfirmPhoneAction(data: $data) { token }
}`

export const RESEND_CONFIRM_PHONE_ACTION_SMS = `
mutation resendConfirmPhoneActionSms($data: ResendConfirmPhoneActionSmsInput!) {
    result: resendConfirmPhoneActionSms(data: $data) { status }
}`

export const COMPLETE_CONFIRM_PHONE_ACTION = `
mutation completeConfirmPhoneAction($data: CompleteConfirmPhoneActionInput!) {
    result: completeConfirmPhoneAction(data: $data) { status }
}`

export const GET_PHONE_BY_CONFIRM_PHONE_ACTION_TOKEN = `
query getPhoneByConfirmPhoneActionToken($data: GetPhoneByConfirmPhoneActionTokenInput!) {
    result: getPhoneByConfirmPhoneActionToken(data: $data) { phone isPhoneVerified }
}`

export const SIGNIN_RESIDENT_USER = `
mutation signinResidentUser($data: SigninResidentUserInput!) {
    result: signinResidentUser(data: $data) { token user { ${USER_FIELDS} } }
}`

export const AUTHENTICATE_OR_REGISTER_USER_WITH_TOKEN = `
mutation authenticateOrRegisterUserWithToken($data: AuthenticateOrRegisterUserWithTokenInput!) {
    result: authenticateOrRegisterUserWithToken(data: $data) { token item { ${USER_FIELDS} } }
}`

// ----- user, residents, employees -----

export const AUTHENTICATED_USER = `
query authenticatedUser {
    user: authenticatedUser { ${USER_FIELDS} }
}`

export const ALL_RESIDENTS = `
query allResidents($where: ResidentWhereInput, $first: Int) {
    objs: allResidents(where: $where, first: $first, sortBy: [createdAt_DESC]) {
        id unitName unitType address addressKey
        property { id address }
        organization { id name }
        user { id }
    }
}`

export const REGISTER_RESIDENT = `
mutation registerResident($data: RegisterResidentInput!) {
    obj: registerResident(data: $data) {
        id unitName unitType address addressKey
        property { id address }
        organization { id name }
        user { id }
    }
}`

export const ALL_ORGANIZATION_EMPLOYEES = `
query allOrganizationEmployees($where: OrganizationEmployeeWhereInput, $first: Int) {
    objs: allOrganizationEmployees(where: $where, first: $first) {
        id name phone isAccepted isRejected isBlocked
        organization { id name }
        user { id }
        role { id name nameNonLocalized }
    }
}`

// ----- tickets -----

export const ALL_TICKETS = `
query allTickets($where: TicketWhereInput, $first: Int, $skip: Int) {
    objs: allTickets(where: $where, first: $first, skip: $skip, sortBy: [createdAt_DESC]) { ${TICKET_FIELDS} }
}`

export const GET_TICKET = `
query getTicket($where: TicketWhereUniqueInput!) {
    obj: Ticket(where: $where) { ${TICKET_FIELDS} }
}`

export const CREATE_TICKET = `
mutation createTicket($data: TicketCreateInput) {
    obj: createTicket(data: $data) { ${TICKET_FIELDS} }
}`

export const ALL_TICKET_CLASSIFIERS = `
query allTicketClassifiers($where: TicketClassifierWhereInput, $first: Int) {
    objs: allTicketClassifiers(where: $where, first: $first) {
        id place { id name } category { id name } problem { id name }
    }
}`

export const CREATE_TICKET_FILE = `
mutation createTicketFile($data: TicketFileCreateInput) {
    obj: createTicketFile(data: $data) { id file { ${FILE_FIELDS} } ticket { id } }
}`

export const ALL_TICKET_FILES = `
query allTicketFiles($where: TicketFileWhereInput, $first: Int) {
    objs: allTicketFiles(where: $where, first: $first) { id file { ${FILE_FIELDS} } ticket { id } }
}`

export const ALL_TICKET_COMMENTS = `
query allTicketComments($where: TicketCommentWhereInput, $first: Int, $skip: Int) {
    objs: allTicketComments(where: $where, first: $first, skip: $skip, sortBy: [createdAt_DESC]) {
        id content type createdAt
        user { id name type }
        ticket { id }
    }
}`

export const CREATE_TICKET_COMMENT = `
mutation createTicketComment($data: TicketCommentCreateInput) {
    obj: createTicketComment(data: $data) {
        id content type createdAt
        user { id name type }
        ticket { id }
    }
}`

export const CREATE_TICKET_COMMENT_FILE = `
mutation createTicketCommentFile($data: TicketCommentFileCreateInput) {
    obj: createTicketCommentFile(data: $data) { id file { ${FILE_FIELDS} } }
}`

// ----- news -----

export const ALL_NEWS_ITEMS = `
query allNewsItems($where: NewsItemWhereInput, $first: Int, $skip: Int) {
    objs: allNewsItems(where: $where, first: $first, skip: $skip, sortBy: [sentAt_DESC]) {
        id number title body type sentAt publishedAt validBefore
        organization { id name }
    }
}`

export const ALL_NEWS_ITEM_USER_READS = `
query allNewsItemUserReads($where: NewsItemUserReadWhereInput, $first: Int) {
    objs: allNewsItemUserReads(where: $where, first: $first) { id newsItem { id } }
}`

export const CREATE_NEWS_ITEM_USER_READ = `
mutation createNewsItemUserRead($data: NewsItemUserReadCreateInput) {
    obj: createNewsItemUserRead(data: $data) { id newsItem { id } }
}`

// ----- devices (Condo's own push) -----

export const SYNC_REMOTE_CLIENT = `
mutation syncRemoteClient($data: SyncRemoteClientInput!) {
    obj: syncRemoteClient(data: $data) { id deviceId appId devicePlatform }
}`
