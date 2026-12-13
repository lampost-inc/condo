/**
 * Writes apps/gate/schema.graphql (the gate API as Keystone serves it at /admin/api).
 * The stitched /graphql endpoint and the Next pages need it; regenerate after schema changes:
 *   yarn workspace @app/gate maketypes
 */
const fs = require('fs')
const path = require('path')

const { printSchema } = require('graphql')

const { prepareKeystoneExpressApp } = require('@open-condo/keystone/prepareKeystoneApp')
const { taskQueues } = require('@open-condo/keystone/tasks')

async function main () {
    const { keystone } = await prepareKeystoneExpressApp(path.resolve(__dirname, '..', 'index.js'), {
        excludeApps: ['StitchSchemaMiddleware', 'NextApp', 'AdminUIApp', 'RealtimeMiddleware'],
    })
    const schema = printSchema(keystone._schemas['internal'])
    fs.writeFileSync(path.resolve(__dirname, '..', 'schema.graphql'), schema + '\n')
    await keystone.disconnect()
    await Promise.all(Array.from(taskQueues.values()).map(queue => queue.close()))
}

main().then(() => process.exit(0)).catch((err) => {
    console.error(err)
    process.exit(1)
})
