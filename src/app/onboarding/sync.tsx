import { router } from 'expo-router';
import {
  CheckIcon as Check,
  CloudIcon as Cloud,
  LockIcon as Lock,
  RefreshCwIcon as RefreshCw,
} from 'lucide-nativewind';
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { StepShell } from '@/features/onboarding/components';
import { getUser, updateUser } from '@/db/queries';
import { haptics, useTheme } from '@/lib';
import { useAppStore } from '@/stores';

const SYNC_OPTIONS = [
  { id: 'icloud', label: 'iCloud Drive', icon: Cloud },
  { id: 'gdrive', label: 'Google Drive', icon: Cloud },
] as const;

export default function OnboardingSync() {
  const { tk } = useTheme();
  const setUser = useAppStore((s) => s.setUser);
  const [selected, setSelected] = useState<'icloud' | 'gdrive'>('icloud');
  const [saving, setSaving] = useState(false);

  async function completeOnboarding(withSync: boolean) {
    if (saving) return;
    setSaving(true);
    await updateUser({
      onboardingComplete: true,
      ...(withSync && { syncProvider: selected, syncEnabled: true }),
    });
    // Load the fully-populated user into the store so the rest of the app
    // immediately has the name and currency the user just entered.
    const user = await getUser();
    setUser(user);
    haptics.success();
    router.replace('/(tabs)');
  }

  return (
    <StepShell
      step={3}
      ctaLabel="Finish setup →"
      onCta={() => completeOnboarding(true)}
      ctaDisabled={saving}
      secondaryLabel="Skip — keep local only"
      onSecondary={() => completeOnboarding(false)}
    >
      <View className="w-14 h-14 rounded-2xl bg-accent-soft items-center justify-center mb-6">
        <RefreshCw size={24} className="text-accent" strokeWidth={2} />
      </View>

      <Text className="text-[32px] font-geist-bold text-text tracking-[-1px] mb-2">
        Backup & sync.
      </Text>
      <Text className="text-[15px] font-geist text-text2 mb-8 leading-[22px]">
        Keep your data safe and available on all your devices.
      </Text>

      <View className="gap-[10px] mb-6">
        {SYNC_OPTIONS.map((opt) => {
          const active = selected === opt.id;
          const IconComp = opt.icon;
          return (
            <Pressable
              key={opt.id}
              onPress={() => { haptics.select(); setSelected(opt.id); }}
              className={`flex-row items-center p-4 rounded-2xl border-[1.5px] ${active ? 'border-text bg-surface' : 'border-border bg-surface2'}`}
            >
              <IconComp size={20} className={active ? 'text-text' : 'text-text3'} strokeWidth={2} />
              <Text className="flex-1 ml-3 text-[15px] font-geist-semibold text-text">
                {opt.label}
              </Text>
              {active && (
                <View className="w-[22px] h-[22px] rounded-full bg-text items-center justify-center">
                  <Check size={12} className="text-bg" strokeWidth={3} />
                </View>
              )}
            </Pressable>
          );
        })}
      </View>

      <View className="flex-row items-center gap-2">
        <Lock size={13} className="text-text3" strokeWidth={2} />
        <Text className="text-[12px] font-geist text-text3 flex-1">
          Your data is encrypted before leaving your device.
        </Text>
      </View>
    </StepShell>
  );
}
