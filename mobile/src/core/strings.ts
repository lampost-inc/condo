// App copy, ready for translation: screens call s('key', params). Nouns that differ
// between societies and factories are {params} filled from the terminology pack.
// To add a language, add a dictionary with the same keys and switch on the locale.

import { fill } from './terms'

const en = {
    'common.retry': 'Try again',
    'common.cancel': 'Cancel',
    'common.save': 'Save',
    'common.done': 'Done',
    'common.close': 'Close',
    'common.loading': 'Loading…',
    'common.offline': 'You\'re offline. Showing the last data we have.',
    'common.reconnecting': 'Reconnecting…',

    'login.title': 'Sign in',
    'login.subtitle': 'Use the phone number your {site} has on record.',
    'login.phone': 'Phone number',
    'login.sendCode': 'Send code',
    'login.code': 'Code from SMS',
    'login.verify': 'Verify',
    'login.demoTitle': 'Demo sign-in',
    'login.demoHint': 'Demo mode (EXPO_PUBLIC_DEMO_LOGIN=true). Real phone sign-in goes through Condo when EXPO_PUBLIC_CONDO_URL is set.',

    'picker.title': 'Choose your {hostLocation}',
    'picker.subtitle': 'You belong to more than one. You can switch later from More.',

    'home.greeting': 'Hello, {name}',
    'home.pending': '{count} at the gate',
    'home.pendingOne': '{visitor} is at the gate',
    'home.inviteGuest': 'Invite a guest',
    'home.dailyHelp': '{regularVisitors}',
    'home.parcels': '{deliveries}',
    'home.raiseComplaint': 'Raise a {ticket}',
    'home.latestNotices': 'Latest {notices}',

    'approval.title': 'Someone is at the gate',
    'approval.for': 'For {hostLocation} {location}',
    'approval.approve': 'Approve',
    'approval.deny': 'Deny',
    'approval.leaveAtGate': 'Leave at gate',
    'approval.decided': '{status} by {name}',
    'approval.expiresIn': 'Asking you for {seconds}s more',
    'approval.alreadyDecided': 'This visitor was already handled.',

    'invite.title': 'Invite a guest',
    'invite.name': 'Guest name',
    'invite.phone': 'Guest phone (optional)',
    'invite.oneTime': 'One time',
    'invite.recurring': 'Recurring',
    'invite.date': 'Date',
    'invite.from': 'From',
    'invite.to': 'To',
    'invite.days': 'Days',
    'invite.create': 'Create pass',
    'invite.share': 'Share pass',
    'invite.created': 'Pass ready. Code {code}',

    'visitors.title': '{visits}',
    'visitors.inside': 'Inside now',
    'visitors.history': 'History',
    'visitors.passes': 'Active passes',

    'help.title': '{regularVisitors}',
    'help.add': 'Add',
    'help.alerts': 'Entry alerts',
    'help.attendance': 'Attendance',
    'help.daysPresent': '{count} days this month',

    'parcels.title': '{deliveries}',
    'parcels.waiting': 'Waiting at the gate',
    'parcels.collected': 'Collected',
    'parcels.otp': 'Show this code at the gate',

    'tickets.title': '{tickets}',
    'tickets.new': 'New {ticket}',
    'notices.title': '{notices}',
    'household.title': '{household}',
    'household.invite': 'Invite a member',
    'household.inviteStub': 'Inviting family or tenants needs Condo\'s resident invitation API through the Condo client. Until it is connected, ask your {site} office to add them.',
    'more.switchLocation': 'Switch {hostLocation}',
    'more.signOut': 'Sign out',
    'mock.banner': 'Sample data: set EXPO_PUBLIC_CONDO_URL to load this from Condo.',
}

export type StringKey = keyof typeof en

export function s (key: StringKey, params: Record<string, string | number | undefined | null> = {}): string {
    return fill(en[key], params)
}
