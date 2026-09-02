# Tally — Project Specification

> "Money, made quiet." — local-first personal budget & expense tracking app.

---

## Tech Stack

| Concern      | Library                           | Version                          |
| ------------ | --------------------------------- | -------------------------------- |
| Framework    | Expo                              | `^55.0.18`                       |
| React Native | react-native                      | `0.83.6`                         |
| React        | react                             | `19.2.0`                         |
| Navigation   | Expo Router                       | `~55.0.13` (v6, `src/app/` root) |
| Styling      | NativeWind                        | `^5.0.0-preview.3`               |
| CSS Engine   | Tailwind CSS v4                   | `@tailwindcss/postcss`           |
| CSS Interop  | react-native-css                  | `^3.0.7`                         |
| Animations   | react-native-reanimated           | `4.2.1`                          |
| Worklets     | react-native-worklets             | `^0.7.4`                         |
| Gestures     | react-native-gesture-handler      | `~2.30.0`                        |
| Database     | Firestore (@react-native-firebase)| `^24.0.0`                        |
| Auth         | @react-native-firebase/auth       | `^24.0.0`                        |
| State        | Zustand                           | `^5.0.12`                        |
| Charts       | victory-native + react-native-svg | `^41.20.2` / `15.15.3`           |
| Icons        | lucide-react-native               | `^1.12.0`                        |
| Dates        | date-fns                          | `^4.1.0`                         |
| Lists        | @shopify/flash-list               | `2.0.2`                          |
| Haptics      | expo-haptics                      | `~55.0.14`                       |
| Safe area    | react-native-safe-area-context    | `~5.6.2`                         |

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
│   ├── fonts/           # Geist + GeistMono TTF files (7 weights)
│   └── *.png            # App icons, splash
├── src/
│   ├── app/             # Expo Router v6 routes
│   │   ├── _layout.tsx          # Root: fonts, DB init, ThemeProvider
│   │   ├── index.tsx            # Redirect guard (onboarded → tabs, else welcome)
│   │   ├── welcome.tsx          # Splash/landing screen
│   │   ├── onboarding/          # 3-step onboarding flow
│   │   │   ├── name.tsx
│   │   │   ├── currency.tsx
│   │   │   └── sync.tsx
│   │   ├── (tabs)/              # Main app (custom floating tab bar)
│   │   │   ├── _layout.tsx      # Tabs layout — tabBar={() => <TabBar />}
│   │   │   ├── index.tsx        # Dashboard
│   │   │   ├── wallet.tsx       # Activity / Transactions
│   │   │   ├── insights.tsx     # Analytics
│   │   │   └── profile.tsx      # Profile & Settings
│   │   └── (modals)/            # Full-screen sheets
│   │       ├── add-expense.tsx
│   │       ├── search.tsx
│   │       ├── categories/
│   │       │   ├── index.tsx        # Categories list/editor
│   │       │   └── [id]/
│   │       │       └── index.tsx    # Category detail + analytics
│   │       ├── transaction/
│   │       │   └── [id]/
│   │       │       ├── index.tsx    # Transaction detail
│   │       │       └── edit.tsx     # Edit transaction
│   │       └── budget/
│   │           ├── add.tsx          # Create budget
│   │           ├── index.tsx        # Budget list
│   │           └── [id]/
│   │               ├── index.tsx    # Budget detail
│   │               └── edit.tsx     # Edit budget
│   ├── components/
│   │   ├── ui/          # AppSwitch, Button, Card, CatChip, FilterChip,
│   │   │                #   ModalHeader, PageHeader, Progress, SectionHeader, TxRow
│   │   ├── charts/      # BarChart, DonutChart
│   │   ├── layout/      # Screen, TabBar, TabItem, StyledSafeAreaView
│   │   └── icons/       # TallyIcon ("t." logomark)
│   ├── db/
│   │   ├── schema.ts    # Firestore document interfaces (*Doc types)
│   │   ├── client.ts    # Firestore handle + collection ref helpers
│   │   ├── seed.ts      # Default categories for a new account
│   │   └── queries/     # transactions.ts, categories.ts, budgets.ts, users.ts
│   ├── lib/
│   │   ├── tokens.ts    # LIGHT/DARK color tokens + SAMPLE data
│   │   ├── theme.tsx    # ThemeProvider + useTheme()
│   │   ├── format.ts    # Currency, date, time formatters
│   │   ├── cn.ts        # className utility
│   │   ├── enums.ts     # Shared enums
│   │   └── haptics.ts   # Haptic feedback helpers
│   └── stores/
│       └── useAppStore.ts  # Zustand store
├── global.css           # NativeWind v5 CSS + CSS variable token definitions
├── metro.config.js      # withNativewind wrapper
├── babel.config.js      # babel-preset-expo only (no manual reanimated plugin)
├── postcss.config.js    # @tailwindcss/postcss
└── tsconfig.json        # strict, paths: @/* → src/*
```

---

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

- Default: NGN `₦`
- All amounts stored in **full units** (not kobo) as Firestore numbers
- Display: Geist Mono, `letterSpacing: -2`, `fontVariantNumeric: 'tabular-nums'`
- Short format: `₦248.5k`, `₦1.2M` via `formatAmountShort()`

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
users         — id, name, currency, currencySymbol, theme, syncProvider, syncEnabled, onboardingComplete
categories    — id, name, icon (lucide name), color, softColor, type, budgetAmount, sortOrder, isDefault
transactions  — id, type, amount, categoryId, merchant, note, date, time, isRecurring, recurringPeriod, receiptUri
budgets       — id, categoryId, month ("2025-04"), amount, alertThreshold, rollOver
```

