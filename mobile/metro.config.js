// The app reads the terminology packs straight from ../contracts/terms (one source
// for server and apps), and uses packages/condo-client from source (its package.json
// has a `react-native` entry pointing at src/index.ts), so Metro must watch both.
const path = require('path')
const { getDefaultConfig } = require('expo/metro-config')

const condoClient = path.resolve(__dirname, '../packages/condo-client')

const config = getDefaultConfig(__dirname)
config.watchFolders = [...(config.watchFolders || []), path.resolve(__dirname, '../contracts'), condoClient]
config.resolver.extraNodeModules = {
    ...(config.resolver.extraNodeModules || {}),
    '@society/condo-client': condoClient,
}
// Resolve the package's own imports from the app's node_modules (it has none of its own).
config.resolver.nodeModulesPaths = [...(config.resolver.nodeModulesPaths || []), path.resolve(__dirname, 'node_modules')]
module.exports = config
