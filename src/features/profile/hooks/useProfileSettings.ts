import Constants from 'expo-constants';
import { format } from 'date-fns';
import { router } from 'expo-router';
import { useState } from 'react';
import { Platform } from 'react-native';
import { toast } from 'sonner-native';
import { updateUser } from '@/db/queries';
import { cancelAllScheduled, debtTotals, haptics, signOut } from '@/lib';
import { useAppStore, useDataStore } from '@/stores';

const APP_VERSION =
  Platform.select({
    android: Constants.expoConfig?.android?.version,
    ios: Constants.expoConfig?.ios?.version,
  }) ??
  Constants.expoConfig?.version ??
  '—';

const THEME_LABELS: Record<string, string> = {
  light: 'Light',
  dark: 'Dark',
  system: 'System',
};

/** Order the appearance row cycles through on each tap. */
const THEME_CYCLE = ['light', 'dark', 'system'] as const;

/**
 * Everything the profile screen reads and writes: identity, preference
 * toggles, the currency and avatar sheets, and signing out. The screen itself
 * stays presentational.
 */
export function useProfileSettings() {
  const user = useAppStore((s) => s.user);
  const setUser = useAppStore((s) => s.setUser);
  const authUser = useAppStore((s) => s.authUser);
  const setAuthUser = useAppStore((s) => s.setAuthUser);
  const emailVerified = useAppStore((s) => s.emailVerified);
  const theme = useAppStore((s) => s.theme);
  const setTheme = useAppStore((s) => s.setTheme);
  const hapticsEnabled = useAppStore((s) => s.hapticsEnabled);
  const setHapticsEnabled = useAppStore((s) => s.setHapticsEnabled);
  const hideBalances = useAppStore((s) => s.hideBalances);
  const setHideBalances = useAppStore((s) => s.setHideBalances);
  const shakeToPrivacyEnabled = useAppStore((s) => s.shakeToPrivacyEnabled);
  const setShakeToPrivacyEnabled = useAppStore((s) => s.setShakeToPrivacyEnabled);
  const appLockEnabled = useAppStore((s) => s.appLockEnabled);
  const setAppLockEnabled = useAppStore((s) => s.setAppLockEnabled);
  const replayWalkthrough = useAppStore((s) => s.replayWalkthrough);

  const categoryCount = useDataStore((s) => s.categories.length);
  const budgets = useDataStore((s) => s.budgets);
  const budgetCount = budgets.filter((b) => b.month === format(new Date(), 'yyyy-MM')).length;

  const debts = useDataStore((s) => s.debts);
  const { owedToMe, iOwe } = debtTotals(debts);
  const openDebts = owedToMe > 0 || iOwe > 0;

  const notificationPrefs = useAppStore((s) => s.notificationPrefs);

  const [signOutConfirmOpen, setSignOutConfirmOpen] = useState(false);
  const [currencySheetOpen, setCurrencySheetOpen] = useState(false);
  const [avatarSheetOpen, setAvatarSheetOpen] = useState(false);
  const [notificationsSheetOpen, setNotificationsSheetOpen] = useState(false);

  function cycleTheme() {
    const next = THEME_CYCLE[(THEME_CYCLE.indexOf(theme as never) + 1) % THEME_CYCLE.length];
    setTheme(next);
  }

  /**
   * Writes through to Firestore and mirrors into the store so the symbol
   * updates everywhere without waiting for the profile document to round-trip.
   */
  async function handleCurrencySelect(code: string, symbol: string) {
    if (!authUser) return;
    try {
      await updateUser(authUser.uid, { currency: code, currencySymbol: symbol });
      if (user) setUser({ ...user, currency: code, currencySymbol: symbol });
      toast.success(`Currency changed to ${symbol} ${code}`);
    } catch {
      haptics.error();
      toast.error("Couldn't update your currency — please try again");
    }
  }

  function handleReplayWalkthrough() {
    if (!authUser) return;
    haptics.tap();
    replayWalkthrough(authUser.uid);
  }

  async function doSignOut() {
    try {
      // A different account signing in on this device should not inherit the
      // last one's queued reminders. Best-effort — a permission or store
      // failure is not something to block sign-out on.
      await cancelAllScheduled().catch(() => {});
      await signOut();
      setAuthUser(null);
      setUser(null);
      router.replace('/welcome');
    } catch {
      haptics.error();
      toast.error('Could not sign out — please try again');
    }
  }

  return {
    name: user?.name ?? authUser?.displayName ?? '',
    email: authUser?.email ?? '',
    emailVerified,
    avatarSeed: user?.avatarSeed,
    appVersion: APP_VERSION,

    categoryCount,
    budgetCount,
    debtLabel: openDebts ? 'Outstanding' : 'None open',
    notificationsLabel: notificationPrefs.enabled ? 'On' : 'Off',
    currencyCode: user?.currency ?? 'NGN',
    currencySymbol: user?.currencySymbol ?? '₦',
    themeLabel: THEME_LABELS[theme],
    cycleTheme,

    appLockEnabled,
    setAppLockEnabled,
    hideBalances,
    setHideBalances,
    hapticsEnabled,
    setHapticsEnabled,
    shakeToPrivacyEnabled,
    setShakeToPrivacyEnabled,

    avatarSheetOpen,
    openAvatarSheet: () => setAvatarSheetOpen(true),
    closeAvatarSheet: () => setAvatarSheetOpen(false),

    currencySheetOpen,
    openCurrencySheet: () => setCurrencySheetOpen(true),
    closeCurrencySheet: () => setCurrencySheetOpen(false),
    handleCurrencySelect,

    notificationsSheetOpen,
    openNotificationsSheet: () => setNotificationsSheetOpen(true),
    closeNotificationsSheet: () => setNotificationsSheetOpen(false),

    signOutConfirmOpen,
    openSignOutConfirm: () => setSignOutConfirmOpen(true),
    closeSignOutConfirm: () => setSignOutConfirmOpen(false),
    doSignOut,

    handleReplayWalkthrough,
  };
}
