import React, { useEffect, useState } from 'react';
import { LayoutChangeEvent, Pressable, Text, View } from 'react-native';
import Animated, {
  useSharedValue,
  withDelay,
  withTiming,
  useAnimatedStyle,
  FadeIn,
  FadeOut,
} from 'react-native-reanimated';
import { useTheme } from '@/lib';
import { Money } from '@/components/ui';

export interface BarData {
  label: string;
  value: number;
  /** When true the bar renders in the accent color on initial paint. */
  active?: boolean;
}

interface BarChartProps {
  data: BarData[];
  height?: number;
  symbol?: string;
  color?: string;
  trackColor?: string;
}

// ---------------------------------------------------------------------------
// Individual animated bar
// ---------------------------------------------------------------------------

function Bar({
  value,
  maxValue,
  index,
  color,
  trackColor,
  height,
  selected,
  onPress,
}: {
  value: number;
  maxValue: number;
  index: number;
  color: string;
  trackColor: string;
  height: number;
  selected: boolean;
  onPress: () => void;
}) {
  const pct = maxValue > 0 ? value / maxValue : 0;
  const barHeight = useSharedValue(0);

  useEffect(() => {
    barHeight.value = withDelay(index * 60, withTiming(pct * height, { duration: 400 }));
  }, [value, maxValue]);

  const animStyle = useAnimatedStyle(() => ({ height: barHeight.value }));

  return (
    <Pressable onPress={onPress} className="items-center justify-end" style={{ height }}>
      <View
        className="w-7 rounded-md justify-end overflow-hidden"
        style={{ height, backgroundColor: trackColor }}
      >
        <Animated.View
          className="w-7 rounded-md"
          style={[
            {
              backgroundColor: color,
              opacity: selected ? 1 : 0.55,
            },
            animStyle,
          ]}
        />
      </View>
    </Pressable>
  );
}

// ---------------------------------------------------------------------------
// Tooltip bubble
// ---------------------------------------------------------------------------

interface TooltipProps {
  label: string;
  value: number;
  symbol: string;
  /** Left offset of the bar centre in the chart container */
  x: number;
  chartWidth: number;
}

/**
 * Vertical space the tooltip bubble occupies above the bars. The bubble is
 * absolutely positioned, so the chart reserves this much margin — otherwise it
 * paints over whatever sits above it (it covered the "vs last month" line).
 */
const TOOLTIP_CLEARANCE = 48;

function Tooltip({ label, value, symbol, x, chartWidth }: TooltipProps) {
  const BUBBLE_W = 90;
  // Clamp so the bubble never bleeds off either edge
  const left = Math.min(Math.max(x - BUBBLE_W / 2, 0), chartWidth - BUBBLE_W);

  return (
    <Animated.View
      entering={FadeIn.duration(150)}
      exiting={FadeOut.duration(120)}
      className="absolute bg-text rounded-[10px] px-3 py-[6px]"
      style={{ left, width: BUBBLE_W, top: -TOOLTIP_CLEARANCE }}
    >
      <Text className="text-[10px] font-geist text-bg text-center" numberOfLines={1}>
        {label}
      </Text>
      <Text className="text-[13px] font-geist-mono-semibold text-bg text-center" numberOfLines={1}>
        <Money value={value} symbol={symbol} short />
      </Text>
      {/* Caret */}
      <View
        className="absolute bottom-[-5px] w-[10px] h-[10px] bg-text"
        style={{
          left: BUBBLE_W / 2 - 5,
          transform: [{ rotate: '45deg' }],
          borderRadius: 2,
        }}
      />
    </Animated.View>
  );
}

// ---------------------------------------------------------------------------
// BarChart
// ---------------------------------------------------------------------------

/** Bar chart with press-to-select tooltip. */
export function BarChart({ data, height = 120, symbol = '₦', color, trackColor }: BarChartProps) {
  const { tk } = useTheme();
  const [selectedIndex, setSelectedIndex] = useState<number | null>(() => {
    const i = data.findIndex((d) => d.active);
    return i >= 0 ? i : null;
  });
  const [chartWidth, setChartWidth] = useState(0);

  // Re-seed the selection whenever the dataset itself changes (e.g. switching
  // period on Insights). A useState initialiser only runs on mount, so the
  // selection used to go stale — showing "Apr" while "Sep" was the active bar.
  // Keyed on the labels + active index so a manual tap survives re-renders that
  // pass an equivalent dataset. Reset during render, not in an effect: shaking
  // into privacy mode swaps in decoy data with fewer bars, and the one render
  // with the old index read past the end of the array and crashed the app.
  const activeIndex = data.findIndex((d) => d.active);
  const dataKey = `${data.map((d) => d.label).join('|')}#${activeIndex}`;
  const [seenKey, setSeenKey] = useState(dataKey);
  if (seenKey !== dataKey) {
    setSeenKey(dataKey);
    setSelectedIndex(activeIndex >= 0 ? activeIndex : null);
  }

  const barColor = color || tk.accent;
  const barTrackColor = trackColor || tk.surface2;
  const maxValue = Math.max(...data.map((d) => d.value), 1);

  // Bar centres are evenly spaced across the chart width
  function barCentreX(index: number): number {
    if (chartWidth === 0 || data.length === 0) return 0;
    const slotW = chartWidth / data.length;
    return slotW * index + slotW / 2;
  }

  function handleBarPress(index: number) {
    setSelectedIndex((prev) => (prev === index ? null : index));
  }

  function handleLayout(e: LayoutChangeEvent) {
    setChartWidth(e.nativeEvent.layout.width);
  }

  const selected = (selectedIndex !== null && data[selectedIndex]) || null;

  return (
    <View style={{ marginTop: TOOLTIP_CLEARANCE }}>
      <View className="relative" onLayout={handleLayout}>
        {/* Tooltip */}
        {selected !== null && selectedIndex !== null && chartWidth > 0 && (
          <Tooltip
            key={selectedIndex}
            label={selected!.label || ''}
            value={selected!.value}
            symbol={symbol}
            x={barCentreX(selectedIndex)}
            chartWidth={chartWidth}
          />
        )}

        {/* Bars */}
        <View className="flex-row justify-between items-end">
          {data.map((item, i) => (
            // Keyed by index: a custom range spanning more than a year produces
            // repeated month labels, which would collide as keys.
            <View key={`${item.label}-${i}`} className="items-center gap-[6px]">
              <Bar
                value={item.value}
                maxValue={maxValue}
                index={i}
                color={barColor}
                trackColor={barTrackColor}
                height={height}
                selected={selectedIndex === i || selectedIndex === null}
                onPress={() => handleBarPress(i)}
              />
              <Text
                className="text-[10px] font-geist-medium"
                style={{ color: selectedIndex === i ? tk.text : tk.text3 }}
              >
                {item.label}
              </Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}
