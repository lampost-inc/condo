const FileAdapter = require('@open-condo/keystone/fileAdapter/fileAdapter')

const GATE_PHOTOS_FOLDER = 'gate-photos'

// Visitor, parcel and regular-visitor photos. Personal data: see Site.visitorDataRetentionDays
const photoFileAdapter = new FileAdapter(GATE_PHOTOS_FOLDER)

module.exports = { photoFileAdapter, GATE_PHOTOS_FOLDER }
