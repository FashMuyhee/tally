# Tally — Session Handover

**Date:** 2026-09-02 · **Branch:** `dev` · **Base at session start:** `5f1fc1b`

This session was a hands-on audit: the app was driven on an iOS simulator
(iPhone 17 Pro, iOS 26.2) screen by screen, defects were reproduced visually,
fixed, and re-verified on device. Everything below is committed.

---

## 1. What shipped

Four commits, all typechecking clean, all verified running on the simulator.

| Commit    | Subject                                                                          |
| --------- | -------------------------------------------------------------------------------- |
| `ea5e4a0` | `fix(walkthrough)` — start the tour after registration, spotlight real elements  |
| `21823d3` | `fix(currency)` — stop the naira symbol printing on top of the first digit       |
| `89094dc` | `fix(ui)` — unblock the save button, correct empty states and stale budget reads |
| `486dc63` | `fix(app)` — replace fake data and dead controls, tighten rough edges            |

### 1.1 The walkthrough bug (the original reported issue)

**Symptom:** the guided tour never appeared right after registering, but did
appear after signing out and back in with the same new account.

**Two causes, both fixed:**

1. `WalkthroughProvider` armed a 600 ms timer, latched a `startedRef`, and
   returned `clearTimeout` as its effect cleanup. Any dependency change inside
   that 600 ms window killed the timer, and the latched ref then refused to
   schedule another — suppressing the tour for the rest of the session. That
   window is exactly where registration lands: `onboarding/currency.tsx` writes
   the completed profile, and the auth listener in `app/_layout.tsx` can land a
   staler Firestore read on top of it a moment later. Signing in never hit this
   because the provider mounts with the profile _already_ complete.
   → The effect now re-arms on every dependency change instead of latching.
2. `walkthroughSeen` was a single device-wide boolean, so a second account
   created on the same device would never see the tour.
   → Now `walkthroughSeenUids: string[]`, keyed per account, with a zustand
   persist `version: 1` + `migrate` so existing users are not shown it again.

Also hardened: the auth listener in `app/_layout.tsx` no longer replaces a
complete profile with a staler read for the same uid.

**Bonus defect found while verifying:** spotlight regions were hardcoded screen
fractions and consistently framed the wrong area (the "Balance" step covered the
header and clipped the card). Replaced with a measurement system:

- `src/components/walkthrough/registry.ts` — context + `measureTarget()`
- `src/components/walkthrough/WalkthroughTarget.tsx` — screens wrap the element
- Steps carry `targetId`; `spotlight` fractions remain only as a fallback
- Tooltips are now clamped inside the screen

All 8 spotlights were verified landing correctly on device.
Profile → **Replay walkthrough** was added (there was no way to see it again).

### 1.2 The currency rendering bug

Neither **Geist** nor **Geist Mono** ships a glyph for **₦ (U+20A6)** or
**₵ (U+20B5)**. iOS draws a substituted glyph but lays it out with the missing
character's **zero advance**, so the symbol printed on top of the first digit —
every amount in the app read as struck through.

Fixed with `src/components/ui/Money.tsx`, which:

- inserts a no-break space (present in both faces) for exactly the symbols the
  bundled fonts lack — `$`, `£`, `€` are untouched;
- defaults the symbol to the signed-in account's `currencySymbol`;
- puts the sign ahead of the symbol (`-₦500`, not `₦-500`).

~17 call sites were converted. Roughly fifteen of them had been calling
`formatAmount`/`formatAmountShort` with **no symbol argument**, hardcoding the
naira — a USD or GBP user saw naira on add-transaction, the budget hero and
presets, the budget ring and stats, and every category row. Verified by
switching the account to USD and back.

> Two failed attempts are worth knowing about so they are not repeated:
> negative `letterSpacing` was **not** the cause, and a nested `<Text>` with an
> overriding `fontFamily`/`letterSpacing` does **not** fix the advance — RN
> flattens it into one paragraph run.

### 1.3 Everything else fixed

- **Add-transaction was a dead end** once the merchant field had focus: its
  "next" key had no handler, tapping outside did not dismiss the keyboard, and
  the save button sat behind the keyboard. The form could not be submitted.
- **Dashboard with no budget** showed the month's spend as a negative
  "remaining", "of ₦0 remaining", "0% used" and "✓ On track" simultaneously.
