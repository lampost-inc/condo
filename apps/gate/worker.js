// Gate worker: runs escalation, pass clean-up and attendance-summary tasks (domains/gate/tasks).
// Start with `yarn workspace @app/gate worker`.
// eslint-disable-next-line
const conf = require('@open-condo/config')  // Note: we need to prepare process.env first

const { createWorker } = require('@open-condo/keystone/tasks')

const index = require('./index')

createWorker(index, process.argv.slice(2))
    .catch((error) => {
        console.error(error)
        process.exit(2)
    })
