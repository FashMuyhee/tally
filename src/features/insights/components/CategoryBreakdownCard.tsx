import React from 'react';
import { Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Card, SectionHeader } from '@/components/ui';
import { DonutChart } from '@/components/charts';

type Segment = { name: string; value: number; color: string };

type Props = {
  segments: Segment[];
};

export function CategoryBreakdownCard({ segments }: Props) {
  const total = segments.reduce((s, c) => s + c.value, 0);

  return (
    <Animated.View entering={FadeInDown.delay(150).duration(300)}>
      <Card padding={20}>
        <SectionHeader title="By Category" />
        <View className="flex-row items-center gap-5">
          <DonutChart segments={segments} size={110} strokeWidth={14} />
          <View className="flex-1 gap-2">
            {segments.map((seg) => {
              const pct = total > 0 ? Math.round((seg.value / total) * 100) : 0;
              return (
                <View key={seg.name} className="flex-row items-center">
                  {/* Color swatch driven by DB category color */}
                  <View
                    className="w-2 h-2 rounded-full mr-2"
                    style={{ backgroundColor: seg.color }}
                  />
                  <Text className="flex-1 text-[12px] font-geist text-text2" numberOfLines={1}>
                    {seg.name}
                  </Text>
                  <Text className="text-[12px] font-geist-mono-semibold text-text3">{pct}%</Text>
                </View>
              );
            })}
          </View>
        </View>
      </Card>
    </Animated.View>
  );
}
