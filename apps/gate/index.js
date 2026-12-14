const { GateFilesMiddleware } = require('@app/gate/middlewares/files')
const { CondoOIDCMiddleware } = require('@app/gate/middlewares/oidc')
const { NextApp } = require('@open-keystone/app-next')

const conf = require('@open-condo/config')
const { HealthCheck, getPostgresHealthCheck, getRedisHealthCheck } = require('@open-condo/keystone/healthCheck')
const { prepareKeystone } = require('@open-condo/keystone/KSv5v6/v5/prepareKeystone')
const { StitchSchemaMiddleware } = require('@open-condo/keystone/stitchSchema')


const { RealtimeMiddleware } = require('@gate/domains/gate/realtime')
const { gateTokenBridge } = require('@gate/domains/gate/utils/serverSchema/tokens')


const lastApp = conf.DISABLE_NEXT_APP ? undefined : new NextApp({ dir: '.' })

const schemas = () => [
    require('@gate/domains/user/schema'),
    require('@gate/domains/gate/schema'),
]

const apps = () => [
    new HealthCheck({ checks: [getPostgresHealthCheck(), getRedisHealthCheck()] }),
    new RealtimeMiddleware(),
    // photos only through an access check (never served from storage directly)
    new GateFilesMiddleware(),
    new StitchSchemaMiddleware({ apiUrl: '/graphql' }),
    // Condo staff sign-in for the admin screens; only when this app is registered in Condo (bin/prepare.js)
    ...(conf.OIDC_CONDO_CLIENT_CONFIG ? [new CondoOIDCMiddleware()] : []),
]

const tasks = () => [require('@gate/domains/gate/tasks')]

// One bearer token for GraphQL and the WebSocket (see utils/serverSchema/tokens.js)
const extendExpressApp = (app) => {
    app.use(gateTokenBridge())
}

module.exports = prepareKeystone({
    lastApp, schemas, apps, tasks, extendExpressApp,
})
