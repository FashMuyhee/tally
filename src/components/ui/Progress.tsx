import React, { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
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
  const widthPct = useSharedValue(animate ? 0 : Math.min(value, 1));

  useEffect(() => {
    if (animate) {
      widthPct.value = withTiming(Math.min(value, 1), { duration: 500 });
    } else {
      widthPct.value = Math.min(value, 1);
    }
  }, [value]);

  const fillStyle = useAnimatedStyle(() => ({
    width: `${widthPct.value * 100}%`,
  }));

  return (
    <View
      className="bg-surface3 overflow-hidden"
      style={{ height, borderRadius: radius }}
    >
      <Animated.View
        style={[
          { height, backgroundColor: fillColor, borderRadius: radius },
          fillStyle,
        ]}
      />
    </View>
  );
}
