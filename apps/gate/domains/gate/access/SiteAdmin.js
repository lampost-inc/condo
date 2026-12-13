const { makeRules, siteOf } = require('./rules')

const { canRead, canManage: canManageSiteAdmins } = makeRules({
    sitePath: 'site',
    guardRead: false,
    siteOfInput: siteOf.site,
})

async function canReadSiteAdmins (args) {
    const base = await canRead(args)
    if (base && typeof base === 'object' && Object.keys(base).length === 0) return base
    const own = { user: { id: args.authentication.item.id } }
    return base ? { OR: [base, own] } : own
}

module.exports = { canReadSiteAdmins, canManageSiteAdmins }
