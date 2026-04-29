import { router } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { StyledSafeAreaView } from './StyledSafeAreaView';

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

/**
 * A shell component for multi-step onboarding or wizard flows.
 * Includes a progress indicator, back button, and primary/secondary actions.
 */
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
  return (
    <StyledSafeAreaView className="flex-1 bg-bg">
      {/* Header */}
      <View className="flex-row items-center px-5 pt-2 pb-4">
        {showBack ? (
          <Pressable
            onPress={() => router.back()}
            className="w-10 h-10 items-center justify-center"
          >
            <ArrowLeft size={20} className="text-text" strokeWidth={2} />
          </Pressable>
        ) : (
          <View className="w-10" />
        )}
        <Text className="flex-1 text-center text-[11px] font-geist-semibold tracking-[1px] text-text3 uppercase">
          STEP {step} OF {total}
        </Text>
        <View className="w-10" />
      </View>

      {/* Progress bar */}
      <View className="flex-row px-5 gap-[6px] mb-6">
        {Array.from({ length: total }).map((_, i) => (
          <View
            key={i}
            className={`flex-1 h-[3px] rounded-full ${i < step ? 'bg-text' : 'bg-surface3'}`}
          />
        ))}
      </View>

      {/* Content */}
      <View className="flex-1 px-5">
        {children}
      </View>

      {/* CTA */}
      <View className="px-5 pb-6 gap-3">
        {secondaryLabel && (
          <Pressable
            onPress={onSecondary}
            className="h-[52px] rounded-full border border-border2 items-center justify-center"
          >
            <Text className="text-[15px] font-geist-medium text-text2">
              {secondaryLabel}
            </Text>
          </Pressable>
        )}
        <Pressable
          onPress={onCta}
          disabled={ctaDisabled}
          className={`h-14 rounded-full items-center justify-center active:opacity-85 ${ctaDisabled ? 'bg-surface3' : 'bg-text'}`}
        >
          <Text className={`text-[16px] font-geist-semibold ${ctaDisabled ? 'text-text3' : 'text-bg'}`}>
            {ctaLabel}
          </Text>
        </Pressable>
      </View>
    </StyledSafeAreaView>
  );
}
