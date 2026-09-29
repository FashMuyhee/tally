import React from 'react';
import {
  GestureResponderEvent,
  Pressable,
  PressableProps,
  StyleProp,
  ViewStyle,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

interface Props extends Omit<PressableProps, 'style'> {
  /** How far the element sinks while held. Cards want less travel than rows. */
  scaleTo?: number;
  /** Outer, scaled wrapper — margins and flex sizing belong here. */
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
}

// Quick and firm on the way down, a touch of give on release.
const PRESS = { damping: 40, stiffness: 700, mass: 0.6 };
const RELEASE = { damping: 18, stiffness: 320, mass: 0.7 };

/**
 * A Pressable that sinks slightly under the finger. The scale runs on the UI
 * thread, and is skipped entirely when the system asks for reduced motion.
 */
export function PressableScale({
  scaleTo = 0.97,
  style,
  onPressIn,
  onPressOut,
  children,
  ...rest
}: Props) {
  const reduceMotion = useReducedMotion();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  function handlePressIn(e: GestureResponderEvent) {
    if (!reduceMotion) scale.value = withSpring(scaleTo, PRESS);
    onPressIn?.(e);
  }

  function handlePressOut(e: GestureResponderEvent) {
    scale.value = withSpring(1, RELEASE);
    onPressOut?.(e);
  }

  return (
    <Animated.View style={[style, animatedStyle]}>
      <Pressable {...rest} onPressIn={handlePressIn} onPressOut={handlePressOut}>
        {children}
      </Pressable>
    </Animated.View>
  );
}
