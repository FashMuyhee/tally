# Tally — Project Specification

> "Money, made quiet." — local-first personal budget & expense tracking app.

---

## Tech Stack

| Concern      | Library                            | Version                          |
| ------------ | ---------------------------------- | -------------------------------- |
| Framework    | Expo                               | `^55.0.18`                       |
| React Native | react-native                       | `0.83.6`                         |
| React        | react                              | `19.2.0`                         |
| Navigation   | Expo Router                        | `~55.0.13` (v6, `src/app/` root) |
| Styling      | NativeWind                         | `^5.0.0-preview.3`               |
| CSS Engine   | Tailwind CSS v4                    | `@tailwindcss/postcss`           |
| CSS Interop  | react-native-css                   | `^3.0.7`                         |
| Animations   | react-native-reanimated            | `4.2.1`                          |
| Worklets     | react-native-worklets              | `^0.7.4`                         |
| Gestures     | react-native-gesture-handler       | `~2.30.0`                        |
| Database     | Firestore (@react-native-firebase) | `^24.0.0`                        |
| Auth         | @react-native-firebase/auth        | `^24.0.0`                        |
| State        | Zustand                            | `^5.0.12`                        |
| Charts       | victory-native + react-native-svg  | `^41.20.2` / `15.15.3`           |
| Icons        | lucide-react-native                | `^1.12.0`                        |
| Dates        | date-fns                           | `^4.1.0`                         |
| Lists        | @shopify/flash-list                | `2.0.2`                          |
| Haptics      | expo-haptics                       | `~55.0.14`                       |
| Image picker | expo-image-picker                  | `~55.0.24`                       |
| Image resize | expo-image-manipulator             | `~55.0.21`                       |
| File storage | @react-native-firebase/storage     | `^24.0.0`                        |
| Safe area    | react-native-safe-area-context     | `~5.6.2`                         |

### Critical Build Notes

- **New Architecture is mandatory** — never add `newArchEnabled: false`
- **`lightningcss` pinned to `1.28.2`** in `overrides` — do not change; higher 1.x builds break NativeWind's metro transform
- **`react-native-screens` pinned to `~4.23.0`** — keep it pinned; Fabric `SearchBarNativeComponent` regressions in this line have broken the Metro bundler before
- **No Babel Reanimated plugin** — `babel-preset-expo` handles it automatically; adding it manually causes "duplicate plugin" errors
- **`main` in package.json must be `expo-router/entry`** — not `index.ts`

---

## Project Structure

