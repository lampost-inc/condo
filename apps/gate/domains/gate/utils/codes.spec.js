const { siteHash } = require('./codes')

// The shared offline hash test vector (contracts/CHANGES-2.0.md, "Offline hash test vector").
// The mock server and the guard app's offline verifier check the same values.
const SITE = '6f1c2b8e-0000-4000-8000-000000000001'

describe('siteHash (offline snapshot hashes)', () => {
    it('matches the contract test vector', () => {
        expect(siteHash(SITE, '482913')).toEqual('ee0fea9b07ca9434cee91ee308a58f1c908f5985491c0308f87c0339b55e9588')
        expect(siteHash(SITE, 'q_T3stQrToken-0001')).toEqual('a17b6875f8d8d8e262bdce2df4b35530be52560ff1b65fefa4cbb9769561bcb5')
    })
})
