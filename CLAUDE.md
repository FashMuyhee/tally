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
│   │   ├── ui/          # AppSwitch, Button, Card, CatChip, ConfirmSheet, FilterChip,
│   │   │                #   ModalHeader, Money, PageHeader, PrivacyBanner, Progress,
│   │   │                #   SectionHeader, Shimmer, TxRow, UpdateBanner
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
- Numbers/amounts: **Geist Mono** (Regular, SemiBold, Bold) — always used for currency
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
- Display: Geist Mono, tight tracking, `fontVariantNumeric: 'tabular-nums'`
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
```

Document fields:

```
users         — name, currency, currencySymbol, budgetResetDay, theme,
                onboardingComplete, avatarSeed, createdAt
                (the in-app `User` type is UserDoc & { uid })
categories    — id, name, icon (lucide name), color, softColor, type,
                budgetAmount, sortOrder, isDefault, createdAt
transactions  — id, type, amount, categoryId, merchant, note, date, time,
                isRecurring, recurringPeriod, receiptUri, createdAt
budgets       — id, categoryId, month ("2026-09"), amount, alertThreshold,
                rollOver, createdAt
```

`src/db/queries/` holds **writes only**. Every read path goes through the
snapshot listeners into `useDataStore` — a screen that needs one transaction,
category or budget looks it up in the store rather than fetching it, so opening
and editing a record costs no network round trip.

`src/db/client.ts` exposes the Firestore handle and the per-user collection
refs. `src/components/sync/DataSyncProvider.tsx` opens `onSnapshot` listeners
for all three collections and pushes results into `useDataStore`; screens read
from that store and never query Firestore directly on render. Default
categories are seeded for a new account from `src/db/seed.ts`.

> Firestore's offline persistence is the local cache — there is no SQLite, no
> drizzle, and no file-based backup/restore in this app.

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

## State Management

`src/stores/useAppStore.ts` — session + preferences, persisted to SecureStore
under `tally_preferences` (bump `version` and extend `migrate` when changing the
persisted shape):

- `authUser`, `emailVerified`, `authReady` — session only, not persisted
- `user` (Firestore profile), `theme`, `hapticsEnabled`, `hideBalances`
- `appLockEnabled`, `verificationSkippedAt`, `walkthroughSeenUids`
- `recentSearches` + `addRecentSearch` / `clearRecentSearches`
- `transactionFilter`, `privacyMode`

`src/stores/useDataStore.ts` — transactions, categories and budgets mirrored
from Firestore by `DataSyncProvider`, plus memoised joined selectors
(`useJoinedTransactions`).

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

---

## Module Exports (Barrel Pattern)

Each module folder has an `index.ts` barrel. **Always import from the module path, never from the file path.**

| Module            | Import path                                      | Exports                                                                                                                                                            |
| ----------------- | ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| UI components     | `@/components/ui`                                | AppSwitch, Button, Card, CatChip, ConfirmSheet, FilterChip, ModalHeader, Money, PageHeader, PrivacyBanner, Progress, SectionHeader, Shimmer\*, TxRow, UpdateBanner |
| Chart components  | `@/components/charts`                            | BarChart, DonutChart                                                                                                                                               |
| Layout components | `@/components/layout`                            | Screen, StyledSafeAreaView, TabBar, TabItem                                                                                                                        |
| Icon components   | `@/components/icons`                             | TallyIcon                                                                                                                                                          |
| Walkthrough       | `@/components/walkthrough`                       | WalkthroughProvider, WalkthroughTarget, useWalkthrough                                                                                                             |
| All components    | `@/components`                                   | re-exports ui, charts, layout, icons, walkthrough, lock                                                                                                            |
| Feature modules   | `@/features/<domain>/components` and `.../hooks` | per-domain barrels (activity, budget, categories, dashboard, insights, onboarding, profile, shared, transaction)                                                   |
| DB queries        | `@/db/queries`                                   | all query functions + TS types from budgets, categories, transactions, users                                                                                       |
| Lib utilities     | `@/lib`                                          | format, tokens, cn, enums, haptics; ThemeProvider/useTheme; auth wrappers; useAppUpdates; useShakeToTogglePrivacy                                                  |
| Stores            | `@/stores`                                       | useAppStore, useDataStore (+ selectors)                                                                                                                            |

**Rules:**

- `import { Card, TxRow } from '@/components/ui'` ✓
- `import { Card } from '@/components/ui/Card'` ✗ — never import from the file directly
- Combine all imports from the same barrel into one destructured statement

---

## Coding Standards

- **TypeScript strict mode** everywhere
- **Strict Utility-First Styling** — use Tailwind (NativeWind v5) classes exclusively for layout, spacing, and typography. No `StyleSheet.create()`.
- **Style Props Restriction** — Inline `style` props are reserved ONLY for dynamic values (animations, database-driven colors, or specific reanimated shared values).
- **Design Tokens** — use the CSS variable system defined in `global.css` (e.g., `bg-bg`, `text-text3`, `border-border2`). Avoid manual `useTheme().tk` lookups for styling.
- **Typography** — always use `font-geist-*` or `font-geist-mono-*` classes. Standardize text colors using `text-text`, `text-text2`, or `text-text3`.
- **Money is rendered with `<Money>`, never a raw template string.** Geist and Geist Mono ship **no glyph for ₦ (U+20A6) or ₵ (U+20B5)**; the substituted glyph is laid out with a zero advance and prints on top of the next digit. `<Money>` inserts a no-break space for exactly those symbols and defaults the symbol to the signed-in account's, so amounts never hardcode ₦.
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
