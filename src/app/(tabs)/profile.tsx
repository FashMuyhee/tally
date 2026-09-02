import { router } from 'expo-router';
import {
  CreditCardIcon as CreditCard,
  LogOutIcon as LogOut,
  MoonIcon as Moon,
  ShieldIcon as Shield,
  SmartphoneIcon as Smartphone,
  InfoIcon,
  RouteIcon as Route,
  TagIcon as Tag,
  Trash2Icon as Trash2,
  ZapIcon as Zap,
} from 'lucide-nativewind';
import Constants from 'expo-constants';
import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { toast } from 'sonner-native';
import { Screen } from '@/components/layout';
import { ConfirmSheet } from '@/components/ui';
import { updateUser } from '@/db/queries';
import { categoriesRef, transactionsRef, budgetsRef, createBatch } from '@/db/client';
import { getDocs } from '@react-native-firebase/firestore';
import { seedUserData } from '@/db/seed';
import { haptics, signOut } from '@/lib';
import { useAppStore } from '@/stores';
import {
  CurrencySheet,
  SettingsRow,
  SettingsSection,
  UserCard,
  AvatarSheet,
  ResetOverlay,
  type ResetPhase,
} from '@/features/profile/components';
import { useGetCategories } from '@/features/categories/hooks';
import { WalkthroughTarget } from '@/components/walkthrough';

const APP_VERSION = Constants.expoConfig?.version ?? '—';

/** Firestore's hard limit on operations in a single write batch. */
const BATCH_LIMIT = 500;

/**
 * A small account finishes resetting in well under a second, which turns the
 * whole sequence into a flicker. Hold the overlay long enough to be read.
 */
const MIN_RESET_MS = 1800;
const DONE_HOLD_MS = 900;

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const THEME_LABELS: Record<string, string> = {
  light: 'Light',
  dark: 'Dark',
  system: 'System',
};

