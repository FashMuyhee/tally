import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import * as SecureStore from 'expo-secure-store';
import type { FirebaseAuthTypes } from '@react-native-firebase/auth';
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
  // Firebase Auth user — session only, not persisted
  authUser: FirebaseAuthTypes.User | null;
  setAuthUser: (user: FirebaseAuthTypes.User | null) => void;

  /**
   * Mirrors authUser.emailVerified as a primitive.
   * Firebase mutates the user object in place on reload(), so `authUser` keeps the
   * same reference and Zustand's Object.is check skips notifying subscribers.
   * Selecting this primitive instead makes verification changes actually re-render.
   */
  emailVerified: boolean;

  /**
   * When the user last chose to skip email verification (epoch ms), or null if
   * they never have. Persisted, and re-prompted after VERIFICATION_REPROMPT_MS.
   */
  verificationSkippedAt: number | null;
  setVerificationSkippedAt: (at: number | null) => void;

  // True once onAuthStateChanged fires at least once
  authReady: boolean;
  setAuthReady: (ready: boolean) => void;

  // Firestore user profile — loaded after auth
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
      authUser: null,
      setAuthUser: (authUser) => set({ authUser, emailVerified: authUser?.emailVerified ?? false }),

      emailVerified: false,

      verificationSkippedAt: null,
      setVerificationSkippedAt: (verificationSkippedAt) => set({ verificationSkippedAt }),

      authReady: false,
      setAuthReady: (authReady) => set({ authReady }),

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
      partialize: (state) => ({
        theme: state.theme,
        hapticsEnabled: state.hapticsEnabled,
        hideBalances: state.hideBalances,
        walkthroughSeen: state.walkthroughSeen,
        appLockEnabled: state.appLockEnabled,
        verificationSkippedAt: state.verificationSkippedAt,
      }),
    },
  ),
);
