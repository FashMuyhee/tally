import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { Screen } from '@/components/layout';
import {
  CategoryBreakdownCard,
  InsightCard,
  InsightsEmptyState,
  Period,
  PeriodSelector,
  SpendChartCard,
  TagBreakdownCard,
  InsightsSkeleton,
} from '@/features/insights/components';
import { useInsightsData } from '@/features/insights/hooks';
import { DateRangeSheet } from '@/features/shared/components';
import type { CustomDateRange } from '@/features/shared/hooks';
import { WalkthroughTarget } from '@/components/walkthrough';

export default function Insights() {
  const [activePeriod, setActivePeriod] = useState<Period>('Month');
  const [customRange, setCustomRange] = useState<CustomDateRange | undefined>();
  const [rangeSheetOpen, setRangeSheetOpen] = useState(false);

  const {
    symbol,
    spent,
    earlySpent,
    lastPeriodSpent,
    barData,
    catSegments,
    tagSegments,
    insightText,
    periodLabel,
    prevPeriodLabel,
    hasAnyTransactions,
    loading,
  } = useInsightsData(activePeriod, customRange);

  /** Custom always re-opens the picker so the range can be changed. */
  function handlePeriodChange(period: Period) {
    if (period === 'Custom') {
      setRangeSheetOpen(true);
      return;
    }
    setActivePeriod(period);
  }

  function handleRangeApply(range: CustomDateRange) {
    setCustomRange(range);
    setActivePeriod('Custom');
    setRangeSheetOpen(false);
  }

  return (
    <View className="flex-1 bg-bg">
      <Screen scroll padBottom={120}>
        <View className="px-5 pt-2 pb-4">
          <Text className="text-[32px] font-geist-bold text-text tracking-[-1px]">Insights</Text>
        </View>

        <View className="px-4 gap-4">
          {/* Nothing recorded means nothing to filter, so the period tabs stay
              out of the way rather than sitting above three empty charts. */}
          {(loading || hasAnyTransactions) && (
            <PeriodSelector active={activePeriod} onChange={handlePeriodChange} />
          )}

          {loading ? (
            <InsightsSkeleton />
          ) : !hasAnyTransactions ? (
            <InsightsEmptyState />
          ) : (
            <>
              <WalkthroughTarget id="insights-chart">
                <SpendChartCard
                  spent={spent}
                  earlySpent={earlySpent}
                  budgetBased={activePeriod === 'Month' || activePeriod === 'Year'}
                  lastPeriodSpent={lastPeriodSpent}
                  symbol={symbol}
                  data={barData}
                  periodLabel={periodLabel}
                  prevPeriodLabel={prevPeriodLabel}
                />
              </WalkthroughTarget>

              {catSegments.length > 0 && <CategoryBreakdownCard segments={catSegments} />}

              <TagBreakdownCard segments={tagSegments} symbol={symbol} />

              <InsightCard text={insightText} />
            </>
          )}
        </View>
      </Screen>

      <DateRangeSheet
        visible={rangeSheetOpen}
        initial={customRange}
        onApply={handleRangeApply}
        onClose={() => setRangeSheetOpen(false)}
      />
    </View>
  );
}