export default function Profile() {
  const user = useAppStore((s) => s.user);
  const setUser = useAppStore((s) => s.setUser);
  const authUser = useAppStore((s) => s.authUser);
  const setAuthUser = useAppStore((s) => s.setAuthUser);
  const emailVerified = useAppStore((s) => s.emailVerified);
  const theme = useAppStore((s) => s.theme);
  const setTheme = useAppStore((s) => s.setTheme);
  const bumpMutation = useAppStore((s) => s.bumpMutation);
  const hapticsEnabled = useAppStore((s) => s.hapticsEnabled);
  const setHapticsEnabled = useAppStore((s) => s.setHapticsEnabled);
  const hideBalances = useAppStore((s) => s.hideBalances);
  const setHideBalances = useAppStore((s) => s.setHideBalances);
  const appLockEnabled = useAppStore((s) => s.appLockEnabled);
  const setAppLockEnabled = useAppStore((s) => s.setAppLockEnabled);
  const replayWalkthrough = useAppStore((s) => s.replayWalkthrough);

  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [resetPhase, setResetPhase] = useState<ResetPhase>('reading');
  const [resetProgress, setResetProgress] = useState(0);
  const [resetDeleted, setResetDeleted] = useState(0);
  const [resetTotal, setResetTotal] = useState(0);
  const [signOutConfirmOpen, setSignOutConfirmOpen] = useState(false);
  const [currencySheetOpen, setCurrencySheetOpen] = useState(false);
  const [avatarSheetOpen, setAvatarSheetOpen] = useState(false);

  const { categories } = useGetCategories();

  const name = user?.name ?? authUser?.displayName ?? '';

  function cycleTheme() {
    const next = theme === 'light' ? 'dark' : theme === 'dark' ? 'system' : 'light';
    setTheme(next);
  }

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

  async function doReset() {
    if (!authUser) return;
    const uid = authUser.uid;
    // The confirm sheet has already animated out by the time this runs, so
    // without a cover the app looked idle while a large account was being
    // deleted in chunks, and nothing said the work was still going.
    setResetPhase('reading');
    setResetProgress(0);
    setResetDeleted(0);
    setResetTotal(0);
    setResetting(true);
    const startedAt = Date.now();

    try {
      const [txSnap, catSnap, budSnap] = await Promise.all([
        getDocs(transactionsRef(uid)),
        getDocs(categoriesRef(uid)),
        getDocs(budgetsRef(uid)),
      ]);

      // Firestore caps a write batch at 500 operations, so an account with more
      // than that many documents used to fail the whole reset and fall into the
      // generic error toast. Commit in chunks instead, and report each one.
      const refs = [...txSnap.docs, ...catSnap.docs, ...budSnap.docs].map((d) => d.ref);
      setResetTotal(refs.length);
      setResetPhase('deleting');

      for (let i = 0; i < refs.length; i += BATCH_LIMIT) {
        const chunk = refs.slice(i, i + BATCH_LIMIT);
        // Reported before the commit, not after: the label reads "Removing X
        // of Y", so X is what is in flight. Counting completions instead left
        // every account under one batch showing "0 of N" for the whole phase.
        const reached = i + chunk.length;
        setResetDeleted(reached);
        setResetProgress(reached / refs.length);

        const batch = createBatch();
        chunk.forEach((ref) => batch.delete(ref));
        await batch.commit();
      }

      setResetPhase('restoring');
      await seedUserData(uid);

      const elapsed = Date.now() - startedAt;
      if (elapsed < MIN_RESET_MS) await delay(MIN_RESET_MS - elapsed);

      setResetPhase('done');
      haptics.success();
      bumpMutation();
      await delay(DONE_HOLD_MS);

      setResetting(false);
      toast.success('All data cleared and defaults restored');
      // Profile is now describing an account that no longer has anything in it.
      // Land on the dashboard, which explains what to do next.
      router.push('/(tabs)' as never);
    } catch {
      setResetting(false);
      haptics.error();
      toast.error('Something went wrong during reset — please try again');
    }
  }

  function handleReplayWalkthrough() {
    if (!authUser) return;
    haptics.tap();
    replayWalkthrough(authUser.uid);
  }

  async function doSignOut() {
    try {
      await signOut();
      setAuthUser(null);
      setUser(null);
      router.replace('/welcome');
    } catch {
      haptics.error();
      toast.error('Could not sign out — please try again');
    }
  }

  return (
    <View className="flex-1 bg-bg">
      <Screen scroll padBottom={120}>
        <View className="px-5 pt-2 pb-4">
          <Text className="text-[32px] font-geist-bold text-text tracking-[-1px]">Profile</Text>
        </View>

        <WalkthroughTarget id="profile-settings" className="px-4 gap-5">
          <UserCard
            name={name}
            email={authUser?.email ?? ''}
            emailVerified={emailVerified}
            avatarSeed={user?.avatarSeed}
            onPressAvatar={() => setAvatarSheetOpen(true)}
          />

          <SettingsSection title="Preferences" delay={100}>
            <SettingsRow
              icon={<Tag size={16} className="text-text2" strokeWidth={2} />}
              label="Categories"
              value={categories?.length?.toString()}
              onPress={() => router.push('/(modals)/categories' as never)}
            />
            <SettingsRow
              icon={<Moon size={16} className="text-text2" strokeWidth={2} />}
              label="Appearance"
              value={THEME_LABELS[theme]}
              onPress={cycleTheme}
            />
            <SettingsRow
              icon={<CreditCard size={16} className="text-text2" strokeWidth={2} />}
              label="Currency"
              value={`${user?.currencySymbol ?? '₦'} ${user?.currency ?? 'NGN'}`}
              onPress={() => setCurrencySheetOpen(true)}
              last
            />
          </SettingsSection>

          <SettingsSection title="Privacy" delay={150}>
            <SettingsRow
              icon={<Smartphone size={16} className="text-text2" strokeWidth={2} />}
              label="App lock"
              isToggle
              toggleValue={appLockEnabled}
              onToggleChange={setAppLockEnabled}
            />
            <SettingsRow
              icon={<Shield size={16} className="text-text2" strokeWidth={2} />}
              label="Hide balances"
              isToggle
              toggleValue={hideBalances}
              onToggleChange={setHideBalances}
            />
            <SettingsRow
              icon={<Zap size={16} className="text-text2" strokeWidth={2} />}
              label="Haptic feedback"
              isToggle
              toggleValue={hapticsEnabled}
              onToggleChange={setHapticsEnabled}
              last
            />
          </SettingsSection>

          <SettingsSection title="About" delay={200}>
            <SettingsRow
              icon={<Route size={16} className="text-text2" strokeWidth={2} />}
              label="Replay walkthrough"
              onPress={handleReplayWalkthrough}
            />
            <SettingsRow
              icon={<InfoIcon size={16} className="text-text2" strokeWidth={2} />}
              label="Version"
              value={APP_VERSION}
              showChevron={false}
              last
            />
          </SettingsSection>

          <SettingsSection title="Account" delay={250}>
            <SettingsRow
              icon={<LogOut size={16} className="text-neg" strokeWidth={2} />}
              label="Sign out"
              danger
              showChevron={false}
              onPress={() => setSignOutConfirmOpen(true)}
            />
            <SettingsRow
              icon={<Trash2 size={16} className="text-neg" strokeWidth={2} />}
              label="Reset all data"
              danger
              showChevron={false}
              onPress={() => setResetConfirmOpen(true)}
              last
            />
          </SettingsSection>
        </WalkthroughTarget>
      </Screen>

      <AvatarSheet visible={avatarSheetOpen} onClose={() => setAvatarSheetOpen(false)} />

      <CurrencySheet
        visible={currencySheetOpen}
        currentCode={user?.currency ?? 'NGN'}
        onSelect={handleCurrencySelect}
        onClose={() => setCurrencySheetOpen(false)}
      />

      <ConfirmSheet
        visible={signOutConfirmOpen}
        title="Sign out"
        message="You'll need to sign back in to access your data."
        confirmLabel="Sign out"
        danger
        onConfirm={doSignOut}
        onCancel={() => setSignOutConfirmOpen(false)}
      />

      <ConfirmSheet
        visible={resetConfirmOpen}
        title="Reset all data"
        message="This will permanently delete all transactions, budgets, and custom categories. Default categories will be restored. This cannot be undone."
        confirmLabel="Reset"
        danger
        onConfirm={() => {
          setResetConfirmOpen(false);
          doReset();
        }}
        onCancel={() => setResetConfirmOpen(false)}
      />

      <ResetOverlay
        visible={resetting}
        phase={resetPhase}
        progress={resetProgress}
        deleted={resetDeleted}
        total={resetTotal}
      />
    </View>
  );
}
