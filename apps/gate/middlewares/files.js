/**
 * Authorized photo access (GET /api/gate-files/<filename>).
 *
 * The caller must be signed in (session cookie, or `Authorization: Bearer <gate token>`) and must be
 * able to read the record the photo belongs to under that list's normal access rules: the visit's
 * flat or the site's guards for a visit, and so on. Anyone else gets 404, signed-out requests 403,
 * so the URL alone reveals nothing. Local storage is streamed; object storage gets a redirect to a
 * short-lived signed URL from the adapter.
 */
const path = require('path')

const express = require('express')

const { getDatabaseAdapter } = require('@open-condo/keystone/databaseAdapters/utils')
const { getLogger } = require('@open-condo/keystone/logging')

const { photoStorage, GATE_FILES_PATH, PHOTO_LISTS } = require('@gate/domains/gate/utils/files')

const logger = getLogger()

const SAFE_FILENAME = /^[A-Za-z0-9][A-Za-z0-9._-]{0,200}$/

/** The record whose photo has this filename: { listKey, query, id } or null. */
async function findOwner (keystone, filename) {
    const { knex } = getDatabaseAdapter(keystone)
    for (const list of PHOTO_LISTS) {
        const row = await knex(list.listKey).whereRaw('photo->>\'filename\' = ?', [filename]).first('id')
        if (row) return { ...list, id: row.id }
    }
    return null
}

/** Reads the record as the requester, so list access rules decide. */
async function readAsUser (keystone, req, owner) {
    const context = keystone.createContext({ authentication: { item: req.user, listKey: req.authedListKey || 'User' } })
    const { data, errors } = await keystone.executeGraphQL({
        context,
        query: `query ($id: ID!) { items: ${owner.query}(where: { id: $id }) { id photo { filename mimetype } } }`,
        variables: { id: owner.id },
    })
    if (errors && errors.length) return null
    return (data && data.items && data.items[0]) || null
}

class GateFilesMiddleware {
    prepareMiddleware ({ keystone }) {
        // GET only, no state change: CSRF does not apply
        // nosemgrep: javascript.express.security.audit.express-check-csurf-middleware-usage.express-check-csurf-middleware-usage
        const app = express()
        app.get(`${GATE_FILES_PATH}/:filename`, async (req, res) => {
            res.set('Cache-Control', 'private, no-store')
            try {
                if (!req.user || req.user.deletedAt) return res.status(403).end()
                const { filename } = req.params
                if (!SAFE_FILENAME.test(filename)) return res.status(404).end()

                const owner = await findOwner(keystone, filename)
                if (!owner) return res.status(404).end()
                const item = await readAsUser(keystone, req, owner)
                if (!item || !item.photo || item.photo.filename !== filename) return res.status(404).end()

                const storage = photoStorage()
                const file = { filename, mimetype: item.photo.mimetype }
                if (typeof storage.createReadStream === 'function') {
                    // local disk: stream it (getFilePath guards against path traversal)
                    res.type(item.photo.mimetype || path.extname(filename) || 'application/octet-stream')
                    const stream = storage.createReadStream(file)
                    stream.on('error', () => { if (!res.headersSent) res.status(404).end(); else res.end() })
                    return stream.pipe(res)
                }
                // object storage: the adapter signs a short-lived URL for private buckets
                return res.redirect(302, await storage.publicUrl(file))
            } catch (err) {
                logger.error({ msg: 'gate photo request failed', err })
                if (!res.headersSent) return res.status(500).end()
            }
        })
        return app
    }
}

module.exports = { GateFilesMiddleware }
