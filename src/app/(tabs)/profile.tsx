import { router } from 'expo-router';
import {
  CloudIcon as Cloud,
  CreditCardIcon as CreditCard,
  DownloadIcon as Download,
  HardDriveIcon as HardDrive,
  HelpCircleIcon as HelpCircle,
  MoonIcon as Moon,
  ShieldIcon as Shield,
  SmartphoneIcon as Smartphone,
  StarIcon as Star,
  TagIcon as Tag,
  Trash2Icon as Trash2,
  ZapIcon as Zap,
} from 'lucide-nativewind';
import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { toast } from 'react-native-pretty-toast';
import { Screen } from '@/components/layout';
import { ConfirmSheet } from '@/components/ui';
import { resetAndReseed } from '@/db';
import { updateUser } from '@/db/queries';
import { haptics } from '@/lib';
import { useAppStore } from '@/stores';
import {
  CurrencySheet,
  SettingsRow,
  SettingsSection,
  SyncSheet,
  UserCard,
  AvatarSheet,
} from '@/features/profile/components';
import { useBackup, useExport } from '@/features/profile/hooks';
import { useGetCategories } from '@/features/categories/hooks';

const THEME_LABELS: Record<string, string> = {
  light: 'Light',
  dark: 'Dark',
  system: 'System',
};

export default function Profile() {
  const user = useAppStore((s) => s.user);
  const setUser = useAppStore((s) => s.setUser);
  const theme = useAppStore((s) => s.theme);
  const setTheme = useAppStore((s) => s.setTheme);
  const bumpMutation = useAppStore((s) => s.bumpMutation);
  const hapticsEnabled = useAppStore((s) => s.hapticsEnabled);
  const setHapticsEnabled = useAppStore((s) => s.setHapticsEnabled);
  const hideBalances = useAppStore((s) => s.hideBalances);
  const setHideBalances = useAppStore((s) => s.setHideBalances);
  const appLockEnabled = useAppStore((s) => s.appLockEnabled);
  const setAppLockEnabled = useAppStore((s) => s.setAppLockEnabled);

  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [currencySheetOpen, setCurrencySheetOpen] = useState(false);
  const [syncSheetOpen, setSyncSheetOpen] = useState(false);
  const [avatarSheetOpen, setAvatarSheetOpen] = useState(false);

  const { categories } = useGetCategories();
  const {
    localBackupLabel,
    onlineBackupLabel,
    onlineBackupEnabled,
    backingUpLocal,
    runLocalBackup,
  } = useBackup();
  const { exporting, runExport } = useExport();

  const name = user?.name ?? '';

  const localBackupValue = backingUpLocal
    ? 'Backing up…'
    : localBackupLabel
      ? `Last backup ${localBackupLabel}`
      : 'No backup yet';

  const onlineBackupValue = onlineBackupEnabled
    ? onlineBackupLabel
      ? `On · ${onlineBackupLabel}`
      : 'On · No backup yet'
    : 'Off';

  function cycleTheme() {
    const next = theme === 'light' ? 'dark' : theme === 'dark' ? 'system' : 'light';
    setTheme(next);
  }

  async function handleCurrencySelect(code: string, symbol: string) {
    try {
      await updateUser({ currency: code, currencySymbol: symbol });
      if (user) setUser({ ...user, currency: code, currencySymbol: symbol });
      toast.success(`Currency changed to ${symbol} ${code}`);
    } catch {
      haptics.error();
      toast.error("Couldn't update your currency — please try again");
    }
  }

  async function doReset() {
    try {
      await resetAndReseed();
      setResetConfirmOpen(false);
      bumpMutation();
      toast.success('All data cleared and demo data restored');
    } catch {
      haptics.error();
      toast.error('Something went wrong during reset — please try again');
    }
  }

  async function handleLocalBackupNow() {
    if (backingUpLocal) return;
    haptics.select();
    await runLocalBackup();
    toast.success('Backup saved to your device');
  }

  return (
    <View className="flex-1 bg-bg">
      <Screen scroll padBottom={120}>
        <View className="px-5 pt-2 pb-4">
          <Text className="text-[32px] font-geist-bold text-text tracking-[-1px]">Profile</Text>
        </View>

        <View className="px-4 gap-5">
          <UserCard
            name={name}
            avatarSeed={user?.avatarSeed}
            localBackupLabel={localBackupLabel}
            onlineBackupEnabled={onlineBackupEnabled}
            onPressAvatar={() => setAvatarSheetOpen(true)}
          />

          <SettingsSection title="Backup & Restore" delay={100}>
            <SettingsRow
              icon={<HardDrive size={16} className="text-text2" strokeWidth={2} />}
              label="Local backup"
              value={localBackupValue}
              onPress={handleLocalBackupNow}
            />
            <SettingsRow
              icon={<Cloud size={16} className="text-text2" strokeWidth={2} />}
              label="Online backup"
              value={onlineBackupValue}
              onPress={() => setSyncSheetOpen(true)}
            />
            <SettingsRow
              icon={<Cloud size={16} className="text-text2" strokeWidth={2} />}
              label="Backup & restore settings"
              onPress={() => setSyncSheetOpen(true)}
            />
            <SettingsRow
              icon={<Download size={16} className="text-text2" strokeWidth={2} />}
              label="Export data"
              value={exporting ? 'Exporting…' : 'JSON'}
              onPress={runExport}
              last
            />
          </SettingsSection>

          <SettingsSection title="Preferences" delay={150}>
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
            />
          </SettingsSection>

          <SettingsSection title="Privacy" delay={200}>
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

          <SettingsSection title="About" delay={250}>
            <SettingsRow
              icon={<HelpCircle size={16} className="text-text2" strokeWidth={2} />}
              label="Help & FAQ"
            />
            <SettingsRow
              icon={<Star size={16} className="text-text2" strokeWidth={2} />}
              label="What's new"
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
        </View>
      </Screen>

      <AvatarSheet visible={avatarSheetOpen} onClose={() => setAvatarSheetOpen(false)} />

      <SyncSheet visible={syncSheetOpen} onClose={() => setSyncSheetOpen(false)} />

      <CurrencySheet
        visible={currencySheetOpen}
        currentCode={user?.currency ?? 'NGN'}
        onSelect={handleCurrencySelect}
        onClose={() => setCurrencySheetOpen(false)}
      />

      <ConfirmSheet
        visible={resetConfirmOpen}
        title="Reset all data"
        message="This will permanently delete all transactions, budgets, and settings and restore demo data. This cannot be undone."
        confirmLabel="Reset"
        danger
        onConfirm={doReset}
        onCancel={() => setResetConfirmOpen(false)}
      />
    </View>
  );
}
