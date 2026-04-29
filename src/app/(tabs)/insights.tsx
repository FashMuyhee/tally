import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { SparklesIcon as Sparkles, TrendingDownIcon as TrendingDown } from 'lucide-nativewind';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Screen, TabBar } from '@/components/layout';
import { Card, SectionHeader } from '@/components/ui';
import { BarChart, DonutChart } from '@/components/charts';
import { useTheme, SAMPLE, formatAmountShort, cn } from '@/lib';

const PERIODS = ['Week', 'Month', 'Year', 'All'] as const;
type Period = (typeof PERIODS)[number];

const WEEKLY_DATA = [
  { label: 'Mon', value: 18400 },
  { label: 'Tue', value: 9200 },
  { label: 'Wed', value: 24600 },
  { label: 'Thu', value: 14800 },
  { label: 'Fri', value: 31200 },
  { label: 'Sat', value: 42500, active: true },
  { label: 'Sun', value: 11800 },
];

const INSIGHTS = [
  'You spend 3× more on weekends than weekdays. Setting a Saturday limit could save you ₦18k/month.',
  'Your transport costs have dropped 12% this month — great job!',
  'Groceries are your biggest category at 35% of monthly spend.',
];

export default function Insights() {
  const { tk } = useTheme();
  const [activePeriod, setActivePeriod] = useState<Period>('Month');

  const symbol = '₦';
  const spent = SAMPLE.spent;
  const lastMonthSpent = 187300;
  const pctChange = (((spent - lastMonthSpent) / lastMonthSpent) * 100).toFixed(1);

  const catSegments = SAMPLE.categories
    .filter((c) => c.type === 'expense' && c.budget)
    .slice(0, 5)
    .map((c) => ({ value: c.budget ?? 0, color: c.color, name: c.name }));

  const totalCat = catSegments.reduce((s, c) => s + c.value, 0);

  return (
    <View className="flex-1 bg-bg">
      <Screen scroll padBottom={120}>
        {/* Header */}
        <View className="px-5 pt-2 pb-4">
          <Text className="text-[32px] font-geist-bold text-text -tracking-[1px]">Insights</Text>
        </View>

        <View className="px-4 gap-4">
          {/* Period selector */}
          <Animated.View entering={FadeInDown.delay(50).duration(250)}>
            <View className="flex-row bg-surface2 rounded-[14px] p-1">
              {PERIODS.map((p) => {
                const active = activePeriod === p;
                return (
                  <Pressable
                    key={p}
                    onPress={() => setActivePeriod(p)}
                    className={cn(
                      'flex-1 py-2 rounded-[10px] items-center will-change-variable',
                      active && 'bg-surface shadow-sm shadow-black/5 elevation-2',
                      !active && 'bg-transparent',
                    )}
                  >
                    <Text
                      className={cn(
                        'text-[13px] will-change-variable',
                        active ? 'font-geist-semibold text-text' : 'font-geist text-text3',
                      )}
                    >
                      {p}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </Animated.View>

          {/* Spend chart card */}
          <Animated.View entering={FadeInDown.delay(100).duration(300)}>
            <Card padding={20}>
              <Text className="text-[11px] font-geist-semibold tracking-[0.8px] text-text3 uppercase mb-[6px]">
                Spent This Month
              </Text>
              <View className="flex-row items-center gap-[10px] mb-1">
                <Text className="text-[36px] font-geist-mono-bold text-text -tracking-[2px]">
                  {formatAmountShort(spent, symbol)}
                </Text>
                <View className="flex-row items-center bg-pos-soft rounded-full px-2 py-1 gap-[3px]">
                  <TrendingDown size={12} className="text-pos" strokeWidth={2.5} />
                  <Text className="text-[12px] font-geist-semibold text-pos">
                    {Math.abs(Number(pctChange))}%
                  </Text>
                </View>
              </View>
              <Text className="text-[12px] font-geist text-text3 mb-5">
                vs {formatAmountShort(lastMonthSpent, symbol)} last month
              </Text>
              <BarChart data={WEEKLY_DATA} height={100} symbol={symbol} />
            </Card>
          </Animated.View>

          {/* By category donut */}
          <Animated.View entering={FadeInDown.delay(150).duration(300)}>
            <Card padding={20}>
              <SectionHeader title="By Category" />
              <View className="flex-row items-center gap-5">
                <DonutChart segments={catSegments} size={110} strokeWidth={14} />
                <View className="flex-1 gap-2">
                  {catSegments.map((seg) => {
                    const pct = totalCat > 0 ? Math.round((seg.value / totalCat) * 100) : 0;
                    return (
                      <View key={seg.name} className="flex-row items-center">
                        <View
                          className="w-2 h-2 rounded-full mr-2"
                          style={{ backgroundColor: seg.color }}
                        />
                        <Text
                          className="flex-1 text-[12px] font-geist text-text2"
                          numberOfLines={1}
                        >
                          {seg.name}
                        </Text>
                        <Text className="text-[12px] font-geist-mono-semibold text-text3">
                          {pct}%
                        </Text>
                      </View>
                    );
                  })}
                </View>
              </View>
            </Card>
          </Animated.View>

          {/* AI Insight card */}
          <Animated.View entering={FadeInDown.delay(200).duration(300)}>
            <View className="rounded-[20px] bg-accent-soft border border-accent/20 p-[18px]">
              <View className="flex-row items-center gap-[10px] mb-[10px]">
                <View className="w-8 h-8 rounded-[10px] bg-accent items-center justify-center">
                  <Sparkles size={16} className="text-accent-text" strokeWidth={2} />
                </View>
                <Text className="text-[11px] font-geist-semibold text-accent tracking-[0.8px] uppercase">
                  Insight
                </Text>
              </View>
              <Text className="text-[14px] font-geist text-text leading-[21px]">{INSIGHTS[0]}</Text>
            </View>
          </Animated.View>
        </View>
      </Screen>
      <TabBar />
    </View>
  );
}
