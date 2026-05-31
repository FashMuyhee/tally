import React from 'react';
import { View } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withRepeat, withTiming } from 'react-native-reanimated';
import { useTheme } from '@/lib';

interface ShimmerProps {
  width?: number | string;
  height: number;
  borderRadius?: number;
  style?: any;
}

export function Shimmer({ width = '100%', height, borderRadius = 8, style }: ShimmerProps) {
  const { tk } = useTheme();
  const opacity = useSharedValue(0.5);

  React.useEffect(() => {
    opacity.value = withRepeat(
      withTiming(1, { duration: 1000 }),
      -1,
      true
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        {
          width,
          height,
          borderRadius,
          backgroundColor: tk.surface3,
        },
        animatedStyle,
        style,
      ]}
    />
  );
}

export function ShimmerPlaceholder() {
  return (
    <View className="gap-3">
      {Array.from({ length: 4 }).map((_, i) => (
        <View key={i} className="gap-2">
          <Shimmer height={12} width="40%" borderRadius={4} />
          <Shimmer height={16} borderRadius={4} />
        </View>
      ))}
    </View>
  );
}

export function ShimmerCard() {
  return (
    <View className="bg-surface rounded-2xl p-4 gap-3">
      <Shimmer height={20} width="60%" borderRadius={4} />
      <Shimmer height={32} borderRadius={4} />
      <Shimmer height={12} width="80%" borderRadius={4} />
    </View>
  );
}

export function ShimmerRow() {
  return (
    <View className="flex-row items-center justify-between gap-3 p-3 bg-surface rounded-2xl">
      <View className="gap-2 flex-1">
        <Shimmer height={14} width="60%" borderRadius={4} />
        <Shimmer height={16} width="80%" borderRadius={4} />
      </View>
      <Shimmer width={40} height={40} borderRadius={8} />
    </View>
  );
}

export function ShimmerList({ count = 4 }: { count?: number }) {
  return (
    <View className="gap-3">
      {Array.from({ length: count }).map((_, i) => (
        <ShimmerRow key={i} />
      ))}
    </View>
  );
}
