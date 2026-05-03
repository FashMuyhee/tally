import { Redirect, router } from 'expo-router';
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { StyledSafeAreaView } from '@/components/layout';
import { ImportSheet, RestoreSheet, WelcomeSlider } from '@/features/onboarding/components';
import { useImport, useOnboardingGuard, useRestoreBackup } from '@/features/onboarding/hooks';
import { TallyIcon } from '@/components';

export default function Welcome() {
  const restore = useRestoreBackup();
  const importData = useImport();

  const { onboarded } = useOnboardingGuard();

  if (onboarded) return <Redirect href="/(tabs)" />;

  return (
    <>
      <StyledSafeAreaView>
        <View className="flex-1 pt-8">
          {/* Logo */}
          <Animated.View entering={FadeInDown.delay(0).duration(300)} className="px-6 mb-2">
            <TallyIcon size={56} />
          </Animated.View>

          {/* Sliding content — illustration + copy + dots */}
          <WelcomeSlider />

          {/* CTAs */}
          <Animated.View entering={FadeInDown.delay(200).duration(350)} className="px-6 gap-3 pb-8">
            <Pressable
              onPress={() => router.push('/onboarding/name')}
              className="h-14 rounded-full bg-text items-center justify-center active:opacity-85"
            >
              <Text className="text-[16px] font-geist-semibold text-bg">Get started →</Text>
            </Pressable>
            <Pressable
              onPress={restore.open}
              className="h-[52px] rounded-full border border-border2 items-center justify-center active:opacity-70"
            >
              <Text className="text-[15px] font-geist-medium text-text2">Restore from backup</Text>
            </Pressable>
            <Pressable
              onPress={importData.open}
              className="h-[44px] items-center justify-center active:opacity-70 mb-safe"
            >
              <Text className="text-[14px] font-geist-medium text-text3">Import from file</Text>
            </Pressable>
          </Animated.View>
        </View>
      </StyledSafeAreaView>

      <RestoreSheet
        visible={restore.visible}
        loadingOptions={restore.loadingOptions}
        restoring={restore.restoring}
        options={restore.options}
        onClose={restore.close}
        onRestore={restore.restore}
      />

      <ImportSheet
        visible={importData.visible}
        step={importData.step}
        preview={importData.preview}
        errorMessage={importData.errorMessage}
        onClose={importData.close}
        onConfirm={importData.confirmImport}
        onRetry={importData.retry}
      />
    </>
  );
}