- **Top Categories** listed every seeded category at zero, so a brand-new
  account looked like it already had activity.
- **Categories list** read `cat.budgetAmount` (a denormalised copy only the
  category editor writes), so a budget created on the budget screen still
  showed "No budget".
- **Reset all data** built one Firestore write batch; the 500-op cap meant a
  large account failed the whole reset into a generic error toast.
- **Search recents** were hardcoded (`Bolt, Netflix, Shoprite, IKEDC, Uber`).
  Now real, persisted per account, capped at 8, recorded only once a term has
  matched, clearable, with a proper empty state.
- **Search 7d/30d/All chips** were rendered but never applied. They filter now.
- **"Payment: Cash"** on transaction detail was hardcoded with no such schema
  field. Removed.
- **Profile "Help & FAQ" / "What's new"** were chevron rows with no handler.
  Replaced with the real app version.
- **Deleting a transaction** left the detail screen up (dismiss raced the sheet).
- **Budget presets** were a fixed naira ladder; now scale to the account
  currency (`src/features/budget/constants.ts`). The **edit** screen was
  presets-only — a non-round budget could not be changed at all; both screens
  now share an editable `BudgetAmountHero`.
- **Deleting a budget** took no confirmation while deleting a transaction did.
- **Verify-email** polled Firebase every 5 s indefinitely; now stops after 2 min
  and re-checks on foreground.
- **Toasts** landed on screen titles and a modal's close button (offset 112).
- **Auth** moved off the deprecated namespaced RNFirebase API to modular.
- **Balance-card eye toggle** was drawn white-on-white in dark mode —
  `lucide-nativewind` does **not** resolve `dark:` variants for icon colour.
- **WelcomeSlider** called `useSharedValue` / `useAnimatedStyle` inside `.map()`.
- **`CLAUDE.md`** rewritten — it documented routes, a store shape and a
  component inventory that no longer existed, and had no auth, lock,
  walkthrough, privacy or `src/features/` layer.

---

## 2. What is left to do

Ordered. **P1 is a live bug, P2 is unverified work already committed, P3 is
latent or cosmetic.** Items marked _decision_ need the owner, not an agent.

### P0 — Ask the user first

**The user has a new UI issue to raise.** They said, verbatim, that there is
"a very good UI issue that we just noticed" they wanted to discuss _after_ this
batch of fixes. It has never been described. **Ask before starting anything
below** — it may reorder the rest. Do not guess at what it is.

### ~~P1 — Live bug, reproducible~~ — FIXED

**`useAddTransaction` hardcoded the default category.** Fixed: the selection is
now derived from live `useDataStore` categories rather than stored, and both the
add and edit hooks refuse to write a category that no longer exists.
`useEditTransaction` carried the same hardcoded `'cat_food'` and was fixed with
it. See §5.

### P2 — Committed but never verified on device

**The dark splash fix.** The `expo-splash-screen` plugin block in
`app.config.ts` is config-only and cannot take effect over Metro fast-refresh,
so it was never seen working.

```bash
npx expo prebuild -p ios --clean && npx expo run:ios
```

Confirm a dark-mode cold launch no longer flashes the light `#FAFAF7`
background. Note `ios/` had no generated project at session start (only Pods),
and project memory records that `expo run:ios` has failed at the launch step
after a successful build before, and that `LANG` must be UTF-8 for pods.

### P3 — Latent, cosmetic or cleanup

- **`useCreateBudget` / `useEditBudget` effect dependencies.** Both bail on
  `if (!authUser) return` inside a `useEffect` that omits `authUser` from its
  deps, and `useCreateBudget` leaves `loading` true on that path — so it would
  spin forever rather than recover. **This is latent, not live:** `_layout.tsx`
  calls `setAuthUser` before flipping `authReady`, and the tree does not render
  until `authReady`, so `authUser` is always set by the time these mount. Worth
  fixing for robustness, and both should read the synced `useDataStore` rather
  than one-shot `getCategories` / `getBudgets` like the rest of the app does.
- **`src/db/index.ts` duplicate export.** `export * from './schema'` and
  `export * from './queries'` both surface `TransactionWithCategory`
  (`transactions.ts:52` re-exports it). Harmless, flagged by `import/export`
  lint. Pre-existing.
