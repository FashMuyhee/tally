import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { Screen, TabBar } from '@/components/layout';
import { SAMPLE, formatAmountShort, CategoryType } from '@/lib';
import {
  CategoryBreakdownCard,
  InsightCard,
  Period,
  PeriodSelector,
  SpendChartCard,
} from '@/features/insights/components';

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

const LAST_MONTH_SPENT = 187300;

export default function Insights() {
  const [activePeriod, setActivePeriod] = useState<Period>('Month');

  const symbol = '₦';
  const spent = SAMPLE.spent;

  const catSegments = SAMPLE.categories
    .filter((c) => c.type === CategoryType.Expense && c.budget)
    .slice(0, 5)
    .map((c) => ({ value: c.budget ?? 0, color: c.color, name: c.name }));

  return (
    <View className="flex-1 bg-bg">
      <Screen scroll padBottom={120}>
        <View className="px-5 pt-2 pb-4">
          <Text className="text-[32px] font-geist-bold text-text tracking-[-1px]">Insights</Text>
        </View>

        <View className="px-4 gap-4">
          <PeriodSelector active={activePeriod} onChange={setActivePeriod} />

          <SpendChartCard
            spent={spent}
            lastMonthSpent={LAST_MONTH_SPENT}
            symbol={symbol}
            data={WEEKLY_DATA}
          />

          <CategoryBreakdownCard segments={catSegments} />

          <InsightCard text={INSIGHTS[0]} />
        </View>
      </Screen>
    </View>
  );
}