`src/db/client.ts` exposes the Firestore handle and the per-user collection
refs. `src/components/sync/DataSyncProvider.tsx` opens `onSnapshot` listeners
for all three collections and pushes results into `useDataStore`; screens read
from that store and never query Firestore directly on render. Default
categories are seeded for a new account from `src/db/seed.ts`.

> Firestore's offline persistence is the local cache — there is no SQLite, no
> drizzle, and no file-based backup/restore in this app.

---

## State Management (`src/stores/useAppStore.ts`)

Zustand store fields:

- `user` / `setUser`
- `theme: 'light' | 'dark' | 'system'` / `setTheme`
- `transactionFilter: 'all' | 'expense' | 'income'` / `setTransactionFilter`
- `insightsPeriod: 'week' | 'month' | 'year' | 'all'` / `setInsightsPeriod`
- `syncEnabled`, `syncProvider`, `lastSynced` + setters

---

## Screens

| Screen                 | Route                             |
| ---------------------- | --------------------------------- |
| Welcome / Splash       | `/welcome`                        |
| Onboarding — Name      | `/onboarding/name`                |
| Onboarding — Currency  | `/onboarding/currency`            |
| Onboarding — Sync      | `/onboarding/sync`                |
| Dashboard              | `/(tabs)/`                        |
| Activity / Wallet      | `/(tabs)/wallet`                  |
| Insights               | `/(tabs)/insights`                |
| Profile                | `/(tabs)/profile`                 |
| Add Expense            | `/(modals)/add-expense`           |
| Search                 | `/(modals)/search`                |
| Categories List/Editor | `/(modals)/categories`            |
| Category Detail        | `/(modals)/categories/[id]`       |
| Transaction Detail     | `/(modals)/transaction/[id]`      |
| Edit Transaction       | `/(modals)/transaction/[id]/edit` |
| Budget List            | `/budget`                         |
| Add Budget             | `/budget/add`                     |
| Budget Detail          | `/budget/[id]`                    |
| Edit Budget            | `/budget/[id]/edit`               |

---

## Module Exports (Barrel Pattern)

Each module folder has an `index.ts` barrel. **Always import from the module path, never from the file path.**

| Module            | Import path           | Exports                                                                                                |
| ----------------- | --------------------- | ------------------------------------------------------------------------------------------------------ |
| UI components     | `@/components/ui`     | AppSwitch, Button, Card, CatChip, FilterChip, ModalHeader, PageHeader, Progress, SectionHeader, TxRow  |
| Chart components  | `@/components/charts` | BarChart, DonutChart                                                                                   |
| Layout components | `@/components/layout` | Screen, StyledSafeAreaView, TabBar, TabItem                                                            |
| Icon components   | `@/components/icons`  | TallyIcon                                                                                              |
| All components    | `@/components`        | re-exports all of the above                                                                            |
| DB queries        | `@/db/queries`        | all query functions + TS types from budgets, categories, transactions, users                           |
| DB (full)         | `@/db`                | db, initDatabase, schema, queries                                                                      |
| Lib utilities     | `@/lib`               | all from format.ts + tokens.ts + cn.ts + enums.ts + haptics.ts; ThemeProvider, useTheme from theme.tsx |
| Store             | `@/stores`            | useAppStore                                                                                            |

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
- **Haptics** — use on FAB press, save transaction, delete confirm, and budget limit alerts.
- **Empty States** — every list must have an empty state (icon + message).
- **Animations** — progress bars animate with `withTiming` on mount (500ms). Modals use `SlideInDown`.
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