```
tally/
├── assets/
│   ├── fonts/           # Geist + GeistMono TTF files (7 weights, embedded via expo-font plugin)
│   └── *.png            # App icons, splash
├── plugins/             # withFirebaseFrameworkFix, withProguardRules
├── src/
│   ├── app/             # Expo Router v6 routes
│   │   ├── _layout.tsx          # Root: auth listener, prefs hydration, providers, Toaster
│   │   ├── index.tsx            # Redirect guard (auth → verify → onboarding → tabs)
│   │   ├── welcome.tsx          # Landing screen with the welcome slider
│   │   ├── onboarding/
│   │   │   ├── sign-up.tsx
│   │   │   ├── sign-in.tsx
│   │   │   ├── verify-email.tsx
│   │   │   └── currency.tsx     # Final step — seeds data, sets onboardingComplete
│   │   ├── (tabs)/              # Main app (custom floating tab bar)
│   │   │   ├── _layout.tsx      # Tabs layout — tabBar={() => <TabBar />}
│   │   │   ├── index.tsx        # Dashboard
│   │   │   ├── activity.tsx     # Transactions
│   │   │   ├── insights.tsx     # Analytics
│   │   │   └── profile.tsx      # Profile & Settings
│   │   ├── (modals)/            # Sheet-presented screens
│   │   │   ├── add-transaction.tsx
│   │   │   ├── search.tsx
│   │   │   ├── categories/{index,add,[id]/index,[id]/edit}.tsx
│   │   │   └── transaction/[id]/{index,edit}.tsx
│   │   └── budget/              # Pushed (not modal)
│   │       ├── index.tsx
│   │       ├── add.tsx
│   │       ├── [id].tsx
│   │       └── [id]/edit.tsx
│   ├── components/
│   │   ├── ui/          # AnimatedCurrency, AppSwitch, Button, Card, CatChip,
│   │   │                #   ConfirmSheet, FilterChip, ModalHeader, Money, PageHeader,
│   │   │                #   PressableScale, PrivacyBanner, Progress, SectionHeader,
│   │   │                #   Shimmer, TransactionRow, UpdateBanner
│   │   ├── charts/      # BarChart, DonutChart
│   │   ├── layout/      # Screen, StyledSafeAreaView, TabBar, TabItem
│   │   ├── icons/       # TallyIcon ("t." logomark)
│   │   ├── lock/        # LockProvider, LockScreen (biometric app lock)
│   │   ├── sync/        # DataSyncProvider — Firestore onSnapshot → useDataStore
│   │   └── walkthrough/ # First-run guided tour (see below)
│   ├── features/        # Screen-scoped components + hooks, one folder per domain:
│   │                    #   activity, budget, categories, dashboard, insights,
│   │                    #   onboarding, profile, shared, transaction
│   ├── db/
│   │   ├── schema.ts    # Firestore document interfaces (*Doc types)
│   │   ├── client.ts    # Firestore handle + per-user collection ref helpers
│   │   ├── seed.ts      # Default categories for a new account
│   │   └── queries/     # transactions.ts, categories.ts, budgets.ts, users.ts
│   ├── hooks/           # useBottomSheet
│   ├── lib/
│   │   ├── auth.ts      # Firebase Auth wrappers (modular API) + verification policy
│   │   ├── tokens.ts    # LIGHT/DARK color tokens + SAMPLE seed data
│   │   ├── theme.tsx    # ThemeProvider + useTheme() → { tk, isDark }
│   │   ├── format.ts    # Currency, date, time formatters
│   │   ├── privacy-data.ts # Decoy figures shown in privacy mode
│   │   ├── shake.ts     # useShakeToTogglePrivacy
│   │   ├── updates.ts   # useAppUpdates (expo-updates)
│   │   ├── cn.ts / enums.ts / haptics.ts
│   └── stores/
│       ├── useAppStore.ts   # Session + persisted preferences (SecureStore)
│       └── useDataStore.ts  # Synced Firestore collections + derived selectors
├── global.css           # NativeWind v5 CSS + CSS variable token definitions
├── metro.config.js      # withNativewind wrapper
├── babel.config.js      # babel-preset-expo only (no manual reanimated plugin)
├── postcss.config.js    # @tailwindcss/postcss
└── tsconfig.json        # strict, paths: @/* → src/*
```

## Design System

### App identity

- **Name:** Tally
- **Tagline:** "Money, made quiet."
- **Logo:** 56×56 dark square (`borderRadius: 18`), "t." in white Geist Bold

### Fonts

- UI: **Geist** (Regular, Medium, SemiBold, Bold) — `fontFamily: 'Geist-SemiBold'` etc.
- Numbers/amounts: **Geist** with tabular figures (`style={TABULAR}` from `@/lib`)
  on the Home screen and in every transaction row and day header (Home, Activity,
  Search, budget detail). Other screens still use **Geist Mono** (Regular,
  SemiBold, Bold); new amount UI should follow the Geist + `TABULAR` style.
- All font files live in `assets/fonts/`

### Color Tokens (`src/lib/tokens.ts`)