- **Pre-existing prettier errors** in files this session did not touch:
  `components/sync/DataSyncProvider.tsx`, `components/ui/Shimmer.tsx`,
  `features/categories/hooks/useCategoryDetail.ts`,
  `features/profile/components/SettingsRow.tsx`,
  `features/transaction/hooks/useTransactions.ts`. Formatting only —
  `npx prettier --write` on those files clears them.

### Decisions — owner, not agent

- **Splash artwork.** `assets/splash-icon.png` is a 200×200 orange
  pillar/"TTT" mark that does not match the documented Tally identity ("t." in
  a dark rounded square). It is also too small for a 3× device. **Do not invent
  a logo.**
- **`saved` on the dashboard** is "amount moved into the `cat_savings`
  category", not `income − spent`, while sitting in a row labelled
  INCOME / SPENT / SAVED. Defensible, but it reads as net savings.

### Do not change

**The Insights bar chart seeds a tooltip on mount** from the `active` datum.
This was investigated and is **intentional**, not a bug. It looks like a stuck
tooltip on an empty account; leave it alone.

---

## 3. How to run and verify

Metro and an iOS simulator were left running in this session.

```bash
npx expo start --dev-client --port 8081
```

Launch the installed dev build on the booted simulator with:

```bash
xcrun simctl openurl booted "tally://expo-development-client/?url=http%3A%2F%2Flocalhost%3A8081"
```

Bundle id `com.tally.app`. The simulator is driven through the **argent** MCP
tools (`list-devices`, `describe`, `gesture-tap`, `run-sequence`,
`await-ui-element`). Always call `describe` before tapping — never derive
coordinates from a screenshot. An argent update is available (0.15.0 → 0.23.0).

Checks before committing:

```bash
npx tsc --noEmit -p tsconfig.json
npx eslint src
npx prettier --check src
```

### Test account

The simulator is signed in as **demo@gmail.com** (unverified — the verification
screen is skippable via "Skip for now"). Any transactions or budgets created
while testing were deleted again; the account was left with no transactions, no
budgets, 9 categories, currency NGN. Please leave it that way.

---

## 4. Conventions worth carrying forward

- Conventional Commits with a scope; bodies explain the _why_ and the symptom,
  not a list of files.
- Never hardcode a currency symbol — render amounts with `<Money>`.
- Never call hooks inside `.map()` — extract a child component.
- Icon colours ignore `dark:`; pass explicit `color` from `useTheme().isDark`
  on surfaces that invert.
- Walkthrough spotlights are measured, never fractions.
- Bump `version` and extend `migrate` in `useAppStore` when the persisted shape
  changes.

---

## 5. Follow-up session — P1

`fix(transaction)`: the default category is no longer a hardcoded `'cat_food'` /
`'cat_income'`.

- `useAddTransaction` now keeps only what the user *picked* (`pickedCat`, null
  until they tap) and **derives** `selectedCat` from the live category list:
  the pick if it is still present for the active type, else that type's first
  category, else null. A stored id can go stale under an open form now that
  default categories are deletable; a derived one cannot.
- Saving with no resolvable category is refused ("Pick a category before
  saving") instead of writing a dangling `categoryId`.
- `useEditTransaction` had the identical defect and was worse: it coerced a
  deleted category to `'cat_food'` on load, so opening and saving a transaction
  silently **reassigned** it. It now initialises from the transaction's own
  `categoryId` (nullable) and validates against the synced categories on save.
- `DataSyncProvider` now reads categories with `orderBy('sortOrder')`. Without
  it the category chips were in arbitrary Firestore document order, so "the
  type's first category" was not the one the user sees first.
- `CategoryGrid`'s `selectedId` widened to `string | null`.

Verified on the simulator (iPhone 17 Pro, demo@gmail.com): the expense default
lands on Groceries; switching to Income drops the stale expense pick and
resolves to the income category — the same guard a deleted category hits;
switching back resets to the type default. A ₦50 test expense saved with a live
`categoryId`, edited, and was deleted again — the account is back to no
transactions, no budgets, 9 categories, NGN.

Not reproduced on device: deleting a seeded default category, because restoring
it identically is not possible and the account was to be left as found. The
derivation covers it — `pickedCat` starts null on every mount, so the default is
always resolved from live data.
