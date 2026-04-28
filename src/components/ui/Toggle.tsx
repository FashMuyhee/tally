import React, { useEffect } from 'react';
import { Pressable } from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { useTheme } from '../../lib/theme';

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

  const trackBg = value ? tk.accent : tk.surface3;

  return (
    <Pressable
      onPress={() => onValueChange(!value)}
      style={{
        width: 44,
        height: 26,
        borderRadius: 13,
        backgroundColor: trackBg,
        justifyContent: 'center',
      }}
    >
      <Animated.View
        style={[
          {
            width: 20,
            height: 20,
            borderRadius: 10,
            backgroundColor: value ? tk.accentText : tk.text2,
          },
          thumbStyle,
        ]}
      />
    </Pressable>
  );
}
