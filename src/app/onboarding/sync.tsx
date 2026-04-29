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
import { updateUser } from '@/db/queries';
import { useTheme } from '@/lib';
import { useAppStore } from '@/stores';

const SYNC_OPTIONS = [
  { id: 'icloud', label: 'iCloud Drive', icon: Cloud },
  { id: 'gdrive', label: 'Google Drive', icon: Cloud },
] as const;

export default function OnboardingSync() {
  const { tk } = useTheme();
  const [selected, setSelected] = useState<'icloud' | 'gdrive'>('icloud');
  const setUser = useAppStore((s) => s.setUser);

  async function finish() {
    await updateUser({ onboardingComplete: true, syncProvider: selected, syncEnabled: true });
    router.replace('/(tabs)');
  }

  async function skip() {
    await updateUser({ onboardingComplete: true });
    router.replace('/(tabs)');
  }

  return (
    <StepShell
      step={3}
      ctaLabel="Finish setup →"
      onCta={finish}
      secondaryLabel="Skip — keep local only"
      onSecondary={skip}
    >
      {/* Icon */}
      <View className="w-14 h-14 rounded-2xl bg-accent-soft items-center justify-center mb-6">
        <RefreshCw size={24} className="text-accent" strokeWidth={2} />
      </View>

      <Text className="text-[32px] font-geist-bold text-text -tracking-[1px] mb-2">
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
              onPress={() => setSelected(opt.id)}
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

      {/* Encryption note */}
      <View className="flex-row items-center gap-2">
        <Lock size={13} className="text-text3" strokeWidth={2} />
        <Text className="text-[12px] font-geist text-text3 flex-1">
          Your data is encrypted before leaving your device.
        </Text>
      </View>
    </StepShell>
  );
}
