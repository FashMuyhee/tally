import React, { useEffect } from 'react';
import { Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import Animated, {
  Easing,
  useAnimatedProps,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { formatAmountShort, useTheme } from '@/lib';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const SIZE = 200;
const STROKE = 12;
const r = (SIZE - STROKE) / 2;
const cx = SIZE / 2;
const cy = SIZE / 2;
const CIRCUMFERENCE = 2 * Math.PI * r;

type Props = {
  /** Progress ratio 0–1. Values above 1 render as over-budget in red. */
  pct: number;
  spent: number;
  total: number;
  color: string;
};

/**
 * Circular progress ring for a single budget.
 * Animates from 0 to `pct` on mount (and re-animates when `pct` changes).
 * Uses `transform="rotate(-90, cx, cy)"` so the arc starts at 12 o'clock,
 * consistent with the DonutChart rotation approach.
 */
export function BudgetRing({ pct, spent, total, color }: Props) {
  const { tk } = useTheme();

  // Clamp so the arc never overflows the track visually.
  const clampedPct = Math.min(pct, 1);
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withTiming(clampedPct, {
      duration: 700,
      easing: Easing.out(Easing.cubic),
    });
  }, [clampedPct]);

  const animatedProps = useAnimatedProps(() => ({
    strokeDasharray: `${progress.value * CIRCUMFERENCE} ${CIRCUMFERENCE}`,
  }));

  // Over-budget: switch arc colour to the danger token.
  const arcColor = pct > 1 ? tk.neg : color;

  return (
    <View className="items-center my-5">
      <Svg width={SIZE} height={SIZE}>
        {/* Track */}
        <Circle
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke={tk.surface3}
          strokeWidth={STROKE}
        />
        {/* Animated progress arc — rotated so it starts at 12 o'clock */}
        <AnimatedCircle
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke={arcColor}
          strokeWidth={STROKE}
          strokeDashoffset={0}
          strokeLinecap="round"
          transform={`rotate(-90, ${cx}, ${cy})`}
          animatedProps={animatedProps}
        />
      </Svg>

      <View className="absolute inset-0 items-center justify-center">
        <Text className="text-[13px] font-geist text-text3 mb-1">Spent</Text>
        <Text className="text-[32px] font-geist-mono-bold text-text tracking-[-1.5px]">
          {formatAmountShort(spent)}
        </Text>
        <Text className="text-[13px] font-geist text-text3 mt-[2px]">
          of {formatAmountShort(total)}
        </Text>
      </View>
    </View>
  );
}
