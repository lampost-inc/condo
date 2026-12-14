/**
 * Visitor, parcel and regular-visitor photos. Personal data: see Site.visitorDataRetentionDays.
 *
 * Files are stored by Condo's FileAdapter (FILE_FIELD_ADAPTER: local, aws or sbercloud), but are
 * never served from the storage directly: `publicUrl` points at the gate's own route
 * (middlewares/files.js, GATE_FILES_PATH), which checks that the requester can read the record the
 * photo belongs to, then streams it (local) or redirects to a short-lived storage URL (S3).
 *
 * The storage adapter is created on first use, so its type is read from the environment then.
 */
const conf = require('@open-condo/config')
const FileAdapter = require('@open-condo/keystone/fileAdapter/fileAdapter')

const GATE_PHOTOS_FOLDER = 'gate-photos'
const GATE_FILES_PATH = '/api/gate-files'

// Lists with a photo, and their list query names
const PHOTO_LISTS = [
    { listKey: 'Visit', query: 'allVisits' },
    { listKey: 'Delivery', query: 'allDeliveries' },
    { listKey: 'RegularVisitor', query: 'allRegularVisitors' },
]

let storage = null

/** The underlying storage adapter (local disk or object storage). */
function photoStorage () {
    if (!storage) storage = new FileAdapter(GATE_PHOTOS_FOLDER)
    return storage
}

function gatePhotoUrl (file) {
    if (!file || !file.filename) return null
    return `${conf.SERVER_URL}${GATE_FILES_PATH}/${encodeURIComponent(file.filename)}`
}

// Keystone's File field calls save / delete / publicUrl on this object
const photoFileAdapter = new Proxy({}, {
    get (target, prop) {
        if (prop === 'publicUrl') return gatePhotoUrl
        const adapter = photoStorage()
        const value = adapter[prop]
        return typeof value === 'function' ? value.bind(adapter) : value
    },
})

module.exports = { photoFileAdapter, photoStorage, gatePhotoUrl, GATE_PHOTOS_FOLDER, GATE_FILES_PATH, PHOTO_LISTS }
