import React from 'react';
import { Text, View } from 'react-native';
import { TrendingDownIcon as TrendingDown } from 'lucide-nativewind';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Card } from '@/components/ui';
import { BarChart } from '@/components/charts';
import { formatAmountShort } from '@/lib';

type BarDatum = { label: string; value: number; active?: boolean };

type Props = {
  spent: number;
  lastMonthSpent: number;
  symbol: string;
  data: BarDatum[];
};

export function SpendChartCard({ spent, lastMonthSpent, symbol, data }: Props) {
  const pctChange = (((spent - lastMonthSpent) / lastMonthSpent) * 100).toFixed(1);
  const isDown = spent <= lastMonthSpent;

  return (
    <Animated.View entering={FadeInDown.delay(100).duration(300)}>
      <Card padding={20}>
        <Text className="text-[11px] font-geist-semibold tracking-[0.8px] text-text3 uppercase mb-[6px]">
          Spent This Month
        </Text>
        <View className="flex-row items-center gap-[10px] mb-1">
          <Text className="text-[36px] font-geist-mono-bold text-text -tracking-[2px]">
            {formatAmountShort(spent, symbol)}
          </Text>
          {isDown && (
            <View className="flex-row items-center bg-pos-soft rounded-full px-2 py-1 gap-[3px]">
              <TrendingDown size={12} className="text-pos" strokeWidth={2.5} />
              <Text className="text-[12px] font-geist-semibold text-pos">
                {Math.abs(Number(pctChange))}%
              </Text>
            </View>
          )}
        </View>
        <Text className="text-[12px] font-geist text-text3 mb-5">
          vs {formatAmountShort(lastMonthSpent, symbol)} last month
        </Text>
        <BarChart data={data} height={100} symbol={symbol} />
      </Card>
    </Animated.View>
  );
}
