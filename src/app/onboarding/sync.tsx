import { router } from 'expo-router';
import { Check, Cloud, Lock, RefreshCw } from 'lucide-react-native';
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { StepShell } from '../../components/layout/StepShell';
import { updateUser } from '../../db/queries/users';
import { useTheme } from '../../lib/theme';
import { useAppStore } from '../../stores/useAppStore';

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
    router.replace('/(tabs)/');
  }

  async function skip() {
    await updateUser({ onboardingComplete: true });
    router.replace('/(tabs)/');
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
      <View
        style={{
          width: 56,
          height: 56,
          borderRadius: 16,
          backgroundColor: tk.accentSoft,
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 24,
        }}
      >
        <RefreshCw size={24} color={tk.accent} strokeWidth={2} />
      </View>

      <Text style={{ fontSize: 32, fontFamily: 'Geist-Bold', color: tk.text, letterSpacing: -1, marginBottom: 8 }}>
        Backup & sync.
      </Text>
      <Text style={{ fontSize: 15, fontFamily: 'Geist-Regular', color: tk.text2, marginBottom: 32, lineHeight: 22 }}>
        Keep your data safe and available on all your devices.
      </Text>

      <View style={{ gap: 10, marginBottom: 24 }}>
        {SYNC_OPTIONS.map((opt) => {
          const active = selected === opt.id;
          const IconComp = opt.icon;
          return (
            <Pressable
              key={opt.id}
              onPress={() => setSelected(opt.id)}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                padding: 16,
                borderRadius: 16,
                borderWidth: 1.5,
                borderColor: active ? tk.text : tk.border,
                backgroundColor: active ? tk.surface : tk.surface2,
              }}
            >
              <IconComp size={20} color={active ? tk.text : tk.text3} strokeWidth={2} />
              <Text style={{ flex: 1, marginLeft: 12, fontSize: 15, fontFamily: 'Geist-SemiBold', color: tk.text }}>
                {opt.label}
              </Text>
              {active && (
                <View
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: 11,
                    backgroundColor: tk.text,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Check size={12} color={tk.bg} strokeWidth={3} />
                </View>
              )}
            </Pressable>
          );
        })}
      </View>

      {/* Encryption note */}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Lock size={13} color={tk.text3} strokeWidth={2} />
        <Text style={{ fontSize: 12, fontFamily: 'Geist-Regular', color: tk.text3, flex: 1 }}>
          Your data is encrypted before leaving your device.
        </Text>
      </View>
    </StepShell>
  );
}
