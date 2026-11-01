import React from 'react';
import { Text, View } from 'react-native';
import { TrendingDownIcon as TrendingDown, TrendingUpIcon as TrendingUp } from 'lucide-nativewind';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Card, Money } from '@/components/ui';
import { BarChart } from '@/components/charts';
import { useAppStore } from '@/stores';
import { TABULAR } from '@/lib';

type BarDatum = { label: string; value: number; active?: boolean };

type Props = {
  spent: number;
  earlySpent: number;
  budgetBased: boolean;
  lastPeriodSpent: number;
  symbol: string;
  data: BarDatum[];
  /** Heading suffix — "This Month", or a date range when the period is custom. */
  periodLabel: string;
  /** Comparison suffix — "last month", "the previous period". */
  prevPeriodLabel: string;
};

const MASK = '••••••';

export function SpendChartCard({
  spent,
  earlySpent,
  budgetBased,
  lastPeriodSpent,
  symbol,
  data,
  periodLabel,
  prevPeriodLabel,
}: Props) {
  const hideBalances = useAppStore((s) => s.hideBalances);

  const pctChange =
    lastPeriodSpent > 0 ? (((spent - lastPeriodSpent) / lastPeriodSpent) * 100).toFixed(1) : null;
  const isDown = pctChange !== null && spent <= lastPeriodSpent;
  const showComparison = lastPeriodSpent > 0;

  return (
    <Animated.View entering={FadeInDown.delay(100).duration(300)}>
      <Card padding={20}>
        <Text className="text-[11px] font-geist-semibold tracking-[0.8px] text-text3 uppercase mb-[6px]">
          Spent {periodLabel}
        </Text>
        <View className="flex-row flex-wrap items-center gap-[10px] mb-1">
          <Text className="text-[36px] font-geist-bold text-text tracking-[-1.5px]" style={TABULAR}>
            {hideBalances ? MASK : <Money value={spent} symbol={symbol} />}
          </Text>
          {!hideBalances && pctChange !== null && (
            <View
              className={`flex-row items-center rounded-full px-2 py-1 gap-[3px] ${isDown ? 'bg-pos-soft' : 'bg-neg-soft'}`}
            >
              {isDown ? (
                <TrendingDown size={12} className="text-pos" strokeWidth={2.5} />
              ) : (
                <TrendingUp size={12} className="text-neg" strokeWidth={2.5} />
              )}
              <Text
                className={`text-[12px] font-geist-semibold ${isDown ? 'text-pos' : 'text-neg'}`}
              >
                {Math.abs(Number(pctChange))}%
              </Text>
            </View>
          )}
        </View>
        {showComparison && (
          <Text className="text-[12px] font-geist text-text3">
            vs {hideBalances ? MASK : <Money value={lastPeriodSpent} symbol={symbol} short />}{' '}
            {prevPeriodLabel}
          </Text>
        )}
        <Text className="text-[12px] font-geist text-text3 leading-[18px] mt-2" style={TABULAR}>
          {budgetBased ? 'By budget month.' : 'By transaction date.'}
          {budgetBased && earlySpent > 0 && (
            <>
              {' Includes '}
              {hideBalances ? MASK : <Money value={earlySpent} symbol={symbol} />}
              {' spent before this period began.'}
            </>
          )}
        </Text>
        {/* BarChart reserves its own space for the tooltip bubble, so no margin here. */}
        <BarChart data={data} height={100} symbol={symbol} />
      </Card>
    </Animated.View>
  );
}
