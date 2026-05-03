import { useNavigation } from 'expo-router';
import { CommonActions } from '@react-navigation/native';
import {
  CloudIcon as Cloud,
  HardDriveIcon as HardDrive,
  LockIcon as Lock,
  RefreshCwIcon as RefreshCw,
} from 'lucide-nativewind';
import React, { useState } from 'react';
import { Platform, Pressable, Text, View } from 'react-native';
import { StepShell } from '@/features/onboarding/components';
import { getUser, updateUser } from '@/db/queries';
import { haptics } from '@/lib';
import { useAppStore } from '@/stores';

const OPTIONS = [
  {
    id: 'local',
    title: 'Local only',
    description: `Backups saved on-device. Visible in the Files app ${
      Platform.OS === 'android' ? ` ` : ` - iCloud picks them up if you have it on.`
    }`,
    icon: HardDrive,
  },
  {
    id: 'online',
    title: 'Local + Online',
    description:
      'Also uploads to Firebase Storage using an anonymous device ID. No account needed.',
    icon: Cloud,
  },
] as const;

type BackupChoice = 'local' | 'online';

export default function OnboardingSync() {
  const navigation = useNavigation();
  const setUser = useAppStore((s) => s.setUser);
  const setOnlineBackupEnabled = useAppStore((s) => s.setOnlineBackupEnabled);
  const [selected, setSelected] = useState<BackupChoice>('local');
  const [saving, setSaving] = useState(false);

  async function completeOnboarding(withBackup: boolean) {
    if (saving) return;
    setSaving(true);
    const onlineEnabled = withBackup && selected === 'online';
    await updateUser({
      onboardingComplete: true,
      onlineBackupEnabled: onlineEnabled,
    });
    if (onlineEnabled) setOnlineBackupEnabled(true);
    const user = await getUser();
    setUser(user);
    haptics.success();
    navigation.dispatch(
      CommonActions.reset({ index: 0, routes: [{ name: '(tabs)' }] })
    );
  }

  return (
    <StepShell
      step={3}
      ctaLabel="Finish setup →"
      onCta={() => completeOnboarding(true)}
      ctaDisabled={saving}
      secondaryLabel="Skip for now"
      onSecondary={() => completeOnboarding(false)}
    >
      <View className="w-14 h-14 rounded-2xl bg-accent-soft items-center justify-center mb-6">
        <RefreshCw size={24} className="text-accent" strokeWidth={2} />
      </View>

      <Text className="text-[32px] font-geist-bold text-text tracking-[-1px] mb-2">
        Backup & restore.
      </Text>
      <Text className="text-[15px] font-geist text-text2 mb-8 leading-[22px]">
        Choose how Tally protects your data. You can change this anytime in Settings.
      </Text>

      <View className="gap-3 mb-6">
        {OPTIONS.map((opt) => {
          const active = selected === opt.id;
          const Icon = opt.icon;
          return (
            <Pressable
              key={opt.id}
              onPress={() => {
                haptics.select();
                setSelected(opt.id);
              }}
              className={`p-4 rounded-2xl border-[1.5px] gap-2 ${active ? 'border-text bg-surface' : 'border-border bg-surface2'}`}
            >
              <View className="flex-row items-center gap-2">
                <Icon size={18} className={active ? 'text-text' : 'text-text3'} strokeWidth={2} />
                <Text className="text-[15px] font-geist-semibold text-text">{opt.title}</Text>
              </View>
              <Text className="text-[13px] font-geist text-text3 leading-[19px]">
                {opt.description}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View className="flex-row items-center gap-2">
        <Lock size={13} className="text-text3" strokeWidth={2} />
        <Text className="text-[12px] font-geist text-text3 flex-1">
          Your data never leaves your device without your action.
        </Text>
      </View>
    </StepShell>
  );
}
