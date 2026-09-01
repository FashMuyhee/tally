import { router } from 'expo-router';
import { ArrowLeftIcon as ArrowLeft } from 'lucide-nativewind';
import React from 'react';
import { Platform, Pressable, Text, View } from 'react-native';
import { KeyboardAvoidingView, KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { StyledSafeAreaView } from '@/components/layout';
import { haptics } from '@/lib';

interface StepShellProps {
  children: React.ReactNode;
  step: number;
  total?: number;
  ctaLabel: string;
  onCta: () => void;
  ctaDisabled?: boolean;
  secondaryLabel?: string;
  onSecondary?: () => void;
  /** Quiet text-only action rendered below the CTAs (e.g. "Skip for now"). */
  skipLabel?: string;
  onSkip?: () => void;
  showBack?: boolean;
}

/** Shell for multi-step onboarding flows: progress bar, back button, primary/secondary CTAs. */
export function StepShell({
  children,
  step,
  total = 3,
  ctaLabel,
  onCta,
  ctaDisabled = false,
  secondaryLabel,
  onSecondary,
  skipLabel,
  onSkip,
  showBack = true,
}: StepShellProps) {
  return (
    <StyledSafeAreaView>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {/* Header: back button + step counter */}
        <View className="flex-row items-center px-5 pt-2 pb-4">
          {showBack ? (
            <Pressable
              onPress={() => {
                haptics.tap();
                router.back();
              }}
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

        {/* Scrollable content area */}
        <KeyboardAwareScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View className="flex-1 px-5">{children}</View>
        </KeyboardAwareScrollView>

        {/* CTA stays pinned above the keyboard */}
        <View className="px-5 pb-6 gap-3">
          {secondaryLabel && (
            <Pressable
              onPress={() => {
                haptics.tap();
                onSecondary?.();
              }}
              className="h-[52px] rounded-full border border-border2 items-center justify-center"
            >
              <Text className="text-[15px] font-geist-medium text-text2">{secondaryLabel}</Text>
            </Pressable>
          )}
          <Pressable
            onPress={() => {
              if (!ctaDisabled) {
                haptics.tap();
                onCta();
              }
            }}
            disabled={ctaDisabled}
            className={`h-14 rounded-full items-center justify-center active:opacity-85 ${ctaDisabled ? 'bg-surface3' : 'bg-text'}`}
          >
            <Text
              className={`text-[16px] font-geist-semibold ${ctaDisabled ? 'text-text3' : 'text-bg'}`}
            >
              {ctaLabel}
            </Text>
          </Pressable>
          {skipLabel && (
            <Pressable
              onPress={() => {
                haptics.tap();
                onSkip?.();
              }}
              hitSlop={8}
              className="h-10 items-center justify-center active:opacity-70"
            >
              <Text className="text-[14px] font-geist-medium text-text3">{skipLabel}</Text>
            </Pressable>
          )}
        </View>
      </KeyboardAvoidingView>
    </StyledSafeAreaView>
  );
}
