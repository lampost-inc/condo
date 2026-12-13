# Mobile core (`src/core`) — for both apps

Owner: W4. The Guard app (`src/guard`, W5) builds on these pieces. Navigation is
**React Navigation** (native stack + bottom tabs), not Expo Router: the two store apps
have different root trees chosen at build time by `APP_VARIANT`, which is simpler as
two navigators than as one file-based route tree.

## Variant and config — `config.ts`
- `APP_VARIANT` — `'resident' | 'guard'` (from `app.config.ts`, set with `APP_VARIANT=guard`).
- `GATE_URL` (`EXPO_PUBLIC_GATE_URL`, default `http://localhost:4100/graphql`, the mock server), `GATE_WS_URL` (derived `/ws`).
- `CONDO_URL` (`EXPO_PUBLIC_CONDO_URL`, Condo's `/admin/api`): real Condo sign-in, complaints, notices and Condo push via `packages/condo-client` (see `condo.ts`, `condoLink.ts`). `DEMO_LOGIN` (`EXPO_PUBLIC_DEMO_LOGIN=true`): demo accounts + mock SMS code 000000 against `contracts/mock-server`.
- `NOTIFICATIONS` — channel `gate_approvals`, sound `gate_approval.wav`, iOS category `VISIT_APPROVAL`.
- `PENDING_POLL_MS` — 5 s safety-net poll.

`src/navigation/RootNavigator.tsx` renders `GuardRoot` from `src/guard/index.tsx` when
the variant is `guard`. Export `GuardRoot` (named) from there. The Guard root must
render its own `NavigationContainer`.

## API — `gql/client.ts`, `gql/operations.ts`, `types.ts`
- `types.ts` is the single TypeScript mirror of `contracts/schema.graphql`. Import types from here.
- `useApi()` (from `session.tsx`) returns the shared `GateApi`; every contract operation is a typed method:
  `createVisitRequest`, `cancelVisitRequest`, `verifyPass`, `checkInRegularVisitor`, `checkOutRegularVisitor`,
  `logDelivery`, `markExit`, `insideNow`, `offlineSnapshot`, `hostLocations(siteId, search)`, `hostsForLocation`,
  `visits(filter)`, `visit(id)`, `guardDutyLogin`, `registerPushDevice`, … (see the file).
- Uploads: pass `{ uri, name, type }` (e.g. from expo-image-picker) as the `photo` field; the client sends multipart.
- Errors: `GraphQLError` (has `.code`, e.g. `FORBIDDEN`) and `NetworkError` (no connection → queue offline).
  `errorMessage(err)` gives a user-facing sentence. An `UNAUTHENTICATED` error signs the user out.

## Session — `session.tsx`
- `useSession()` → `{ ready, token, me, activeHost, signIn(authResult), signOut(), setActiveHost(id), refreshMe(), api }`.
- Guard duty login: `const auth = await api.guardDutyLogin({...}); await signIn(auth)`. `me.guardDevice.gate` is the gate.
- Stored in SecureStore under `society.session.<variant>`.
- `useSiteContext()` → `{ site, siteType }` for the active flat (resident) or the guard's site.

## Words — `terms.ts`, `strings.ts`
- `useTerms()` → `{ t, tl, terms, siteType }`; `t('hostLocation')` is "Flat" or "Department". Never hard-code these nouns.
- `fill(template, params)` fills `{placeholders}`; `s('key', params)` returns app copy (English dictionary, ready for more languages).

## Live — `live.tsx`
- `<LiveProvider>` (already in `App.tsx`) connects while signed in and the app is in the foreground; auth message per events.md; exponential back-off reconnect; close 4401 signs out.
- `useLive('visit.updated', e => ...)` — subscribe; `'*'` for all events.
- `useLiveStatus()` → `'idle' | 'connecting' | 'ready' | 'offline'` (show an offline banner when not `ready`).
- `usePolling(fn, ms, enabled)` — the 5 s safety net (pauses in the background).
- `useLiveClient().emit(event)` — inject an event (tests, push taps).

## Push — `push.ts`
- `registerForPush(api, 'guard')` — permission, channels, native FCM/APNs token, `registerPushDevice`. Call after sign-in.
- `usePushResponses({ onDecision, onOpen })` — routes notification taps and action buttons (also the one that launched the app).

## Data loading — `useAsync.ts`
`const { data, error, loading, reload, setData } = useAsync(() => api.insideNow(gateId), [gateId])`.

## UI kit — `ui/index.tsx`, tokens in `theme.ts`
`Screen`, `Card`, `Row`, `Section`, `Text` (variants title/heading/body/bodyStrong/small/label), `Button`
(kinds primary/secondary/danger/success/ghost; sizes md/lg/xl), `TextField`, `Segmented`, `Chip`, `Toggle`,
`Badge` (tones), `Banner`, `Avatar`, `ListRow`, `EmptyState`, `Loading`, `ErrorNote`.
`theme.guard` has the larger Guard sizes (64 px targets, 76 px keypad keys, 32 px titles).
Every interactive component takes `testID`; use `guard.<screen>.<element>` ids.

## Native modules available
expo-camera (QR + photos), expo-image-picker, expo-file-system, expo-secure-store,
expo-notifications, expo-device, expo-constants. Add more with `EXPO_OFFLINE=1 npx expo install <pkg>`
(api.expo.dev is not reachable from the build workspace) and tell W4 in your report.
