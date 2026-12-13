# Admin screens: backend items needed (for W1 / lead)

The admin pages (`/admin`, `/admin/devices`, `/admin/regular-visitors`, `/admin/hosts`,
`/admin/logs`) use only the generated CRUD API plus the access rules in
`domains/gate/access`. These would make them better or are needed before a pilot:

1. **"Which sites do I administer?"** The site picker lists every Site the user can
   read, and hosts can read their own sites too, so a resident who opens the admin
   pages sees their site and then gets access errors on writes. Add either a
   `Site.isAdministeredByMe: Boolean` virtual field or a `mySites(role: site_admin)`
   query, and the picker will filter on it.
2. **Create a site + first admin.** `Site` create is limited to support/admin users
   (by design), so a new customer needs support to create the Site and a `SiteAdmin`
   row. A small support-only service (`createSiteWithAdmin`) or a seed command would
   remove the manual step.
3. **QR image.** No QR library is installed in the app, so the "Code" dialog shows the
   6-digit access code and the raw QR token only. Adding `qrcode` (MIT) to
   `apps/gate/package.json` lets the dialog draw the QR for printing.
4. **Server-side CSV export (optional).** Exports page through the list query
   100 rows at a time in the browser (capped at 50,000 rows). Fine for a pilot; a
   streamed `/admin/export/<list>.csv` endpoint would be faster for large factories.
5. **Device registration flow.** Admins register a guard phone by typing the
   `deviceId` the guard app shows on its setup screen. If `guardDutyLogin` creates
   `GuardDevice` rows itself, the "Register a phone" button becomes optional; either
   way, `GuardDevice` needs `deletedAt`-aware checks in `guardDutyLogin` so a removed
   phone can't start duty (the page tells admins this is what Remove does).
6. **jsdom for page tests.** The app's jest `main` project uses `testEnvironment: 'jsdom'`,
   which isn't installed. The admin helper specs run with
   `domains/gate/components/admin/jest.config.js` (node + ts-jest) for now:
   `node node_modules/jest/bin/jest.js -c apps/gate/domains/gate/components/admin/jest.config.js`.
7. **Link from the mini-app home.** `pages/index.tsx` should link staff users to `/admin`.
