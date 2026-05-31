import { router } from 'expo-router';
import { ArrowLeftIcon as ArrowLeft } from 'lucide-nativewind';
import React from 'react';
import { Platform, Pressable, Text, View } from 'react-native';
import { KeyboardAvoidingView, KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { StyledSafeAreaView } from '@/components/layout';
import { haptics } from '@/lib';

interface AuthShellProps {
  children: React.ReactNode;
  ctaLabel: string;
  onCta: () => void;
  ctaDisabled?: boolean;
  showBack?: boolean;
}

/** Shell for standalone auth screens — no step indicator, keyboard-aware layout. */
export function AuthShell({
  children,
  ctaLabel,
  onCta,
  ctaDisabled = false,
  showBack = true,
}: AuthShellProps) {
  return (
    <StyledSafeAreaView>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {showBack && (
          <View className="px-5 pt-2 pb-4">
            <Pressable
              onPress={() => {
                haptics.tap();
                router.back();
              }}
              className="w-10 h-10 items-center justify-center"
            >
              <ArrowLeft size={20} className="text-text" strokeWidth={2} />
            </Pressable>
          </View>
        )}

        <KeyboardAwareScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View className="flex-1 px-5">{children}</View>
        </KeyboardAwareScrollView>

        <View className="px-5 pb-6">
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
        </View>
      </KeyboardAvoidingView>
    </StyledSafeAreaView>
  );
}
