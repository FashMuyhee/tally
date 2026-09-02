import { WalletIcon as Wallet } from 'lucide-nativewind';
import React from 'react';
import { Text, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { CoiledArrow } from './CoiledArrow';
import { SetupOptions } from './SetupOptions';

interface Props {
  name: string;
}

/**
 * What a brand-new account sees instead of the card stack.
 *
 * Rendering the real dashboard against an empty database produced four stacked
 * negatives — a zero balance, "no budget set", "no spending yet", "no
 * transactions yet" — which reads as a broken app rather than a new one. This
 * replaces all of it with the two actions that fill the dashboard in.
 */
export function DashboardFirstRun({ name }: Props) {
  const firstName = name.split(' ')[0];

  return (
    <View className="px-5 pt-2">
      <Animated.View entering={FadeIn.duration(400)}>
        <View className="w-14 h-14 rounded-[18px] bg-accent-soft items-center justify-center mb-6">
          <Wallet size={26} strokeWidth={1.6} className="text-accent" />
        </View>

        <Text className="text-[28px] font-geist-bold text-text tracking-[-1px] mb-3">
          Welcome, {firstName}.
        </Text>
        <Text className="text-[15px] font-geist text-text2 leading-[23px]">
          Tally keeps a quiet running total of what you earn, what you spend, and what is left.
        </Text>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(160).duration(360)} className="mt-8">
        <Text className="text-[11px] font-geist-semibold tracking-[0.8px] text-text3 uppercase">
          Start here
        </Text>

        {/* Inset so the tip, which sits about 85% across the box, lands on the
            first option's title rather than beside the card. */}
        <View className="ml-1 -mt-1 -mb-2">
          <CoiledArrow width={90} height={68} />
        </View>

        <SetupOptions />

        <Text className="text-[12.5px] font-geist text-text3 text-center leading-[18px] mt-5">
          Either one first. The dashboard fills in as you go.
        </Text>
      </Animated.View>
    </View>
  );
}
