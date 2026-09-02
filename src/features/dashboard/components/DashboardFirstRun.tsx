import { router } from 'expo-router';
import { WalletIcon as Wallet } from 'lucide-nativewind';
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { Button } from '@/components/ui';
import { haptics } from '@/lib';
import { CoiledArrow } from './CoiledArrow';

interface Props {
  name: string;
}

/**
 * What a brand-new account sees instead of the card stack.
 *
 * Rendering the real dashboard against an empty database produced four stacked
 * negatives — a zero balance, "no budget set", "no spending yet", "no
 * transactions yet" — which reads as a broken app rather than a new one. This
 * replaces all of it with the single next action.
 */
export function DashboardFirstRun({ name }: Props) {
  const firstName = name.split(' ')[0];

  return (
    <View className="px-6 pt-2">
      <Animated.View entering={FadeIn.duration(400)}>
        <View className="w-14 h-14 rounded-[18px] bg-accent-soft items-center justify-center mb-6">
          <Wallet size={26} strokeWidth={1.6} className="text-accent" />
        </View>

        <Text className="text-[26px] font-geist-bold text-text tracking-[-0.8px] mb-3">
          Welcome, {firstName}.
        </Text>
        <Text className="text-[15px] font-geist text-text2 leading-[23px]">
          Tally keeps a quiet running total of what you earn, what you spend, and what is left.
          Nothing here is filled in yet, because nothing has been logged.
        </Text>
      </Animated.View>

      <View className="h-px bg-border my-7" />

      <Animated.View entering={FadeInDown.delay(160).duration(360)}>
        <Text className="text-[11px] font-geist-semibold tracking-[0.8px] text-text3 uppercase mb-2">
          Start here
        </Text>
        <Text className="text-[18px] font-geist-semibold text-text mb-2">
          Set your first budget
        </Text>
        <Text className="text-[14px] font-geist text-text3 leading-[21px]">
          A budget is the number everything else is measured against. Pick a category, pick a limit
          for the month, and Tally counts down from it as you spend.
        </Text>

        <View className="pl-6 mt-3 -mb-3">
          <CoiledArrow />
        </View>

        <Button
          label="Create your first budget"
          size="large"
          onPress={() => {
            haptics.tap();
            router.push('/budget/add' as never);
          }}
        />

        <Pressable
          onPress={() => {
            haptics.tap();
            router.push('/(modals)/add-transaction' as never);
          }}
          accessibilityRole="button"
          className="mt-4 py-2 items-center"
          style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
        >
          <Text className="text-[13px] font-geist-medium text-text3">
            Or log a transaction first
          </Text>
        </Pressable>
      </Animated.View>
    </View>
  );
}
