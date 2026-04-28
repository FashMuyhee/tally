import { router } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../lib/theme';

interface StepShellProps {
  children: React.ReactNode;
  step: number;
  total?: number;
  ctaLabel: string;
  onCta: () => void;
  ctaDisabled?: boolean;
  secondaryLabel?: string;
  onSecondary?: () => void;
  showBack?: boolean;
}

export function StepShell({
  children,
  step,
  total = 3,
  ctaLabel,
  onCta,
  ctaDisabled = false,
  secondaryLabel,
  onSecondary,
  showBack = true,
}: StepShellProps) {
  const { tk } = useTheme();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: tk.bg }}>
      {/* Header */}
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 8, paddingBottom: 16 }}>
        {showBack ? (
          <Pressable
            onPress={() => router.back()}
            style={{ width: 40, height: 40, alignItems: 'center', justifyContent: 'center' }}
          >
            <ArrowLeft size={20} color={tk.text} strokeWidth={2} />
          </Pressable>
        ) : (
          <View style={{ width: 40 }} />
        )}
        <Text style={{ flex: 1, textAlign: 'center', fontSize: 11, fontFamily: 'Geist-SemiBold', letterSpacing: 1, color: tk.text3, textTransform: 'uppercase' }}>
          STEP {step} OF {total}
        </Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Progress bar */}
      <View style={{ flexDirection: 'row', paddingHorizontal: 20, gap: 6, marginBottom: 24 }}>
        {Array.from({ length: total }).map((_, i) => (
          <View
            key={i}
            style={{
              flex: 1,
              height: 3,
              borderRadius: 2,
              backgroundColor: i < step ? tk.text : tk.surface3,
            }}
          />
        ))}
      </View>

      {/* Content */}
      <View style={{ flex: 1, paddingHorizontal: 20 }}>
        {children}
      </View>

      {/* CTA */}
      <View style={{ paddingHorizontal: 20, paddingBottom: 24, gap: 12 }}>
        {secondaryLabel && (
          <Pressable
            onPress={onSecondary}
            style={{
              height: 52,
              borderRadius: 26,
              borderWidth: 1,
              borderColor: tk.border2,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text style={{ fontSize: 15, fontFamily: 'Geist-Medium', color: tk.text2 }}>
              {secondaryLabel}
            </Text>
          </Pressable>
        )}
        <Pressable
          onPress={onCta}
          disabled={ctaDisabled}
          style={({ pressed }) => ({
            height: 56,
            borderRadius: 28,
            backgroundColor: ctaDisabled ? tk.surface3 : tk.text,
            alignItems: 'center',
            justifyContent: 'center',
            opacity: pressed ? 0.85 : 1,
          })}
        >
          <Text style={{ fontSize: 16, fontFamily: 'Geist-SemiBold', color: ctaDisabled ? tk.text3 : tk.bg }}>
            {ctaLabel}
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
