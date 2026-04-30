import React from 'react';
import { Text, View } from 'react-native';
import { Card, Progress } from '@/components/ui';
import { formatAmountShort, useTheme } from '@/lib';

interface Props {
  totalBudget: number;
  totalSpent: number;
}

/** Overall monthly budget summary card shown at the top of the budget list. */
export function BudgetSummaryCard({ totalBudget, totalSpent }: Props) {
  const { tk } = useTheme();
  const pct = totalBudget > 0 ? Math.min(totalSpent / totalBudget, 1) : 0;

  return (
    <Card padding={20} className="mb-5">
      <View className="flex-row justify-between items-center mb-3">
        <Text className="text-[11px] font-geist-semibold text-text3 uppercase tracking-[0.8px]">
          Overall
        </Text>
        <Text className="text-[12px] font-geist-mono text-text3">
          {formatAmountShort(totalSpent)} of {formatAmountShort(totalBudget)}
        </Text>
      </View>
      <Progress value={pct} color={pct > 0.9 ? tk.neg : tk.accent} height={8} />
      <Text className="text-[12px] font-geist text-text3 mt-2">
        {Math.round(pct * 100)}% used · {formatAmountShort(totalBudget - totalSpent)} remaining
      </Text>
    </Card>
  );
}
