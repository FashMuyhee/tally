import React, { useEffect } from 'react';
import { View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import Animated, {
  useSharedValue,
  withTiming,
  useAnimatedProps,
} from 'react-native-reanimated';
import { useTheme } from '@/lib';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

interface Segment {
  value: number;
  color: string;
}

interface DonutChartProps {
  segments: Segment[];
  size?: number;
  strokeWidth?: number;
}

export function DonutChart({ segments, size = 110, strokeWidth = 14 }: DonutChartProps) {
  const { tk } = useTheme();
  const r = (size - strokeWidth) / 2;
  const cx = size / 2;
  const cy = size / 2;
  const circumference = 2 * Math.PI * r;

  const total = segments.reduce((sum, s) => sum + s.value, 0);
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withTiming(1, { duration: 600 });
  }, []);

  // SVG arcs start at 3 o'clock; subtract a quarter-turn so the first segment starts at 12 o'clock.
  let offset = -circumference / 4;
  const segs = segments.map((seg) => {
    const pct = total > 0 ? seg.value / total : 0;
    const dashLength = pct * circumference;
    const strokeDashoffset = -offset;
    offset += dashLength;
    return { ...seg, dashLength, strokeDashoffset };
  });

  return (
    <Svg width={size} height={size}>
      {/* Track */}
      <Circle
        cx={cx}
        cy={cy}
        r={r}
        fill="none"
        stroke="var(--color-surface3)"
        strokeWidth={strokeWidth}
      />
      {segs.map((seg, i) => (
        <Circle
          key={i}
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke={seg.color}
          strokeWidth={strokeWidth}
          strokeDasharray={`${seg.dashLength} ${circumference}`}
          strokeDashoffset={seg.strokeDashoffset}
          strokeLinecap="butt"
        />
      ))}
    </Svg>
  );
}
