const { makeRules, siteOf } = require('./rules')

const { canRead, canManage: canManageGuardDevices } = makeRules({
    sitePath: 'gate.site',
    guardRead: false,
    siteOfInput: siteOf.gate,
})

async function canReadGuardDevices (args) {
    const base = await canRead(args)
    if (base === true || (base && Object.keys(base).length === 0)) return base
    // a guard reads its own device rows
    const own = { user: { id: args.authentication.item.id } }
    return base ? { OR: [base, own] } : own
}

module.exports = { canReadGuardDevices, canManageGuardDevices }
