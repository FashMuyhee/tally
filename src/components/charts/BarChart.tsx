import React, { useEffect } from 'react';
import { Text, View } from 'react-native';
import Animated, {
  useSharedValue,
  withDelay,
  withTiming,
  useAnimatedStyle,
} from 'react-native-reanimated';
import { formatAmountShort, useTheme } from '@/lib';

interface BarData {
  label: string;
  value: number;
  active?: boolean;
}

interface BarChartProps {
  data: BarData[];
  height?: number;
  symbol?: string;
}

function Bar({ value, maxValue, index, color, trackColor, height }: {
  value: number;
  maxValue: number;
  index: number;
  color: string;
  trackColor: string;
  height: number;
}) {
  const pct = maxValue > 0 ? value / maxValue : 0;
  const barHeight = useSharedValue(0);

  useEffect(() => {
    barHeight.value = withDelay(index * 60, withTiming(pct * height, { duration: 400 }));
  }, [value, maxValue]);

  const animStyle = useAnimatedStyle(() => ({ height: barHeight.value }));

  return (
    <View className="items-center justify-end" style={{ height }}>
      <View
        className="w-7 rounded-md justify-end overflow-hidden"
        style={{ height, backgroundColor: trackColor }}
      >
        <Animated.View
          className="w-7 rounded-md"
          style={[{ backgroundColor: color }, animStyle]}
        />
      </View>
    </View>
  );
}

export function BarChart({ data, height = 120, symbol = '₦' }: BarChartProps) {
  const { tk } = useTheme();
  const maxValue = Math.max(...data.map((d) => d.value), 1);
  const activeItem = data.find((d) => d.active);

  return (
    <View>
      {activeItem && (
        <View className="items-center mb-3">
          <Text className="text-[12px] font-geist-medium text-text3">
            {activeItem.label}
          </Text>
          <Text className="text-[16px] font-geist-mono-semibold text-text mt-[2px]">
            {formatAmountShort(activeItem.value, symbol)}
          </Text>
        </View>
      )}
      <View className="flex-row justify-between items-end">
        {data.map((item, i) => (
          <View key={item.label} className="items-center gap-[6px]">
            <Bar
              value={item.value}
              maxValue={maxValue}
              index={i}
              color={item.active ? 'var(--color-accent)' : 'var(--color-surface3)'}
              trackColor="var(--color-surface2)"
              height={height}
            />
            <Text className="text-[10px] font-geist-medium text-text3">
              {item.label}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}
