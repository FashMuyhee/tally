import { router } from 'expo-router';
import {
  Bell,
  Cloud,
  CreditCard,
  Download,
  HelpCircle,
  Lock,
  Moon,
  RefreshCw,
  Shield,
  Smartphone,
  Star,
  Tag,
  Trash2,
  Upload,
} from 'lucide-react-native';
import React, { useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Screen } from '../../components/layout/Screen';
import { TabBar } from '../../components/layout/TabBar';
import { Card } from '../../components/ui/Card';
import { SectionHeader } from '../../components/ui/SectionHeader';
import { SettingsRow } from '../../components/ui/SettingsRow';
import { Toggle } from '../../components/ui/Toggle';
import { useTheme } from '../../lib/theme';
import { SAMPLE } from '../../lib/tokens';
import { useAppStore } from '../../stores/useAppStore';

export default function Profile() {
  const { tk } = useTheme();
  const user = useAppStore((s) => s.user);
  const [icloudSync, setIcloudSync] = useState(true);
  const [hideBalances, setHideBalances] = useState(false);

  const name = user?.name ?? SAMPLE.user.name;
  const initial = name.charAt(0).toUpperCase();

  function confirmReset() {
    Alert.alert(
      'Reset all data',
      'This will permanently delete all transactions, budgets, and settings. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Reset', style: 'destructive', onPress: () => {} },
      ]
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: tk.bg }}>
      <Screen scroll padBottom={120}>
        <View style={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 16 }}>
          <Text style={{ fontSize: 32, fontFamily: 'Geist-Bold', color: tk.text, letterSpacing: -1 }}>
            Profile
          </Text>
        </View>

        <View style={{ paddingHorizontal: 16, gap: 20 }}>
          {/* User card */}
          <Animated.View entering={FadeInDown.delay(50).duration(250)}>
            <Card padding={20}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 16 }}>
                <View
                  style={{
                    width: 56,
                    height: 56,
                    borderRadius: 18,
                    backgroundColor: tk.surface3,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Text style={{ fontSize: 22, fontFamily: 'Geist-Bold', color: tk.text }}>{initial}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 17, fontFamily: 'Geist-Bold', color: tk.text }}>
                    Hi, {name}
                  </Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 }}>
                    <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: tk.pos }} />
                    <Text style={{ fontSize: 12, fontFamily: 'Geist-Regular', color: tk.text3 }}>
                      Synced to iCloud
                    </Text>
                  </View>
                </View>
              </View>
              <View
                style={{
                  flexDirection: 'row',
                  borderTopWidth: 1,
                  borderTopColor: tk.border,
                  paddingTop: 14,
                  gap: 0,
                }}
              >
                {[
                  { label: 'Streak', value: '47 days' },
                  { label: 'Saved YTD', value: '₦318k' },
                  { label: 'Goal', value: '72%' },
                ].map((stat, i) => (
                  <View key={stat.label} style={{ flex: 1, alignItems: 'center' }}>
                    <Text style={{ fontSize: 15, fontFamily: 'GeistMono-Bold', color: tk.text, letterSpacing: -0.5 }}>
                      {stat.value}
                    </Text>
                    <Text style={{ fontSize: 11, fontFamily: 'Geist-Regular', color: tk.text3, marginTop: 2 }}>
                      {stat.label}
                    </Text>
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
                icon={<Cloud size={16} color={tk.text2} strokeWidth={2} />}
                label="iCloud sync"
                value="Last backup · 2 min ago"
                isToggle
                toggleValue={icloudSync}
                onToggleChange={setIcloudSync}
              />
              <SettingsRow
                icon={<Download size={16} color={tk.text2} strokeWidth={2} />}
                label="Export data"
                value="CSV"
              />
              <SettingsRow
                icon={<Upload size={16} color={tk.text2} strokeWidth={2} />}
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
                icon={<Bell size={16} color={tk.text2} strokeWidth={2} />}
                label="Notifications"
                value="On"
              />
              <SettingsRow
                icon={<Tag size={16} color={tk.text2} strokeWidth={2} />}
                label="Categories"
                value="8"
                onPress={() => router.push('/(modals)/categories' as never)}
              />
              <SettingsRow
                icon={<Moon size={16} color={tk.text2} strokeWidth={2} />}
                label="Appearance"
                value="Light"
              />
              <SettingsRow
                icon={<CreditCard size={16} color={tk.text2} strokeWidth={2} />}
                label="Currency"
                value="₦ NGN"
              />
              <SettingsRow
                icon={<RefreshCw size={16} color={tk.text2} strokeWidth={2} />}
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
                icon={<Smartphone size={16} color={tk.text2} strokeWidth={2} />}
                label="App lock"
                value="Face ID"
              />
              <SettingsRow
                icon={<Shield size={16} color={tk.text2} strokeWidth={2} />}
                label="Hide balances"
                isToggle
                toggleValue={hideBalances}
                onToggleChange={setHideBalances}
                last
              />
            </Card>
          </Animated.View>

          {/* About */}
          <Animated.View entering={FadeInDown.delay(250).duration(250)}>
            <SectionHeader title="About" />
            <Card padding={0}>
              <SettingsRow
                icon={<HelpCircle size={16} color={tk.text2} strokeWidth={2} />}
                label="Help & FAQ"
              />
              <SettingsRow
                icon={<Star size={16} color={tk.text2} strokeWidth={2} />}
                label="What's new"
              />
              <SettingsRow
                icon={<Trash2 size={16} color={tk.neg} strokeWidth={2} />}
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
