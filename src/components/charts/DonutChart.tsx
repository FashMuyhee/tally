import React from 'react';
import Svg, { Circle } from 'react-native-svg';
import { useTheme } from '@/lib';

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

  // Each segment is rotated to start where the previous one ended.
  // -90 shifts from SVG's default start (3 o'clock) to 12 o'clock.
  let cumulativeDeg = -90;
  const segs = segments.map((seg) => {
    const pct = total > 0 ? seg.value / total : 0;
    const dashLength = pct * circumference;
    const rotation = cumulativeDeg;
    cumulativeDeg += pct * 360;
    return { ...seg, dashLength, rotation };
  });

  return (
    <Svg width={size} height={size}>
      <Circle cx={cx} cy={cy} r={r} fill="none" stroke={tk.surface3} strokeWidth={strokeWidth} />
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
          strokeDashoffset={0}
          transform={`rotate(${seg.rotation}, ${cx}, ${cy})`}
          strokeLinecap="butt"
        />
      ))}
    </Svg>
  );
}
