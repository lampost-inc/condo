const mockConf = {}
const mockFind = jest.fn()
const mockClient = { getCurrentUser: jest.fn(), getResidentUnits: jest.fn(), isGuardEmployee: jest.fn() }

jest.mock('@open-condo/config', () => mockConf)
jest.mock('@open-condo/keystone/schema', () => ({ find: (...args) => mockFind(...args) }))
jest.mock('@society/condo-client', () => ({ createCondoClient: () => mockClient }))

const { getCondoUser, getResidentUnits } = require('./condo')

const DEMO_USER_ID = '00000000-0000-4000-8000-000000000001'
const seededHost = { id: 'h1', name: 'Asha Mehta', phone: '+919800000001', condoUserId: DEMO_USER_ID }

function setEnv ({ nodeEnv, flag }) {
    for (const key of Object.keys(mockConf)) delete mockConf[key]
    if (nodeEnv !== undefined) mockConf.NODE_ENV = nodeEnv
    if (flag !== undefined) mockConf.GATE_DEV_FAKE_CONDO = flag
}

describe('condo adapter: development sign-in', () => {
    beforeEach(() => {
        jest.clearAllMocks()
        mockFind.mockResolvedValue([seededHost])
        mockClient.getCurrentUser.mockResolvedValue(null)
        mockClient.getResidentUnits.mockResolvedValue([])
    })

    it('maps demo-resident-<n> to the seeded Condo user in development with the flag on', async () => {
        setEnv({ nodeEnv: 'development', flag: 'true' })
        await expect(getCondoUser('demo-resident-1')).resolves.toEqual({ id: DEMO_USER_ID, name: 'Asha Mehta', phone: '+919800000001' })
        expect(mockFind).toHaveBeenCalledWith('Host', { condoUserId: DEMO_USER_ID, deletedAt: null })
        expect(mockClient.getCurrentUser).not.toHaveBeenCalled()
        await expect(getResidentUnits('demo-resident-1')).resolves.toEqual([])
    })

    it('refuses a demo token with no seeded host', async () => {
        setEnv({ nodeEnv: 'development', flag: 'true' })
        mockFind.mockResolvedValue([])
        await expect(getCondoUser('demo-resident-42')).resolves.toBeNull()
    })

    it('fails closed in production even when the flag is set', async () => {
        setEnv({ nodeEnv: 'production', flag: 'true' })
        await expect(getCondoUser('demo-resident-1')).resolves.toBeNull()
        expect(mockFind).not.toHaveBeenCalled()
        // the token goes to the real Condo, which rejects it
        expect(mockClient.getCurrentUser).toHaveBeenCalledWith('demo-resident-1')
        await getResidentUnits('demo-resident-1')
        expect(mockClient.getResidentUnits).toHaveBeenCalledWith('demo-resident-1')
    })

    it('ignores demo tokens when the flag is not set', async () => {
        setEnv({ nodeEnv: 'development' })
        await expect(getCondoUser('demo-resident-1')).resolves.toBeNull()
        expect(mockFind).not.toHaveBeenCalled()
        expect(mockClient.getCurrentUser).toHaveBeenCalledWith('demo-resident-1')
    })

    it('does not accept look-alike tokens', async () => {
        setEnv({ nodeEnv: 'development', flag: 'true' })
        await getCondoUser('demo-resident-1; drop')
        await getCondoUser('xdemo-resident-1')
        expect(mockFind).not.toHaveBeenCalled()
    })
})