| Token        | Light                   | Dark                     |
| ------------ | ----------------------- | ------------------------ |
| `bg`         | `#FAFAF7`               | `#0A0A0B`                |
| `surface`    | `#FFFFFF`               | `#141416`                |
| `surface2`   | `#F4F3EE`               | `#1C1C20`                |
| `surface3`   | `#EBEAE3`               | `#26262B`                |
| `border`     | `rgba(20,20,18,0.06)`   | `rgba(255,255,255,0.08)` |
| `border2`    | `rgba(20,20,18,0.10)`   | `rgba(255,255,255,0.14)` |
| `text`       | `#141413`               | `#F5F4EF`                |
| `text2`      | `rgba(20,20,19,0.6)`    | `rgba(245,244,239,0.65)` |
| `text3`      | `rgba(20,20,19,0.4)`    | `rgba(245,244,239,0.4)`  |
| `accent`     | `#C2733B`               | `#E8B27A`                |
| `accentSoft` | `rgba(194,115,59,0.1)`  | `rgba(232,178,122,0.14)` |
| `accentText` | `#FFFFFF`               | `#1A1108`                |
| `pos`        | `#2E8757`               | `#7DD8A8`                |
| `posSoft`    | `rgba(46,135,87,0.08)`  | `rgba(125,216,168,0.12)` |
| `neg`        | `#C84A3D`               | `#F0A19B`                |
| `negSoft`    | `rgba(200,74,61,0.08)`  | `rgba(240,161,155,0.12)` |
| `warn`       | `#A88224`               | `#E8C76B`                |
| `warnSoft`   | `rgba(168,130,36,0.08)` | `rgba(232,199,107,0.12)` |

### Category Colors

Defined in `CAT_COLORS` and `CAT_SOFT_COLORS` in `tokens.ts`:
`catFood` `catTrans` `catShop` `catHome` `catEnt` `catHealth` `catBills` `catOther`

### Currency

- Default: NGN `₦`; the symbol is per-account (`user.currencySymbol`) — never hardcode it
- Changing currency swaps the symbol only, it does not convert amounts
- All amounts stored in **full units** (not kobo) as Firestore numbers
- Display: tabular figures always. `TABULAR` (`{ fontVariant: ['tabular-nums'] }`)
  is a style, not a class — NativeWind drops `font-variant-numeric`, so Tailwind's
  `tabular-nums` never reaches the native text view. Geist ships `tnum`.
- Display figures (the Home balance) use `<AnimatedCurrency>`: symbol in the
  system face (it has ₦), whole units large, fraction small — split by
  `moneyParts()`; minor-unit digits come from `currencyFractionDigits(user.currency)`
- Render with `<Money value={n} short? symbol? />` from `@/components/ui` — see
  Coding Standards for why a raw `` `${symbol}${n}` `` template breaks on ₦ and ₵
- Short format: `248.5k`, `1.2M` via `formatAmountShort()`

---

## Firestore Schema (`src/db/schema.ts`)

All data is namespaced per account under `users/{uid}`:

```
users/{uid}                    — UserDoc
users/{uid}/categories/{id}    — CategoryDoc
users/{uid}/transactions/{id}  — TransactionDoc
users/{uid}/budgets/{id}       — BudgetDoc
users/{uid}/debts/{id}         — DebtDoc
```

Document fields:

```
users         — name, currency, currencySymbol, budgetResetDay, theme,
                onboardingComplete, avatarSeed, createdAt
                (the in-app `User` type is UserDoc & { uid })
categories    — id, name, icon (lucide name), color, softColor, type,
                budgetAmount, sortOrder, isDefault, createdAt
transactions  — id, type, amount, categoryId, merchant, note, date, time,
                isRecurring, recurringPeriod, recurringNextDate,
                recurringSourceId, receipts[], tags[], createdAt
budgets       — id, categoryId, month ("2026-09"), amount, alertThreshold,
                rollOver, repeatMonthly, createdAt
debts         — id, direction ("owed_to_me" | "i_owe"), personName, amount,
                note, dueDate, payments[], archivedPayments[], settledAt,
                reopenedAt, createdAt
```

`src/db/queries/` holds **writes only**. Every read path goes through the
snapshot listeners into `useDataStore` — a screen that needs one transaction,
category or budget looks it up in the store rather than fetching it, so opening
and editing a record costs no network round trip.

`src/db/client.ts` exposes the Firestore handle and the per-user collection
refs. `src/components/sync/DataSyncProvider.tsx` opens `onSnapshot` listeners
for all four collections and pushes results into `useDataStore`; screens read
from that store and never query Firestore directly on render. Default
categories are seeded for a new account from `src/db/seed.ts`.

