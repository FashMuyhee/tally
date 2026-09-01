import React, { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useTheme } from '@/lib';

interface ProgressProps {
  value: number; // 0 to 1
  color?: string;
  height?: number;
  radius?: number;
  animate?: boolean;
}

export function Progress({ value, color, height = 8, radius = 4, animate = true }: ProgressProps) {
  const { tk } = useTheme();
  const fillColor = color ?? tk.accent;
  // A NaN/Infinity value (e.g. a spent/budget ratio where budget is 0) would reach
  // the width string as "NaN%" and paint a full bar. Clamp it to a valid 0–1 range.
  const safeValue = Number.isFinite(value) ? Math.min(Math.max(value, 0), 1) : 0;
  const widthPct = useSharedValue(animate ? 0 : safeValue);

  useEffect(() => {
    if (animate) {
      widthPct.value = withTiming(safeValue, { duration: 500 });
    } else {
      widthPct.value = safeValue;
    }
  }, [safeValue]);

  const fillStyle = useAnimatedStyle(() => ({
    width: `${widthPct.value * 100}%`,
  }));

  return (
    <View className="bg-surface3 overflow-hidden" style={{ height, borderRadius: radius }}>
      <Animated.View
        style={[{ height, backgroundColor: fillColor, borderRadius: radius }, fillStyle]}
      />
    </View>
  );
}
