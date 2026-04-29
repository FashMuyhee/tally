import React, { useEffect } from 'react';
import { Pressable } from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { useTheme } from '@/lib';

interface ToggleProps {
  value: boolean;
  onValueChange: (v: boolean) => void;
}

export function Toggle({ value, onValueChange }: ToggleProps) {
  const { tk } = useTheme();
  const translateX = useSharedValue(value ? 20 : 2);

  useEffect(() => {
    translateX.value = withSpring(value ? 20 : 2, { damping: 20, stiffness: 300 });
  }, [value]);

  const thumbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  const trackBg = value ? 'var(--color-accent)' : 'var(--color-surface3)';
  const thumbBg = value ? 'var(--color-accent-text)' : 'var(--color-text2)';

  return (
    <Pressable
      onPress={() => onValueChange(!value)}
      className="w-11 h-[26px] rounded-[13px] justify-center"
      style={{ backgroundColor: trackBg }}
    >
      <Animated.View
        className="w-5 h-5 rounded-full"
        style={[
          { backgroundColor: thumbBg },
          thumbStyle,
        ]}
      />
    </Pressable>
  );
}