> Firestore's offline persistence is the local cache — there is no SQLite, no
> drizzle, and no file-based backup/restore in this app.

`transactions.tags` is an array of lowercase labels that cut across
categories (`work`, `reimbursable`). Normalise with `cleanTags()` on every
write — spaces become hyphens, duplicates collapse, and the list is capped at
`MAX_TAGS`. The tag vocabulary is **derived** from the transactions in the
store (`allTags()`), never stored separately, so a tag exists exactly as long
as something carries it. Absent on older documents — read as `tags ?? []`.

The transaction form has **one** free-text description ("What was it for?").
The note is folded behind an "Add a note" affordance and only auto-opens when
a note already exists — it was the field nothing ever displayed, which is why
everything ended up in the merchant instead. Do not put it back beside the
description.

`transactions.items` is the breakdown of an **itemised expense** —
`LineItem { id, name, quantity, amount }`, where `amount` is the line total,
not the unit price. The transaction's own `amount` is always their sum and is
still the only figure budgets, charts and totals read; items are a breakdown,
never a second source of truth. Absent or empty on an ordinary transaction —
read as `tx.items ?? []`. A list saved with no description is named from its
items (`describeItems()` → `Batteries + 2 more`); the edit form treats that
name as blank so it is re-derived rather than frozen.

The add and edit forms switch between `Amount` (numpad) and `Item list` for
expenses (`EntryModeToggle`). The item builder (`ItemListEditor` +
`useItemList`) is keyboard-first: name → Enter → price → Enter, and a line
typed in one go (`Batteries 2 pcs, 3400`) is parsed by `parseItemEntry()` in
`src/lib/items.ts`. Submit handlers read `e.nativeEvent.text`, never state —
Enter can arrive before the last keystroke has rendered.

`transactions.receipts` is an array of at most three `ReceiptImage`
(`{ id, path, url, width, height }`). The files themselves live in **Firebase
Storage** at `receipts/{uid}/{txId}/{id}.jpg` — `path` is what a delete needs,
because a download `url` cannot be turned back into a ref. Documents written
before receipts existed have no such field, so always read it as
`tx.receipts ?? []`. See "Receipt photos" below.

> `categories.budgetAmount` is a denormalised copy that **only the category
> editor writes**. The budget screens write `budgets/{id}` documents. Anything
> showing a category's budget must read this month's budget document and fall
> back to `budgetAmount`, never the other way round.

---

## Auth & Session

- Email/password Firebase Auth. `src/lib/auth.ts` wraps the **modular** API
  (`getAuth`, `reload`, `updateProfile`, `sendEmailVerification`) — do not
  reintroduce the deprecated namespaced `user.reload()` style calls.
- `src/app/index.tsx` is the routing guard: no auth → `/welcome`; unverified and
  not recently skipped → `/onboarding/verify-email`; not onboarded →
  `/onboarding/currency`; otherwise `/(tabs)`.
- Skipping verification is honoured for `VERIFICATION_REPROMPT_MS` (3 days).
- The root layout renders `null` until both auth and persisted prefs are ready,
  so the whole provider tree unmounts and remounts on a cold auth change. Effects
  in providers must tolerate remounting and must not latch one-shot refs.
- Biometric app lock lives in `src/components/lock/`, gated by `appLockEnabled`.
- Shaking the device toggles **privacy mode**, which swaps real figures for the
  decoys in `src/lib/privacy-data.ts`. It is session-only, never persisted.
  The gesture itself is gated by the persisted `shakeToPrivacyEnabled`
  (Profile → Shake for privacy mode); when off, the accelerometer is not
  subscribed at all. Only a real `background` leaves privacy mode — iOS reports
  `inactive` for the Face ID prompt.
- **Reopening a debt** goes through `reopenDebtPatch()`. If repayments already
  cover the amount, clearing `settledAt` alone would leave it settled, so those
  payments move to `archivedPayments` (history, never counted) and the full
  amount is owed again.

