import React from 'react';
import { Text, View } from 'react-native';
import { Card } from '@/components/ui';
import { formatAmountShort } from '@/lib';

type Props = {
  dailyAvg: number;
  remaining: number;
  forecast: number;
};

export function BudgetStatsRow({ dailyAvg, remaining, forecast }: Props) {
  const stats = [
    { label: 'Daily avg', value: formatAmountShort(dailyAvg) },
    {
      label: 'Left',
      value: formatAmountShort(remaining),
      color: remaining > 0 ? 'text-pos' : 'text-neg',
    },
    { label: 'Forecast', value: formatAmountShort(forecast) },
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
    </Card>
  );
}
