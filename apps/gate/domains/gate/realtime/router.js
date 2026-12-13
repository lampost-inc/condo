const express = require('express')

/**
 * Express router that takes over `GET <path>` requests carrying `Upgrade: websocket`.
 * Node passes an upgrade request to the normal request handler when the server has
 * no 'upgrade' listener, so this works without access to the http.Server.
 * @param {() => { handleUpgrade: Function }} getHub  lazy, so Redis is only touched on first use
 */
function createUpgradeRouter (getHub, path = '/ws') {
    const router = express.Router()
    router.get(path, (req, res, next) => {
        if (String(req.headers.upgrade || '').toLowerCase() !== 'websocket') return next()
        getHub().handleUpgrade(req, req.socket, Buffer.alloc(0))
    })
    return router
}

module.exports = { createUpgradeRouter }