## Navigation

- Push with `pushOnce()` from `@/lib`, not `router.push`. It drops a second push
  inside 500ms — a double tap presenting two iOS form sheets is what left the
  stack out of step with the screen.
- The tab bar drives the tab navigator through its `state`/`navigation` props,
  never by pushing tab URLs.
- **Do not turn on `freezeOnBlur`** for the tabs or the root stack. On Android,
  leaving a screen while its Reanimated animations are running (Insights' bars
  and `entering` cards) left the JS thread re-committing the frozen tree
  several times a second until the app was killed — every tap and tab switch
  queued behind it.
- Long lists are virtualised (`FlashList`). Android re-lays-out a tab's whole
  view tree each time it is re-attached, so a `ScrollView` over every
  transaction cost ~1.9s per visit.
- Activity (`ActivityList`) is built for recycling — keep it that way:
  - one flat list of day headers and rows, never one item per day;
  - a row's place in its card (only/first/mid/last) is its item type, with
    fixed classes — a reused cell whose corners or clipping changed stopped
    drawing on Android, leaving blank rows; no `overflow-hidden` on cells;
  - every string is prepared in `toItems`, and rows are a plain `Pressable`
    (no Reanimated wrapper per row).
- Never call `toLocaleString`/`toLocaleDateString` with options in render
  paths — each builds a formatter via Java ICU (~4ms on Android). Use the
  cached formatters in `src/lib/format.ts`.
- Tabs stay `lazy`, but `TabBar` preloads the other three one at a time once
  launch has settled. A tab's first build was 0.5–1.1s of JS at the tap.
- Sheets with a text input inside a `Modal` lift with `useKeyboardLift(padding)`
  from `@/hooks`; React Native's `KeyboardAvoidingView` cannot see the keyboard
  there on Android. Pass the sheet's bottom padding so it is taken back while the
  keyboard is up, and render a `bg-surface` fill below the sheet — the reported
  keyboard height includes iOS 26's floating Done bar.
- A sheet's save button reads its amount through `useCommittedText()`, never the
  `value` prop: a press can beat the last keystroke's change event to JS, and
  `commit()` blurs the field and takes the native text from `onEndEditing`.

---

## Home Screen (`src/app/(tabs)/index.tsx`, `src/features/dashboard/`)

Top to bottom: `BalanceCarousel` and `BudgetProgressCard` as one tight group,
then Coming Up, `TransactionList`, and `TopCategoriesCard`.

- **The carousel is "Net this month", not a balance.** The app has never known
  a bank balance; the figure is this month's income minus spending. Pages: Net
  (with an income/spend split bar), Money in, Money out — each compares against
  the same day last month, clamped to that month's length.
- The card inverts against the app (`bg-text`), so everything on it takes the
  **other** theme's tokens via `useInverseTokens()`.
- **The carousel card is not a tap target.** A pull to refresh that starts on
  it drags the card along under the finger, so the release lands inside it and
  fires `onPress`. Tap-to-advance lives on the dots only.
- A width change must re-snap the scroll offset to the current page, or the
  page renders shifted onto its neighbour.
- `BudgetProgressCard` leads with the outcome (`₦5.1k over` / `₦12k left`). The
  bar scales to `max(spent, limit)` so an overspend is a segment past a notch;
  the track is two-tone (elapsed month darker) and the `Today` marker sits at
  expected-spend-by-today.
- Recent activity is grouped by day inside one card. A day header only shows a
  total when the day has more than one row **and** is not cut off by the list's
  limit — otherwise it would disagree with the same day on Activity.
- Transaction rows, day headers and search totals print money out plain and
  money in with a `+` (in `text-pos`) — one convention in every list.
- Pull to refresh bumps a `replayKey` that replays the count-up and bar fills;
  data is live from the snapshot listeners, so there is nothing to fetch.
- Motion runs on the UI thread (translate/opacity only; bars use a
  translate-clip `useWipeIn`, not width) and every animation checks
  `useReducedMotion()`.

---

## First-run Walkthrough (`src/components/walkthrough/`)

