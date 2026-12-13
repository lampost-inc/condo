// The app reads the terminology packs straight from ../contracts/terms (one source
// for server and apps), so Metro must watch that folder too.
const path = require('path')
const { getDefaultConfig } = require('expo/metro-config')

const config = getDefaultConfig(__dirname)
config.watchFolders = [...(config.watchFolders || []), path.resolve(__dirname, '../contracts')]
module.exports = config
