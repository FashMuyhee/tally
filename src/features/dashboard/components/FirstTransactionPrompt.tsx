import React from 'react';
import { Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { CoiledArrow } from './CoiledArrow';

/**
 * The step after a budget exists but nothing has been logged against it. The
 * balance and budget cards are meaningful by now, so this replaces only the
 * two cards that would still be empty.
 */
export function FirstTransactionPrompt() {
  return (
    <Animated.View entering={FadeInDown.delay(220).duration(340)} className="items-center pt-6">
      <Text className="text-[17px] font-geist-semibold text-text text-center mb-2">
        Budget set. Now log something.
      </Text>
      <Text className="text-[13px] font-geist text-text3 text-center leading-[20px] max-w-[290px]">
        Every expense you add updates your balance and counts down what is left to spend this month.
      </Text>

      <Text className="mt-4 text-[13px] font-geist-medium text-text2">
        Tap + below to add your first one
      </Text>

      {/* The tip sits right of this box's centre, so nudge the box left to land
          it over the centred FAB rather than beside it. */}
      <View className="mt-1" style={{ marginLeft: -56 }}>
        <CoiledArrow width={104} height={80} />
      </View>
    </Animated.View>
  );
}