A guided tour that runs once per account after onboarding completes.

- Steps are declared in `steps.ts`. Each step names a `targetId`.
- Screens wrap the element a step describes in `<WalkthroughTarget id="…">`;
  the provider measures the registered view when that step becomes active.
  **Do not go back to hardcoded screen fractions** — the `spotlight` field is
  only a fallback for when a target has not mounted.
- Seen state is `walkthroughSeenUids` (per account), not a device-wide boolean.
- Profile → Replay walkthrough clears the mark to run it again.

---

## Recurrence (`src/lib/recurrence.ts`, `src/lib/materialise.ts`)

Two things repeat on their own, and both are driven by `RecurrenceSync` in
`src/components/sync/` — a headless component that runs on launch and on every
foreground, once the store has transactions and budgets.

**Recurring transactions.** The transaction the user created is the _template_
(`isRecurring`, `recurringPeriod`, `recurringNextDate`). Everything the
materialiser generates is an ordinary transaction carrying `recurringSourceId`,
with `isRecurring: false` — so a generated row never spawns a series of its own,
and deleting one does not stop the series. Receipts are not copied onto
occurrences; they belong to the original purchase.

**Repeating budgets.** A budget with `repeatMonthly` is recreated for each month
it has missed, from the **newest** budget in that category — so editing this
month's amount is what next month inherits.

> **Both materialisers must stay idempotent.** Their ids are derived from the
> template and the date (`occurrenceId`, `repeatedBudgetId`), so two devices
> catching up at once write the _same_ document rather than a duplicate. Never
> switch these to `Date.now()` ids.

Catch-up is bounded — `MAX_CATCH_UP` occurrences and 24 months per run. A long
dormant series is picked up over successive launches rather than writing
hundreds of documents at once.

## Forecasting (`src/lib/forecast.ts`, `src/lib/budgets.ts`)

Two different things are called a forecast, and they work differently.

`forecastUpcoming()` walks the **recurring** machinery forward — same period
stepping and anchor-day handling as the materialiser, so the dashboard's
"Coming Up" and the ledger can never disagree. It writes nothing; ids match
what the materialiser will eventually write. A dormant series whose
`recurringNextDate` sits in the past is stepped over rather than filling the
window with dates that have already gone.

`projectBudgetSpend()` answers "where is this category heading". Never
extrapolate a flat daily average over the month — that treats every naira as
though it repeats, and one ₦100k rent payment projects a ₦3M month. It splits
the three parts: what is **spent** (known), what is **committed** (recurring,
counted not guessed — and occurrences already materialised are held out of the
rate so they are not counted twice), and a **run rate** for ordinary spending,
with any single transaction worth more than half the ordinary total treated as
the one-off it is. Withheld entirely for the first days of a month, when there
is not enough behind it to mean anything.

Days remaining **count today** everywhere — you can still spend in it, and the
budget resets on the 1st, not on the last day of the month.

## Budget Maths (`src/lib/budgets.ts`)

**Rollover is derived at read time, never stored.** `effectiveBudget()` returns
`{ base, rollover, total }`; every progress figure in the app measures against
`total`, not `amount`. Editing a transaction in a past month has to change what
carries forward, and a stored figure would go stale the moment it did.

Rollover compounds back through the chain (capped at 12 months) but only carries
**leftovers** — an overspend does not become next month's debt, because the
toggle promises to "carry unspent amount" and nothing more.

`budgetAlertFor()` is called straight after a transaction is written, before the
snapshot listener has caught up, so the saved amount is applied by hand and the
edited row's previous amount is taken back out. When it fires, its toast
_replaces_ the "saved" toast rather than stacking on top of it.

## Receipt Photos (`src/lib/receipts.ts`)

Up to **three** photos can be attached to a transaction, from the camera or the
photo library, on both the add and edit forms.

- **Compression happens at pick time, not save time.** Every image is resized to
  1600px on its long edge and re-encoded as JPEG at quality 0.6 — a ~4MB camera
  shot lands around 150–250KB. The thumbnail the user sees is already the exact
  file that will be uploaded.
