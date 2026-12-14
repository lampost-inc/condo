/**
 * Photos are served only through /api/gate-files with an access check (middlewares/files.js).
 */
// The photo storage adapter is created on first use: local disk for this test
process.env.FILE_FIELD_ADAPTER = 'local'

const fs = require('fs')
const path = require('path')

const { faker } = require('@faker-js/faker')

const conf = require('@open-condo/config')
const { getDatabaseAdapter } = require('@open-condo/keystone/databaseAdapters/utils')
const { getSchemaCtx } = require('@open-condo/keystone/schema')
const { makeLoggedInAdminClient, makeClient } = require('@open-condo/keystone/test.utils')

const { GATE_PHOTOS_FOLDER } = require('@gate/domains/gate/utils/files')
const integrations = require('@gate/domains/gate/utils/integrations')
const { Visit, makeSocietyFixture, createVisitRequestByTestClient } = require('@gate/domains/gate/utils/testSchema')

const BYTES = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46])

async function attachPhoto (visitId) {
    const filename = `${faker.datatype.uuid()}.jpg`
    const dir = path.join(conf.MEDIA_ROOT, GATE_PHOTOS_FOLDER)
    fs.mkdirSync(dir, { recursive: true })
    fs.writeFileSync(path.join(dir, filename), BYTES)
    const { knex } = getDatabaseAdapter(getSchemaCtx('Visit').keystone)
    await knex('Visit').where('id', visitId).update({
        photo: { id: faker.datatype.uuid(), filename, originalFilename: 'visitor.jpg', mimetype: 'image/jpeg', encoding: '7bit' },
    })
    return filename
}

async function get (client, urlPath, headers = {}) {
    const response = await fetch(`${client.serverUrl}${urlPath}`, { headers, redirect: 'manual' })
    return { status: response.status, body: Buffer.from(await response.arrayBuffer()), headers: response.headers }
}

describe('gate photo files', () => {
    let admin, f, filename

    beforeAll(async () => {
        admin = await makeLoggedInAdminClient()
        jest.spyOn(integrations, 'sendPush').mockResolvedValue({ sent: 0, skipped: 0 })
        jest.spyOn(integrations, 'publishSiteEvent').mockResolvedValue(null)
        jest.spyOn(integrations, 'enqueueEscalation').mockResolvedValue(null)
        f = await makeSocietyFixture(admin)
        const [visit] = await createVisitRequestByTestClient(f.guard, f.gate, f.flatA)
        filename = await attachPhoto(visit.id)
        f.visit = visit
    })

    afterAll(() => jest.restoreAllMocks())

    test('publicUrl points at the access-checked route, not at the storage', async () => {
        const [visit] = await Visit.getAll(f.hostA1, { id: f.visit.id })
        expect(visit.photo.publicUrl).toEqual(`${conf.SERVER_URL}/api/gate-files/${filename}`)
    })

    test('the flat\'s hosts (cookie session) and the site\'s guards (bearer token) get the photo', async () => {
        const host = await get(f.hostA1, `/api/gate-files/${filename}`, { Cookie: f.hostA1.getCookie() })
        expect(host.status).toEqual(200)
        expect(host.body.equals(BYTES)).toBe(true)
        expect(host.headers.get('content-type')).toMatch(/image\/jpeg/)
        expect(host.headers.get('cache-control')).toMatch(/no-store/)

        const guard = await get(f.guard, `/api/gate-files/${filename}`, { Authorization: `Bearer ${f.guard.token}` })
        expect(guard.status).toEqual(200)
    })

    test('another flat\'s host gets 404; a signed-out request gets 403', async () => {
        const other = await get(f.hostB, `/api/gate-files/${filename}`, { Cookie: f.hostB.getCookie() })
        expect(other.status).toEqual(404)
        expect(other.body).toHaveLength(0)

        const anonymous = await get(await makeClient(), `/api/gate-files/${filename}`)
        expect(anonymous.status).toEqual(403)

        const forged = await get(f.guard, `/api/gate-files/${filename}`, { Authorization: 'Bearer not-a-token' })
        expect(forged.status).toEqual(403)
    })

    test('unknown and malformed names are 404', async () => {
        const headers = { Cookie: f.hostA1.getCookie() }
        expect((await get(f.hostA1, `/api/gate-files/${faker.datatype.uuid()}.jpg`, headers)).status).toEqual(404)
        expect((await get(f.hostA1, '/api/gate-files/..%2F..%2Fpackage.json', headers)).status).toEqual(404)
    })
})
