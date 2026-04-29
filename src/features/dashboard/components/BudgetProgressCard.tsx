import React from 'react';
import { Text, View } from 'react-native';
import Animated, { FadeInRight } from 'react-native-reanimated';
import { Card, Progress } from '@/components/ui';
import { formatAmountShort } from '@/lib';
import { useTheme } from '@/lib';

type Props = {
  budgetRemaining: number;
  totalBudget: number;
  budgetUsed: number;
  symbol: string;
};

export function BudgetProgressCard({ budgetRemaining, totalBudget, budgetUsed, symbol }: Props) {
  const { tk } = useTheme();

  return (
    <Animated.View entering={FadeInRight.delay(150).duration(300)}>
      <Card padding={20}>
        <View className="flex-row justify-between items-center mb-3">
          <Text className="text-[11px] font-geist-semibold tracking-[0.8px] text-text3 uppercase">
            April Budget
          </Text>
          <Text className="text-[12px] font-geist text-text3">3 days left</Text>
        </View>
        <Text className="text-[28px] font-geist-mono-bold text-text -tracking-[1.5px] mb-1">
          {formatAmountShort(budgetRemaining, symbol)}
        </Text>
        <Text className="text-[13px] font-geist text-text3 mb-3">
          of {formatAmountShort(totalBudget, symbol)} left
        </Text>
        <Progress
          value={budgetUsed}
          color={budgetUsed > 0.9 ? tk.neg : tk.accent}
          height={8}
        />
        <View className="flex-row justify-between mt-2">
          <Text className="text-[12px] font-geist text-text3">
            {Math.round(budgetUsed * 100)}% used
          </Text>
          <Text className="text-[12px] font-geist-medium text-pos">✓ On track</Text>
        </View>
      </Card>
    </Animated.View>
  );
}
