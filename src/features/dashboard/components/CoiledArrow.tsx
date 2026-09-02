import React, { useEffect } from 'react';
import Animated, {
  Easing,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { useTheme } from '@/lib';

const AnimatedPath = Animated.createAnimatedComponent(Path);

/** A hand-drawn curl that sweeps down into whatever sits directly below it. */
const CURVE = 'M14 6C3 33 24 55 55 53c27-2 45 6 47 22';
const HEAD = 'M93 63l9 15 10-13';

// Both are comfortable overestimates of the real path lengths — the dash only
// has to be long enough to hide the stroke completely at full offset.
const CURVE_DASH = 200;
const HEAD_DASH = 40;

interface Props {
  width?: number;
  height?: number;
  color?: string;
}

/**
 * Draws itself in on mount, then keeps a slow bob going so the eye is pulled
 * to the control it points at. Deliberately not a straight arrow: the curl
 * reads as a margin note rather than as chrome.
 */
export function CoiledArrow({ width = 120, height = 92, color }: Props) {
  const { tk } = useTheme();
  const curve = useSharedValue(CURVE_DASH);
  const head = useSharedValue(HEAD_DASH);
  const bob = useSharedValue(0);

  useEffect(() => {
    curve.value = withTiming(0, { duration: 700, easing: Easing.out(Easing.cubic) });
    head.value = withDelay(560, withTiming(0, { duration: 240, easing: Easing.out(Easing.quad) }));
    bob.value = withDelay(
      920,
      withRepeat(
        withSequence(
          withTiming(5, { duration: 900, easing: Easing.inOut(Easing.sin) }),
          withTiming(0, { duration: 900, easing: Easing.inOut(Easing.sin) }),
        ),
        -1,
        false,
      ),
    );
  }, [curve, head, bob]);

  const curveProps = useAnimatedProps(() => ({ strokeDashoffset: curve.value }));
  const headProps = useAnimatedProps(() => ({ strokeDashoffset: head.value }));
  const bobStyle = useAnimatedStyle(() => ({ transform: [{ translateY: bob.value }] }));

  const stroke = color ?? tk.accent;

  return (
    <Animated.View style={bobStyle} pointerEvents="none" accessibilityElementsHidden>
      <Svg width={width} height={height} viewBox="0 0 120 92" fill="none">
        <AnimatedPath
          d={CURVE}
          stroke={stroke}
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeDasharray={CURVE_DASH}
          animatedProps={curveProps}
        />
        <AnimatedPath
          d={HEAD}
          stroke={stroke}
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={HEAD_DASH}
          animatedProps={headProps}
        />
      </Svg>
    </Animated.View>
  );
}