- **Order of writes matters.** On _add_, the transaction document is written
  first (a Firestore write is offline-first and instant) and the photos upload
  after, so a failed upload never costs the user the transaction. On _edit_, new
  photos upload **before** the document is updated — a document must never name
  a Storage object that does not exist — and removed photos are deleted from
  Storage only **after** the document has stopped pointing at them.
- **Deletes are best effort.** Deleting a transaction, or resetting all data,
  fires `deleteReceiptFiles` and ignores failures; an orphaned object costs
  fractions of a cent, a delete that appears to fail costs trust.
- Rules live in `storage.rules` (owner-only, `image/*`, 8MB ceiling).
- The permission strings are set by the `expo-image-picker` config plugin in
  `app.config.ts`; microphone is explicitly disabled so it does not appear on
  the store listing.

## State Management

`src/stores/useAppStore.ts` — session + preferences, persisted to SecureStore
under `tally_preferences` (bump `version` and extend `migrate` when changing the
persisted shape):

- `authUser`, `emailVerified`, `authReady` — session only, not persisted
- `user` (Firestore profile), `theme`, `hapticsEnabled`, `hideBalances`
- `appLockEnabled`, `verificationSkippedAt`, `walkthroughSeenUids`, `shakeToPrivacyEnabled`
- `recentSearches` + `addRecentSearch` / `clearRecentSearches`
- `transactionFilter`, `privacyMode`

`src/stores/useDataStore.ts` — transactions, categories, budgets and debts mirrored
from Firestore by `DataSyncProvider`, plus memoised joined selectors
(`useJoinedTransactions`).

**Gate a screen's skeleton on the collection it actually reads.** `loaded` holds
one flag per collection (`loaded.transactions`, `loaded.categories`,
`loaded.budgets`, `loaded.debts`); the app-wide `isLoaded` is only their
conjunction. Reaching
for `isLoaded` makes Categories wait on transactions and budgets it never
touches, which is what made every screen in the app feel like it was loading.
Where the record is already in the store, gate on **both** — `loading:
!loaded.transactions && !tx` — so an open row never flashes a skeleton.

---

## Screens

| Screen                | Route                             |
| --------------------- | --------------------------------- |
| Welcome / Landing     | `/welcome`                        |
| Sign up               | `/onboarding/sign-up`             |
| Sign in               | `/onboarding/sign-in`             |
| Verify email          | `/onboarding/verify-email`        |
| Onboarding — Currency | `/onboarding/currency`            |
| Dashboard             | `/(tabs)/`                        |
| Activity              | `/(tabs)/activity`                |
| Insights              | `/(tabs)/insights`                |
| Profile               | `/(tabs)/profile`                 |
| Add Transaction       | `/(modals)/add-transaction`       |
| Search                | `/(modals)/search`                |
| Categories List       | `/(modals)/categories`            |
| Add Category          | `/(modals)/categories/add`        |
| Category Detail       | `/(modals)/categories/[id]`       |
| Edit Category         | `/(modals)/categories/[id]/edit`  |
| Transaction Detail    | `/(modals)/transaction/[id]`      |
| Edit Transaction      | `/(modals)/transaction/[id]/edit` |
| Budget List           | `/budget`                         |
| Add Budget            | `/budget/add`                     |
| Budget Detail         | `/budget/[id]`                    |
| Edit Budget           | `/budget/[id]/edit`               |
| Debts                 | `/debts`                          |
| Add Debt              | `/debts/add`                      |
| Debt Detail           | `/debts/[id]`                     |

---

## Module Exports (Barrel Pattern)

Each module folder has an `index.ts` barrel. **Always import from the module path, never from the file path.**

