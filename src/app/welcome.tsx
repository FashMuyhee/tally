import { router } from 'expo-router';
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { StyledSafeAreaView } from '@/components/layout';
import { TallyIcon } from '@/components/icons';
import { RestoreSheet } from '@/features/onboarding/components';
import { useRestoreBackup } from '@/features/onboarding/hooks';

export default function Welcome() {
  const restore = useRestoreBackup();

  return (
    <>
      <StyledSafeAreaView>
        <View className="flex-1 px-6 pt-8">
          {/* Logo */}
          <Animated.View entering={FadeInDown.delay(0).duration(300)}>
            <TallyIcon size={56} />
          </Animated.View>

          {/* Illustration area */}
          <View className="flex-1 items-center justify-center relative">
            {/* Soft circle */}
            <View className="absolute w-[200px] h-[200px] rounded-full bg-accent-soft" />

            {/* Floating card 1 */}
            <Animated.View
              entering={FadeInDown.delay(200).duration(400)}
              className="absolute top-[10%] left-[5%] bg-surface rounded-2xl p-3.5 border border-border shadow-sm shadow-black/5 min-w-[160px]"
            >
              <Text className="text-[12px] font-geist-medium text-text3">Groceries</Text>
              <Text className="text-[18px] font-geist-mono-bold text-text mt-[2px] tracking-[-1px]">
                ₦14,200
              </Text>
              <View className="h-1 bg-surface3 rounded-full mt-2">
                <View className="h-1 w-[72%] bg-accent-soft rounded-full" />
              </View>
            </Animated.View>

            {/* Floating card 2 */}
            <Animated.View
              entering={FadeInDown.delay(350).duration(400)}
              className="absolute bottom-[12%] right-[2%] bg-surface rounded-2xl p-3.5 border border-border shadow-sm shadow-black/5 min-w-[160px]"
            >
              <Text className="text-[12px] font-geist-medium text-text3">Saved this month</Text>
              <Text className="text-[18px] font-geist-mono-bold text-pos mt-[2px] tracking-[-1px]">
                +₦84,300
              </Text>
            </Animated.View>

            {/* Coin */}
            <Animated.View
              entering={FadeInDown.delay(500).duration(300)}
              className="w-[52px] h-[52px] rounded-full bg-accent items-center justify-center"
            >
              <Text className="text-[22px] text-accent-text font-geist-mono-bold">₦</Text>
            </Animated.View>
          </View>

          {/* Copy */}
          <Animated.View entering={FadeInDown.delay(150).duration(400)} className="mb-8">
            <Text className="text-[40px] font-geist-bold text-text tracking-[-1.6px] leading-[46px] mb-3">
              {'Money,\nmade quiet.'}
            </Text>
            <Text className="text-[15px] font-geist text-text2 leading-[22px]">
              Track every naira, set gentle limits, and watch your savings grow without the noise.
            </Text>
          </Animated.View>

          {/* Dot indicators */}
          <View className="flex-row gap-[6px] mb-6 justify-center">
            {[0, 1, 2].map((i) => (
              <View
                key={i}
                className={`h-[6px] rounded-full ${i === 0 ? 'w-5 bg-text' : 'w-[6px] bg-surface3'}`}
              />
            ))}
          </View>

          {/* CTAs */}
          <View className="gap-3 pb-8">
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
          </View>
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
    </>
  );
}
