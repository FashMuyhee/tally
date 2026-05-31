import { router } from 'expo-router';
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { StyledSafeAreaView } from '@/components/layout';
import { WelcomeSlider } from '@/features/onboarding/components';
import { TallyIcon } from '@/components';

export default function Welcome() {
  return (
    <StyledSafeAreaView>
      <View className="flex-1 pt-8">
        <Animated.View entering={FadeInDown.delay(0).duration(300)} className="px-6 mb-2">
          <TallyIcon size={56} />
        </Animated.View>

        <WelcomeSlider />

        <Animated.View entering={FadeInDown.delay(200).duration(350)} className="px-6 gap-3 pb-8">
          <Pressable
            onPress={() => router.push('/onboarding/sign-up')}
            className="h-14 rounded-full bg-text items-center justify-center active:opacity-85"
          >
            <Text className="text-[16px] font-geist-semibold text-bg">Create account →</Text>
          </Pressable>
          <Pressable
            onPress={() => router.push('/onboarding/sign-in')}
            className="h-[52px] rounded-full border border-border2 items-center justify-center active:opacity-70"
          >
            <Text className="text-[15px] font-geist-medium text-text2">Sign in</Text>
          </Pressable>
        </Animated.View>
      </View>
    </StyledSafeAreaView>
  );
}
