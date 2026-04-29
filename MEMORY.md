# Tally — Chat Memory

Chronological log of decisions, fixes, and context from each session.
Most recent entries at the top.

---

## Session 5 — 2026-04-29

### Tailwind CSS Migration (complete)

Refactored the entire UI layer to strictly use utility-first Tailwind classes (NativeWind v5). All screens and core components now follow a standardized styling architecture.

#### Key Refactors

| Module         | Changes                                                                                                                             |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| **Screens**    | All 16 screens (Dashboard, Wallet, Insights, Profile, Onboarding flow, all Modals) migrated from inline styles to Tailwind classes. |
| **Components** | All 16 core UI atoms and layout wrappers standardized with utility classes.                                                         |
| **Charts**     | BarChart and DonutChart now use Tailwind classes for structural elements and CSS variables for theme colors.                        |
| **Typography** | Enforced `font-geist-*` and `font-geist-mono-*` classes project-wide.                                                               |

#### Architectural Decisions

- **Strict Utility-First**: Standardized on `className` for all layout, spacing, and typography. `style` props are now reserved strictly for dynamic values (animations, reanimated shared values).
- **StyleSheet Removal**: Eliminated almost all `StyleSheet.create` blocks from the codebase.
- **Theme Standard**: Moved away from `useTheme().tk` lookups for styling. Now uses global CSS variables (e.g., `bg-bg`, `text-text3`) defined in `global.css`.

---

## Session 4 — 2026-04-29

### Barrel export refactor (complete)

All imports across the codebase now use module-level barrel paths. Deep file imports (`../../components/ui/Card`) are gone.

#### Barrel index files created

| File                             | Exports                                                                                       |
| -------------------------------- | --------------------------------------------------------------------------------------------- |
| `src/components/ui/index.ts`     | Card, CatChip, TxRow, Progress, Toggle, FilterChip, SectionHeader, AmountDisplay, SettingsRow |
| `src/components/charts/index.ts` | BarChart, DonutChart                                                                          |
| `src/components/layout/index.ts` | Screen, TabBar, StepShell                                                                     |
| `src/components/icons/index.ts`  | TallyIcon                                                                                     |
| `src/components/index.ts`        | re-exports all 4 submodule barrels                                                            |
| `src/db/queries/index.ts`        | all query functions + types                                                                   |
| `src/db/index.ts`                | db, initDatabase, schema, queries                                                             |
| `src/lib/index.ts`               | format + tokens exports; ThemeProvider, useTheme                                              |
| `src/stores/index.ts`            | useAppStore                                                                                   |

#### Rule added to CLAUDE.md

Import only from module barrel paths. Multiple imports from the same barrel must be merged into one destructured statement.

---

## Session 3 — 2026-04-29

### Dependency cleanup & SDK 55 upgrade

- `package.json` had been reverted to Expo 49 / RN 0.72 / Expo Router v2 (unknown cause)
- Rewrote `package.json` from scratch with correct SDK 55 pinned versions
- Full `rm -rf node_modules && npm install --legacy-peer-deps` to get a clean tree

### Bugs fixed during clean install

| Bug                                                                               | Fix                                                                                   |
| --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| `react-native-screens@4.23.0` — Fabric `SearchBarNativeComponent` prop type crash | Pinned to `~4.10.0`                                                                   |
| `lightningcss@1.32.0` — CSS deserialization crash in NativeWind metro transform   | Pinned override to exact `1.28.2` (not `1.x.x` which still resolves to a broken 1.3x) |
| `babel-preset-expo` not found                                                     | Added as explicit dependency `^12.0.0`                                                |
| `expo-linking` not found                                                          | Added as explicit dependency `~55.0.14`                                               |

### Final confirmed SDK 55 versions

```
expo@55.0.18
expo-router@55.0.13
react@19.2.0  (was 19.1.0, updated by user)
react-native@0.83.6  (was 0.81.5, updated by user)
react-native-reanimated@4.2.1
react-native-gesture-handler@2.30.x
expo-sqlite@55.0.15
nativewind@5.0.0-preview.3
expo-splash-screen@55.0.19  (updated by user to SDK 55 bundled version)
```

### Commit

`9af86f6` — `feat(tally): initial full app implementation on Expo SDK 55`

---

## Session 2 — 2026-04-28 (evening)

### Dependency issue discovered

- `npm install` without `--legacy-peer-deps` fails due to NativeWind v5 peer conflicts
- Resolution: always use `npm install --legacy-peer-deps` for this project

### Files added

- `CLAUDE.md` — project specification
- `MEMORY.md` — this file

---

## Session 1 — 2026-04-28

### Full initial build

Complete Expo SDK 55 app built from scratch in one session.

#### What was built

- **Config:** `metro.config.js`, `babel.config.js`, `postcss.config.js`, `global.css`, `tsconfig.json`, `app.json`
- **Design system:** `src/lib/tokens.ts` (LIGHT/DARK tokens + SAMPLE data), `src/lib/theme.tsx` (ThemeProvider + useTheme), `src/lib/format.ts`
- **DB layer:** Drizzle ORM schema, DDL init, seed with Tobi's sample data
- **State:** Zustand store
- **36 source files** across components, screens, DB queries

#### Key decisions made

- Used `useFonts` with local `require()` TTF paths instead of `@expo-google-fonts` hook — avoids async font loading race
- Amounts stored as full units (not kobo) in SQLite `REAL` — simpler display layer
- No `StyleSheet.create()` anywhere — inline style objects only (NativeWind classes where possible)
- TabBar built as a fully custom floating component; default Expo Router tab bar hidden via `tabBar={() => <TabBar />}`
- Progress ring on Budget Detail is pure SVG `<Circle>` with `strokeDasharray` — no library needed
- AI Insight card uses static pre-written strings cycled from an array — no live AI

#### Design URL inaccessible

- `https://api.anthropic.com/v1/design/h/F5BaH4_JhMtWyVaTKFiO6g` returned 404
- Implementation was done entirely from the detailed spec in the handoff prompt

---

## Standing Rules (apply to all future sessions)

1. **Always use `--legacy-peer-deps`** when running `npm install` in this project
2. **Never change the `lightningcss` override** from `1.28.2` — it will break the NativeWind metro transform
3. **Never set `newArchEnabled: false`** — SDK 55 mandates New Architecture
4. **Never add the Reanimated Babel plugin manually** — `babel-preset-expo` handles it
5. **Update `CLAUDE.md`** any time the tech stack, screen list, schema, or coding standards change
6. **Append to `MEMORY.md`** at the end of every session with a dated entry
7. **Font files are in `assets/fonts/`** — do not delete them; they are not in `node_modules`
