import { router } from 'expo-router';
import React, { useEffect } from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import { haptics } from '@/lib';

/** Heights in points. The tallest is the highlighted one, as in the real chart. */
const BARS = [26, 42, 34, 56, 38, 68];
const TALLEST = Math.max(...BARS);

/** One bar. Owns its own hooks so the parent never calls them inside a map. */
function GrowBar({ index, height }: { index: number; height: number }) {
  const grown = useSharedValue(0);

  useEffect(() => {
    grown.value = withDelay(
      120 + index * 90,
      withTiming(1, { duration: 620, easing: Easing.out(Easing.cubic) }),
    );
  }, [grown, index]);

  const style = useAnimatedStyle(() => ({ height: grown.value * height }));
  const highlighted = height === TALLEST;

  return (
    <Animated.View
      className={`w-[18px] rounded-t-[5px] ${highlighted ? 'bg-accent' : 'bg-accent-soft'}`}
      style={style}
    />
  );
}

/**
 * What Insights shows before anything has been recorded. The period selector is
 * deliberately not rendered above this: with no transactions there is nothing
 * to filter, and three tabs over three empty charts is a dead end.
 */
export function InsightsEmptyState() {
  return (
    <View className="items-center px-8 pt-10">
      <Animated.View
        entering={FadeIn.duration(300)}
        className="flex-row items-end gap-[10px] h-[72px] mb-8"
      >
        {BARS.map((height, i) => (
          <GrowBar key={i} index={i} height={height} />
        ))}
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(240).duration(360)} className="items-center">
        <Text className="text-[19px] font-geist-semibold text-text text-center mb-2">
          Nothing to chart yet
        </Text>
        <Text className="text-[13.5px] font-geist text-text3 text-center leading-[21px] max-w-[290px]">
          Insights compares what you spend across weeks, months and years. Log a few transactions
          and the patterns turn up here on their own.
        </Text>

        <Pressable
          onPress={() => {
            haptics.tap();
            router.push('/(modals)/add-transaction' as never);
          }}
          accessibilityRole="button"
          className="mt-7 h-11 px-6 rounded-[22px] bg-accent items-center justify-center"
          style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
        >
          <Text className="text-[14px] font-geist-semibold text-accent-text">
            Add a transaction
          </Text>
        </Pressable>
      </Animated.View>
    </View>
  );
}
