import React from 'react';
import { Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Card, Money, Progress, SectionHeader } from '@/components/ui';
import { useTheme } from '@/lib';
import type { TagSegment } from '../hooks/useInsightsData';

type Props = {
  segments: TagSegment[];
  symbol: string;
};

/**
 * Spend by tag — the breakdown the donut cannot draw.
 *
 * A transaction has one category but any number of tags, so these do not sum to
 * the period's total and a pie of them would be a lie. Bars measured against
 * the largest tag say the same thing without implying the parts make a whole.
 */
export function TagBreakdownCard({ segments, symbol }: Props) {
  const { tk } = useTheme();
  if (segments.length === 0) return null;

  const largest = Math.max(...segments.map((s) => s.value));

  return (
    <Animated.View entering={FadeInDown.delay(200).duration(300)}>
      <Card padding={20}>
        <SectionHeader title="By Tag" />
        <View className="gap-[14px]">
          {segments.map((seg) => (
            <View key={seg.tag}>
              <View className="flex-row items-center justify-between mb-[6px]">
                <View className="flex-row items-center gap-2 flex-1 pr-3">
                  <View className="px-[7px] py-[2px] rounded-full bg-accent-soft">
                    <Text className="text-[11px] font-geist-medium text-accent">{seg.tag}</Text>
                  </View>
                  <Text className="text-[11px] font-geist text-text3">
                    {seg.count} {seg.count === 1 ? 'entry' : 'entries'}
                  </Text>
                </View>
                <Text className="text-[13px] font-geist-mono-semibold text-text tracking-[-0.3px]">
                  <Money value={seg.value} symbol={symbol} short />
                </Text>
              </View>
              <Progress
                value={largest > 0 ? seg.value / largest : 0}
                color={tk.accent}
                height={5}
                radius={3}
              />
            </View>
          ))}
        </View>
      </Card>
    </Animated.View>
  );
}
