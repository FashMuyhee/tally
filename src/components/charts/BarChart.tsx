import React, { useEffect } from 'react';
import { Text, View } from 'react-native';
import Animated, {
  useSharedValue,
  withDelay,
  withTiming,
  useAnimatedStyle,
} from 'react-native-reanimated';
import { useTheme } from '../../lib/theme';
import { formatAmountShort } from '../../lib/format';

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

function Bar({ value, maxValue, active, index, color, trackColor, height }: {
  value: number;
  maxValue: number;
  active?: boolean;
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
    <View style={{ height, justifyContent: 'flex-end', alignItems: 'center' }}>
      <View style={{ width: 28, height, backgroundColor: trackColor, borderRadius: 6, justifyContent: 'flex-end', overflow: 'hidden' }}>
        <Animated.View style={[{ width: 28, backgroundColor: color, borderRadius: 6 }, animStyle]} />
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
        <View style={{ alignItems: 'center', marginBottom: 12 }}>
          <Text style={{ fontSize: 12, fontFamily: 'Geist-Medium', color: tk.text3 }}>
            {activeItem.label}
          </Text>
          <Text style={{ fontSize: 16, fontFamily: 'GeistMono-SemiBold', color: tk.text, marginTop: 2 }}>
            {formatAmountShort(activeItem.value, symbol)}
          </Text>
        </View>
      )}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        {data.map((item, i) => (
          <View key={item.label} style={{ alignItems: 'center', gap: 6 }}>
            <Bar
              value={item.value}
              maxValue={maxValue}
              active={item.active}
              index={i}
              color={item.active ? tk.accent : tk.surface3}
              trackColor={tk.surface2}
              height={height}
            />
            <Text style={{ fontSize: 10, fontFamily: 'Geist-Medium', color: tk.text3 }}>
              {item.label}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}
