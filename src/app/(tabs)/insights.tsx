import React, { useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { Screen } from '@/components/layout';
import {
  CategoryBreakdownCard,
  InsightCard,
  Period,
  PeriodSelector,
  SpendChartCard,
} from '@/features/insights/components';
import { useInsightsData } from '@/features/insights/hooks';

export default function Insights() {
  const [activePeriod, setActivePeriod] = useState<Period>('Month');
  const { symbol, spent, lastPeriodSpent, barData, catSegments, insightText, loading } =
    useInsightsData(activePeriod);

  return (
    <View className="flex-1 bg-bg">
      <Screen scroll padBottom={120}>
        <View className="px-5 pt-2 pb-4">
          <Text className="text-[32px] font-geist-bold text-text tracking-[-1px]">Insights</Text>
        </View>

        <View className="px-4 gap-4">
          <PeriodSelector active={activePeriod} onChange={setActivePeriod} />

          {loading ? (
            <View className="items-center justify-center py-16">
              <ActivityIndicator />
            </View>
          ) : (
            <>
              <SpendChartCard
                spent={spent}
                lastPeriodSpent={lastPeriodSpent}
                symbol={symbol}
                data={barData}
                period={activePeriod}
              />

              {catSegments.length > 0 && <CategoryBreakdownCard segments={catSegments} />}

              <InsightCard text={insightText} />
            </>
          )}
        </View>
      </Screen>
    </View>
  );
}
