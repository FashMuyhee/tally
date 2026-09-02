import { router } from 'expo-router';
import { ChevronRightIcon as ChevronRight } from 'lucide-nativewind';
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Card, SectionHeader } from '@/components/ui';
import { DonutChart } from '@/components/charts';
import { haptics } from '@/lib';

type Segment = { name: string; value: number; color: string; id?: string | null };

type Props = {
  segments: Segment[];
};

export function CategoryBreakdownCard({ segments }: Props) {
  const total = segments.reduce((s, c) => s + c.value, 0);

  return (
    <Animated.View entering={FadeInDown.delay(150).duration(300)}>
      <Card padding={20}>
        <SectionHeader
          title="By Category"
          action="See all"
          onAction={() => {
            haptics.tap();
            router.push('/(modals)/categories' as never);
          }}
        />
        <View className="flex-row items-center gap-5">
          <DonutChart segments={segments} size={110} strokeWidth={14} />
          {/* Contiguous rather than gapped: each row is a tap target now, and
              8px of dead space between 16px rows made them easy to miss. */}
          <View className="flex-1">
            {segments.map((seg) => (
              <BreakdownRow key={seg.id ?? seg.name} segment={seg} total={total} />
            ))}
          </View>
        </View>
      </Card>
    </Animated.View>
  );
}

/**
 * Uncategorised spend and the privacy-mode decoys carry no id, so they render
 * as plain rows — there is no category screen behind them to open.
 */
function BreakdownRow({ segment, total }: { segment: Segment; total: number }) {
  const pct = total > 0 ? Math.round((segment.value / total) * 100) : 0;

  const content = (
    <>
      {/* Color swatch driven by DB category color */}
      <View className="w-2 h-2 rounded-full mr-2" style={{ backgroundColor: segment.color }} />
      <Text className="flex-1 text-[12px] font-geist text-text2" numberOfLines={1}>
        {segment.name}
      </Text>
      <Text className="text-[12px] font-geist-mono-semibold text-text3">{pct}%</Text>
    </>
  );

  if (!segment.id) {
    return <View className="flex-row items-center py-[7px]">{content}</View>;
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${segment.name}, ${pct} percent of spend`}
      onPress={() => {
        haptics.tap();
        router.push(`/(modals)/categories/${segment.id}` as never);
      }}
      className="flex-row items-center py-[7px] active:opacity-60"
    >
      {content}
      <ChevronRight size={12} className="text-text3 ml-[2px]" strokeWidth={2} />
    </Pressable>
  );
}
