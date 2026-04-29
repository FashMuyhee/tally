import { router } from 'expo-router';
import {
  CloudIcon as Cloud,
  CreditCardIcon as CreditCard,
  DownloadIcon as Download,
  HelpCircleIcon as HelpCircle,
  LockIcon as Lock,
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
import { Alert, Pressable, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Screen, TabBar } from '@/components/layout';
import { Card, SectionHeader, SettingsRow } from '@/components/ui';
import { useTheme, SAMPLE } from '@/lib';
import { useAppStore } from '@/stores';

const THEME_LABELS: Record<string, string> = {
  light: 'Light',
  dark: 'Dark',
  system: 'System',
};

export default function Profile() {
  const { tk } = useTheme();
  const user = useAppStore((s) => s.user);
  const theme = useAppStore((s) => s.theme);
  const setTheme = useAppStore((s) => s.setTheme);
  const hapticsEnabled = useAppStore((s) => s.hapticsEnabled);
  const setHapticsEnabled = useAppStore((s) => s.setHapticsEnabled);
  const [icloudSync, setIcloudSync] = useState(true);
  const [hideBalances, setHideBalances] = useState(false);

  function cycleTheme() {
    const next = theme === 'light' ? 'dark' : theme === 'dark' ? 'system' : 'light';
    setTheme(next);
  }

  const name = user?.name ?? SAMPLE.user.name;
  const initial = name.charAt(0).toUpperCase();

  function confirmReset() {
    Alert.alert(
      'Reset all data',
      'This will permanently delete all transactions, budgets, and settings. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Reset', style: 'destructive', onPress: () => {} },
      ],
    );
  }

  return (
    <View className="flex-1 bg-bg">
      <Screen scroll padBottom={120}>
        <View className="px-5 pt-2 pb-4">
          <Text className="text-[32px] font-geist-bold text-text -tracking-[1px]">Profile</Text>
        </View>

        <View className="px-4 gap-5">
          {/* User card */}
          <Animated.View entering={FadeInDown.delay(50).duration(250)}>
            <Card padding={20}>
              <View className="flex-row items-center gap-[14px] mb-4">
                <View className="w-14 h-14 rounded-[18px] bg-surface3 items-center justify-center">
                  <Text className="text-[22px] font-geist-bold text-text">{initial}</Text>
                </View>
                <View className="flex-1">
                  <Text className="text-[17px] font-geist-bold text-text">Hi, {name}</Text>
                  <View className="flex-row items-center gap-[6px] mt-[2px]">
                    <View className="w-[7px] h-[7px] rounded-full bg-pos" />
                    <Text className="text-[12px] font-geist text-text3">Synced to iCloud</Text>
                  </View>
                </View>
              </View>
              <View className="flex-row border-t border-border pt-[14px]">
                {[
                  { label: 'Streak', value: '47 days' },
                  { label: 'Saved YTD', value: '₦318k' },
                  { label: 'Goal', value: '72%' },
                ].map((stat) => (
                  <View key={stat.label} className="flex-1 items-center">
                    <Text className="text-[15px] font-geist-mono-bold text-text -tracking-[0.5px]">
                      {stat.value}
                    </Text>
                    <Text className="text-[11px] font-geist text-text3 mt-[2px]">{stat.label}</Text>
                  </View>
                ))}
              </View>
            </Card>
          </Animated.View>

          {/* Sync & Backup */}
          <Animated.View entering={FadeInDown.delay(100).duration(250)}>
            <SectionHeader title="Sync & Backup" />
            <Card padding={0}>
              <SettingsRow
                icon={<Cloud size={16} className="text-text2" strokeWidth={2} />}
                label="iCloud sync"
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
            </Card>
          </Animated.View>

          {/* Preferences */}
          <Animated.View entering={FadeInDown.delay(150).duration(250)}>
            <SectionHeader title="Preferences" />
            <Card padding={0}>
              <SettingsRow
                icon={<Tag size={16} className="text-text2" strokeWidth={2} />}
                label="Categories"
                value="8"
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
                value="₦ NGN"
              />
              <SettingsRow
                icon={<RefreshCw size={16} className="text-text2" strokeWidth={2} />}
                label="Budget cycle"
                value="Monthly"
                last
              />
            </Card>
          </Animated.View>

          {/* Privacy */}
          <Animated.View entering={FadeInDown.delay(200).duration(250)}>
            <SectionHeader title="Privacy" />
            <Card padding={0}>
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
            </Card>
          </Animated.View>

          {/* About */}
          <Animated.View entering={FadeInDown.delay(250).duration(250)}>
            <SectionHeader title="About" />
            <Card padding={0}>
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
                onPress={confirmReset}
                last
              />
            </Card>
          </Animated.View>
        </View>
      </Screen>
      <TabBar />
    </View>
  );
}
