import { router } from 'expo-router';
import {
  CloudIcon as Cloud,
  CreditCardIcon as CreditCard,
  DownloadIcon as Download,
  HelpCircleIcon as HelpCircle,
  MoonIcon as Moon,
  RefreshCwIcon as RefreshCw,
  ShieldIcon as Shield,
  SmartphoneIcon as Smartphone,
  StarIcon as Star,
  TagIcon as Tag,
  Trash2Icon as Trash2,
  UploadIcon as Upload,
  ZapIcon as Zap,
} from 'lucide-nativewind';
import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { toast } from 'react-native-pretty-toast';
import { Screen } from '@/components/layout';
import { ConfirmSheet } from '@/components/ui';
import { resetAndReseed } from '@/db';
import { haptics, SAMPLE } from '@/lib';
import { useAppStore } from '@/stores';
import { SettingsRow, SettingsSection, UserCard } from '@/features/profile/components';
import { useGetCategories } from '@/features/categories/hooks';

const THEME_LABELS: Record<string, string> = {
  light: 'Light',
  dark: 'Dark',
  system: 'System',
};

const USER_STATS = [
  { label: 'Streak', value: '47 days' },
  { label: 'Saved YTD', value: '₦318k' },
  { label: 'Goal', value: '72%' },
];

export default function Profile() {
  const user = useAppStore((s) => s.user);
  const theme = useAppStore((s) => s.theme);
  const setTheme = useAppStore((s) => s.setTheme);
  const bumpMutation = useAppStore((s) => s.bumpMutation);
  const hapticsEnabled = useAppStore((s) => s.hapticsEnabled);
  const setHapticsEnabled = useAppStore((s) => s.setHapticsEnabled);
  const hideBalances = useAppStore((s) => s.hideBalances);
  const setHideBalances = useAppStore((s) => s.setHideBalances);
  const [icloudSync, setIcloudSync] = useState(true);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  const { categories } = useGetCategories();

  const name = user?.name ?? SAMPLE.user.name;
  const syncLabel = user?.syncProvider;

  function cycleTheme() {
    haptics.tap();
    const next = theme === 'light' ? 'dark' : theme === 'dark' ? 'system' : 'light';
    setTheme(next);
  }

  async function doReset() {
    try {
      await resetAndReseed();
      bumpMutation();
      toast.success('Data reset — demo data restored');
    } catch {
      haptics.error();
      toast.error('Reset failed — please try again');
    }
  }

  return (
    <View className="flex-1 bg-bg">
      <Screen scroll padBottom={120}>
        <View className="px-5 pt-2 pb-4">
          <Text className="text-[32px] font-geist-bold text-text tracking-[-1px]">Profile</Text>
        </View>

        <View className="px-4 gap-5">
          <UserCard syncLabel={syncLabel} name={name} stats={USER_STATS} />

          <SettingsSection title="Sync & Backup" delay={100}>
            <SettingsRow
              icon={<Cloud size={16} className="text-text2" strokeWidth={2} />}
              label={`${syncLabel} Sync`}
              value="Last backup · 2 min ago"
              isToggle
              toggleValue={icloudSync}
              onToggleChange={setIcloudSync}
            />
            <SettingsRow
              icon={<Download size={16} className="text-text2" strokeWidth={2} />}
              label="Export data"
              value="CSV"
            />
            <SettingsRow
              icon={<Upload size={16} className="text-text2" strokeWidth={2} />}
              label="Import from backup"
              last
            />
          </SettingsSection>

          <SettingsSection title="Preferences" delay={150}>
            <SettingsRow
              icon={<Tag size={16} className="text-text2" strokeWidth={2} />}
              label="Categories"
              value={categories?.length?.toString()}
              onPress={() => {
                haptics.tap();
                router.push('/(modals)/categories' as never);
              }}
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
              value={`${user?.currencySymbol} ${user?.currency}`}
            />
            <SettingsRow
              icon={<RefreshCw size={16} className="text-text2" strokeWidth={2} />}
              label="Budget cycle"
              value="Monthly"
              last
            />
          </SettingsSection>

          <SettingsSection title="Privacy" delay={200}>
            <SettingsRow
              icon={<Smartphone size={16} className="text-text2" strokeWidth={2} />}
              label="App lock"
              value="Face ID"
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
              onPress={() => { haptics.tap(); setResetConfirmOpen(true); }}
              last
            />
          </SettingsSection>
        </View>
      </Screen>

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
