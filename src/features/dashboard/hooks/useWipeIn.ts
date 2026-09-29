import { useEffect } from 'react';
import {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

/**
 * Slides content in from the left edge of a clipping parent. Used for bars:
 * translating a full-width fill keeps its rounded end intact, where scaling it
 * would squash the radius, and it never touches layout.
 */
export function useWipeIn(distance: number, replayKey: number, delay = 0) {
  const reduceMotion = useReducedMotion();
  const t = useSharedValue(reduceMotion ? 1 : 0);

  useEffect(() => {
    if (reduceMotion) {
      t.value = 1;
      return;
    }
    t.value = 0;
    t.value = withDelay(delay, withTiming(1, { duration: 700, easing: Easing.out(Easing.cubic) }));
  }, [replayKey, reduceMotion, delay, t]);

  return useAnimatedStyle(() => ({ transform: [{ translateX: (t.value - 1) * distance }] }));
}
