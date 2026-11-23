import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import * as SecureStore from 'expo-secure-store';
import type { FirebaseAuthTypes } from '@react-native-firebase/auth';
import { User } from '../db/schema';
import { TransactionType } from '../lib/enums';
import { DEFAULT_NOTIFICATION_PREFS, type NotificationPrefs } from '../lib/notifications';

type Theme = 'light' | 'dark' | 'system';
type TransactionFilter = 'all' | TransactionType.Expense | TransactionType.Income;

/** How many past search terms to keep. */
const MAX_RECENT_SEARCHES = 8;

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

  /**
   * Firestore user profile. Persisted so a returning user's routing decision
   * (onboarded or not) and their currency are available the moment prefs
   * hydrate — the fresh copy is refetched in the background at launch.
   */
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

  /**
   * UIDs that have finished (or skipped) the walkthrough. Keyed per account so a
   * second account created on the same device still gets the tour, and so signing
   * out never replays it for the account that already saw it.
   */
  walkthroughSeenUids: string[];
  markWalkthroughSeen: (uid: string) => void;
  /** Clears the "seen" mark so the tour replays — used by Profile → Replay tour. */
  replayWalkthrough: (uid: string) => void;
  /**
   * Session-only. The tour no longer runs itself for a new account: the
   * dashboard's own first-run state does that job in context. It now starts
   * only when Profile → Replay walkthrough asks for it.
   */
  walkthroughReplayRequested: boolean;

  appLockEnabled: boolean;
  setAppLockEnabled: (enabled: boolean) => void;

  /** Most-recent-first search terms the user actually typed, capped and persisted. */
  recentSearches: string[];
  addRecentSearch: (term: string) => void;
  clearRecentSearches: () => void;

  /**
   * Whether shaking the device toggles privacy mode. Persisted. When off, the
   * accelerometer is not even subscribed, so a shake can never flip it.
   */
  shakeToPrivacyEnabled: boolean;
  setShakeToPrivacyEnabled: (enabled: boolean) => void;

  /** Session-only — never persisted. Flips to true on shake, resets on background. */
  privacyMode: boolean;
  setPrivacyMode: (on: boolean) => void;

  /** Local notification preferences. Persisted; see `lib/notifications.ts`. */
  notificationPrefs: NotificationPrefs;
  setNotificationPrefs: (patch: Partial<NotificationPrefs>) => void;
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

      walkthroughSeenUids: [],
      markWalkthroughSeen: (uid) =>
        set((s) =>
          s.walkthroughSeenUids.includes(uid)
            ? s
            : { walkthroughSeenUids: [...s.walkthroughSeenUids, uid] },
        ),
      walkthroughReplayRequested: false,
      replayWalkthrough: (uid) =>
        set((s) => ({
          walkthroughSeenUids: s.walkthroughSeenUids.filter((u) => u !== uid),
          walkthroughReplayRequested: true,
        })),

      appLockEnabled: false,
      setAppLockEnabled: (appLockEnabled) => set({ appLockEnabled }),

      recentSearches: [],
      addRecentSearch: (term) =>
        set((s) => {
          const trimmed = term.trim();
          if (!trimmed) return s;
          const deduped = s.recentSearches.filter((t) => t.toLowerCase() !== trimmed.toLowerCase());
          return { recentSearches: [trimmed, ...deduped].slice(0, MAX_RECENT_SEARCHES) };
        }),
      clearRecentSearches: () => set({ recentSearches: [] }),

      shakeToPrivacyEnabled: true,
      // Turning the gesture off also leaves privacy mode, or there would be no
      // way back out of it short of backgrounding the app.
      setShakeToPrivacyEnabled: (shakeToPrivacyEnabled) =>
        set(
          shakeToPrivacyEnabled
            ? { shakeToPrivacyEnabled }
            : { shakeToPrivacyEnabled, privacyMode: false },
        ),

      privacyMode: false,
      setPrivacyMode: (privacyMode) => set({ privacyMode }),

      notificationPrefs: DEFAULT_NOTIFICATION_PREFS,
      setNotificationPrefs: (patch) =>
        set((s) => ({ notificationPrefs: { ...s.notificationPrefs, ...patch } })),
    }),
    {
      name: 'tally_preferences',
      storage: secureStorage,
      version: 3,
      // v0 stored a single device-wide `walkthroughSeen` boolean. Carry a `true`
      // over to the persisted account so an existing user is not shown the tour
      // again, then let the per-uid list take over.
      migrate: (persisted: any, version) => {
        let next = persisted;
        if (version === 0 && next) {
          const { walkthroughSeen, ...rest } = next;
          next = {
            ...rest,
            walkthroughSeenUids: walkthroughSeen && rest.user?.uid ? [rest.user.uid] : [],
          };
        }
        // v1 predates the notificationPrefs slice — seed the defaults so a
        // returning user is not left with an undefined block.
        if (version < 2 && next) {
          next = { ...next, notificationPrefs: DEFAULT_NOTIFICATION_PREFS };
        }
        if (version < 3 && next) {
          next = { ...next, shakeToPrivacyEnabled: true };
        }
        return next;
      },
      partialize: (state) => ({
        user: state.user,
        theme: state.theme,
        hapticsEnabled: state.hapticsEnabled,
        hideBalances: state.hideBalances,
        walkthroughSeenUids: state.walkthroughSeenUids,
        appLockEnabled: state.appLockEnabled,
        recentSearches: state.recentSearches,
        verificationSkippedAt: state.verificationSkippedAt,
        notificationPrefs: state.notificationPrefs,
        shakeToPrivacyEnabled: state.shakeToPrivacyEnabled,
      }),
    },
  ),
);
