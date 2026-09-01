import React from 'react';
import { Text, View } from 'react-native';
import { TrendingDownIcon as TrendingDown, TrendingUpIcon as TrendingUp } from 'lucide-nativewind';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Card } from '@/components/ui';
import { BarChart } from '@/components/charts';
import { formatAmountShort } from '@/lib';
import { useAppStore } from '@/stores';
import { Period } from './PeriodSelector';

type BarDatum = { label: string; value: number; active?: boolean };

type Props = {
  spent: number;
  lastPeriodSpent: number;
  symbol: string;
  data: BarDatum[];
  period: Period;
};

const PERIOD_LABELS: Record<Period, string> = {
  Week: 'This Week',
  Month: 'This Month',
  Year: 'This Year',
  All: 'All Time',
};

const PREV_PERIOD_LABELS: Record<Period, string> = {
  Week: 'last week',
  Month: 'last month',
  Year: 'last year',
  All: '',
};

const MASK = '••••••';

export function SpendChartCard({ spent, lastPeriodSpent, symbol, data, period }: Props) {
  const hideBalances = useAppStore((s) => s.hideBalances);

  const pctChange =
    lastPeriodSpent > 0 ? (((spent - lastPeriodSpent) / lastPeriodSpent) * 100).toFixed(1) : null;
  const isDown = pctChange !== null && spent <= lastPeriodSpent;
  const showComparison = period !== 'All' && lastPeriodSpent > 0;

  return (
    <Animated.View entering={FadeInDown.delay(100).duration(300)}>
      <Card padding={20}>
        <Text className="text-[11px] font-geist-semibold tracking-[0.8px] text-text3 uppercase mb-[6px]">
          Spent {PERIOD_LABELS[period]}
        </Text>
        <View className="flex-row items-center gap-[10px] mb-1">
          <Text className="text-[36px] font-geist-mono-bold text-text tracking-[-2px]">
            {hideBalances ? MASK : formatAmountShort(spent, symbol)}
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
            vs {hideBalances ? MASK : formatAmountShort(lastPeriodSpent, symbol)}{' '}
            {PREV_PERIOD_LABELS[period]}
          </Text>
        )}
        {/* BarChart reserves its own space for the tooltip bubble, so no margin here. */}
        <BarChart data={data} height={100} symbol={symbol} />
      </Card>
    </Animated.View>
  );
}
