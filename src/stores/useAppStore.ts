import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import * as SecureStore from 'expo-secure-store';
import { User } from '../db/schema';
import { TransactionType } from '../lib/enums';

type Theme = 'light' | 'dark' | 'system';
type TransactionFilter = 'all' | TransactionType.Expense | TransactionType.Income;
type InsightsPeriod = 'week' | 'month' | 'year' | 'all';

const secureStorage = createJSONStorage(() => ({
  getItem: (key: string) => SecureStore.getItemAsync(key),
  setItem: (key: string, value: string) => SecureStore.setItemAsync(key, value),
  removeItem: (key: string) => SecureStore.deleteItemAsync(key),
}));

interface AppStore {
  user: User | null;
  setUser: (user: User | null) => void;

  theme: Theme;
  setTheme: (theme: Theme) => void;

  hapticsEnabled: boolean;
  setHapticsEnabled: (enabled: boolean) => void;

  hideBalances: boolean;
  setHideBalances: (hide: boolean) => void;

  transactionFilter: TransactionFilter;
  setTransactionFilter: (f: TransactionFilter) => void;

  insightsPeriod: InsightsPeriod;
  setInsightsPeriod: (p: InsightsPeriod) => void;

  // Backup state
  onlineBackupEnabled: boolean;
  setOnlineBackupEnabled: (enabled: boolean) => void;

  lastLocalBackup: string | null;
  setLastLocalBackup: (ts: string | null) => void;

  lastOnlineBackup: string | null;
  setLastOnlineBackup: (ts: string | null) => void;

  lastMutationAt: number;
  bumpMutation: () => void;

  walkthroughSeen: boolean;
  setWalkthroughSeen: (seen: boolean) => void;

  appLockEnabled: boolean;
  setAppLockEnabled: (enabled: boolean) => void;

  /** Session-only — never persisted. Flips to true on shake, resets on background. */
  privacyMode: boolean;
  setPrivacyMode: (on: boolean) => void;
}

export const useAppStore = create<AppStore>()(
  persist(
    (set) => ({
      user: null,
      setUser: (user) => set({ user }),

      theme: 'system',
      setTheme: (theme) => set({ theme }),

      hapticsEnabled: true,
      setHapticsEnabled: (hapticsEnabled) => set({ hapticsEnabled }),

      hideBalances: false,
      setHideBalances: (hideBalances) => set({ hideBalances }),

      transactionFilter: 'all',
      setTransactionFilter: (transactionFilter) => set({ transactionFilter }),

      insightsPeriod: 'month',
      setInsightsPeriod: (insightsPeriod) => set({ insightsPeriod }),

      onlineBackupEnabled: false,
      setOnlineBackupEnabled: (onlineBackupEnabled) => set({ onlineBackupEnabled }),

      lastLocalBackup: null,
      setLastLocalBackup: (lastLocalBackup) => set({ lastLocalBackup }),

      lastOnlineBackup: null,
      setLastOnlineBackup: (lastOnlineBackup) => set({ lastOnlineBackup }),

      lastMutationAt: 0,
      bumpMutation: () => set({ lastMutationAt: Date.now() }),

      walkthroughSeen: false,
      setWalkthroughSeen: (walkthroughSeen) => set({ walkthroughSeen }),

      appLockEnabled: false,
      setAppLockEnabled: (appLockEnabled) => set({ appLockEnabled }),

      privacyMode: false,
      setPrivacyMode: (privacyMode) => set({ privacyMode }),
    }),
    {
      name: 'tally_preferences',
      storage: secureStorage,
      // Only persist user-controlled preferences — runtime/transient state stays in-memory
      partialize: (state) => ({
        theme: state.theme,
        hapticsEnabled: state.hapticsEnabled,
        hideBalances: state.hideBalances,
        walkthroughSeen: state.walkthroughSeen,
        appLockEnabled: state.appLockEnabled,
      }),
    },
  ),
);
