/**
 * Live smoke test against a running Condo. Not part of `yarn test`.
 *
 *   CONDO_API_URL=http://localhost:4006/admin/api \
 *   CONDO_TOKEN=<resident session token>            # or sign in with the phone flow below
 *   yarn workspace @society/condo-client smoke
 *
 * Phone flow instead of CONDO_TOKEN (Condo needs an SMS provider, or a test phone, and
 * DISABLE_CAPTCHA=true or a real hCaptcha token in CONDO_CAPTCHA):
 *   CONDO_PHONE=+919800000001  -> prints the confirm token and exits
 *   CONDO_CONFIRM_TOKEN=<token> CONDO_SMS_CODE=1234 -> completes, signs in, runs the reads
 *
 * Optional: CONDO_ORGANIZATION_ID to also check isGuardEmployee for that organization.
 */
import { createCondoClient } from '../src'

async function main () {
    const url = process.env.CONDO_API_URL
    if (!url) throw new Error('Set CONDO_API_URL, e.g. http://localhost:4006/admin/api')
    const captcha = process.env.CONDO_CAPTCHA || 'smoke-captcha'
    let token = process.env.CONDO_TOKEN || null
    const condo = createCondoClient({ url, fingerprint: 'condo-client-smoke', getToken: () => token })

    if (!token && process.env.CONDO_PHONE && !process.env.CONDO_CONFIRM_TOKEN) {
        const confirmToken = await condo.startPhoneConfirmation(process.env.CONDO_PHONE, captcha)
        console.log(`SMS sent. Re-run with CONDO_CONFIRM_TOKEN=${confirmToken} CONDO_SMS_CODE=<code>`)
        return
    }
    if (!token && process.env.CONDO_CONFIRM_TOKEN) {
        await condo.completePhoneConfirmation(process.env.CONDO_CONFIRM_TOKEN, process.env.CONDO_SMS_CODE || '', captcha)
        const res = await condo.signInResident(process.env.CONDO_CONFIRM_TOKEN)
        token = res.token
        console.log('signed in as', res.user)
    }
    if (!token) throw new Error('Set CONDO_TOKEN, or CONDO_PHONE to start the phone flow')

    const user = await condo.getCurrentUser()
    console.log('user', user)
    const units = await condo.getResidentUnits()
    console.log('units', units)
    console.log('tickets', (await condo.listMyTickets({ first: 5 })).map(t => `#${t.number} ${t.status?.name}: ${t.details}`))
    console.log('news', (await condo.listNews({ first: 5 })).map(n => `${n.isRead ? ' ' : '*'} ${n.title}`))
    if (process.env.CONDO_ORGANIZATION_ID) {
        console.log('isGuardEmployee', await condo.isGuardEmployee(process.env.CONDO_ORGANIZATION_ID))
    }
}

main().catch(err => {
    console.error(err)
    process.exit(1)
})
