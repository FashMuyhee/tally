import React from 'react';
import { Text, View } from 'react-native';
import { Card, Money } from '@/components/ui';

type Props = {
  dailyAvg: number;
  remaining: number;
  forecast: number;
  /** The month's spendable limit, for the forecast to be judged against. */
  limit: number;
  /** False for the first days of a month, when a projection is still noise. */
  forecastReliable: boolean;
  /** A finished month has an outcome, not a forecast. */
  isCurrentMonth: boolean;
};

export function BudgetStatsRow({
  dailyAvg,
  remaining,
  forecast,
  limit,
  forecastReliable,
  isCurrentMonth,
}: Props) {
  // A forecast means nothing on its own — ₦325k reads as fine until you know
  // the budget is ₦40k — so it is coloured against the limit it will blow.
  const willOverspend = limit > 0 && forecast > limit;

  const forecastCell = !isCurrentMonth
    ? { label: 'Total', value: <Money value={forecast} short />, color: undefined }
    : !forecastReliable
      ? { label: 'Forecast', value: <Text>—</Text>, color: 'text-text3' }
      : {
          label: 'Forecast',
          value: <Money value={forecast} short />,
          color: willOverspend ? 'text-neg' : 'text-pos',
        };

  const stats = [
    { label: 'Daily avg', value: <Money value={dailyAvg} short />, color: undefined },
    {
      label: 'Left',
      value: <Money value={remaining} short />,
      color: remaining > 0 ? 'text-pos' : 'text-neg',
    },
    forecastCell,
  ];

  return (
    <Card padding={0} className="mb-6">
      <View className="flex-row">
        {stats.map((stat, i) => (
          <View
            key={stat.label}
            className={`flex-1 items-center py-[14px] ${i < stats.length - 1 ? 'border-r border-border' : ''}`}
          >
            <Text className="text-[13px] font-geist text-text3 mb-[3px]">{stat.label}</Text>
            <Text className={`text-[15px] font-geist-mono-semibold ${stat.color ?? 'text-text'}`}>
              {stat.value}
            </Text>
          </View>
        ))}
      </View>
      {isCurrentMonth && !forecastReliable && (
        <View className="px-4 pb-3 -mt-1">
          <Text className="text-[11px] font-geist text-text3 text-center">
            A forecast needs a few days of the month behind it.
          </Text>
        </View>
      )}
    </Card>
  );
}
