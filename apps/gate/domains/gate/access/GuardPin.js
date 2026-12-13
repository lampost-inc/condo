const { makeRules, siteOf } = require('./rules')

const { canRead: canReadGuardPins, canManage: canManageGuardPins } = makeRules({
    sitePath: 'gate.site',
    guardRead: false,
    siteOfInput: siteOf.gate,
})

module.exports = { canReadGuardPins, canManageGuardPins }