| Module            | Import path                                      | Exports                                                                                                                                                                                                                                               |
| ----------------- | ------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| UI components     | `@/components/ui`                                | AnimatedCurrency, AppSwitch, Button, Card, CatChip, ConfirmSheet, FilterChip, ModalHeader, Money, PageHeader, PressableScale, PrivacyBanner, Progress, SectionHeader, Shimmer\*, TransactionRow, UpdateBanner                                         |
| Chart components  | `@/components/charts`                            | BarChart, DonutChart                                                                                                                                                                                                                                  |
| Layout components | `@/components/layout`                            | Screen, StyledSafeAreaView, TabBar, TabItem, useTabBarInset                                                                                                                                                                                           |
| Icon components   | `@/components/icons`                             | TallyIcon                                                                                                                                                                                                                                             |
| Walkthrough       | `@/components/walkthrough`                       | WalkthroughProvider, WalkthroughTarget, useWalkthrough                                                                                                                                                                                                |
| All components    | `@/components`                                   | re-exports ui, charts, layout, icons, walkthrough, lock                                                                                                                                                                                               |
| Feature modules   | `@/features/<domain>/components` and `.../hooks` | per-domain barrels (activity, budget, categories, dashboard, insights, onboarding, profile, shared, transaction)                                                                                                                                      |
| DB queries        | `@/db/queries`                                   | all query functions + TS types from budgets, categories, transactions, users                                                                                                                                                                          |
| Lib utilities     | `@/lib`                                          | format (incl. moneyParts, currencyFractionDigits), tokens, typography (TABULAR), cn, enums, haptics; ThemeProvider/useTheme; auth wrappers; useAppUpdates; useShakeToTogglePrivacy; receipts; recurrence; budgets; materialise; forecast; tags; debts; pushOnce |
| Stores            | `@/stores`                                       | useAppStore, useDataStore (+ selectors)                                                                                                                                                                                                               |

**Rules:**

- `import { Card, TransactionRow } from '@/components/ui'` ✓
- `import { Card } from '@/components/ui/Card'` ✗ — never import from the file directly
- Combine all imports from the same barrel into one destructured statement

---

## Coding Standards

- **TypeScript strict mode** everywhere
- **Strict Utility-First Styling** — use Tailwind (NativeWind v5) classes exclusively for layout, spacing, and typography. No `StyleSheet.create()`.
- **Style Props Restriction** — Inline `style` props are reserved ONLY for dynamic values (animations, database-driven colors, or specific reanimated shared values).
- **Design Tokens** — use the CSS variable system defined in `global.css` (e.g., `bg-bg`, `text-text3`, `border-border2`). Avoid manual `useTheme().tk` lookups for styling.
- **Typography** — always use `font-geist-*` or `font-geist-mono-*` classes; add `style={TABULAR}` to any amount set in Geist. Standardize text colors using `text-text`, `text-text2`, or `text-text3`.
- **Money is rendered with `<Money>` inside a `<Text>`, and `formatMoney()` in
  plain strings (toasts, labels, exports) — never a raw template string.** Geist and Geist Mono ship **no glyph for ₦ (U+20A6) or ₵ (U+20B5)**; the substituted glyph is laid out with a zero advance and prints on top of the next digit. `<Money>` inserts a no-break space for exactly those symbols and defaults the symbol to the signed-in account's, so amounts never hardcode ₦.
- **Icon colours do not honour `dark:` class variants** in `lucide-nativewind`. On surfaces that invert (e.g. the balance card), pass an explicit `color` derived from `useTheme().isDark`.
- **Haptics** — use on FAB press, save transaction, delete confirm, and budget limit alerts.
- **Empty States** — every list must have an empty state (icon + message). Zero-value rows are not an empty state.
- **Destructive actions** confirm via `ConfirmSheet` before running.
- **Animations** — progress bars animate with `withTiming` on mount (500ms). Modals use `SlideInDown`.
- **Hooks are never called inside `.map()`** — extract a child component that owns its own hooks.
- **No Comments** — unless the WHY is non-obvious.
- **File Naming** — component files: `PascalCase.tsx`; route files: `kebab-case.tsx` or `[id].tsx`.

---

## Running the Project

```bash
npx expo start          # Expo Go / development server
npx expo run:ios        # Native iOS build
npx expo run:android    # Native Android build
```

> **Note:** New Architecture is mandatory in SDK 55. Use a dev build (not Expo Go) for full feature support.
