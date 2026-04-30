import React from 'react';
import { Text, View } from 'react-native';
import { CatChip } from '@/components/ui';
import { formatAmountShort } from '@/lib';

interface Props {
  /** Amount as a number (display-only mode) */
  amount: number;
  /** Month label e.g. "April 2025" */
  monthLabel: string;
  /** Optional category chip to show above the amount */
  categoryIcon?: string;
  categoryColor?: string;
  categorySoftColor?: string;
  /** When true renders the daily avg sub-label */
  showDailyAvg?: boolean;
}

/** Hero block showing the budget amount with optional category chip and daily avg. */
export function BudgetAmountHero({
  amount,
  monthLabel,
  categoryIcon,
  categoryColor,
  categorySoftColor,
  showDailyAvg,
}: Props) {
  const dailyAvg = amount / 30;

  return (
    <View className="items-center py-5 gap-1">
      {categoryIcon && categoryColor && categorySoftColor && (
        <CatChip
          icon={categoryIcon}
          color={categoryColor}
          softColor={categorySoftColor}
          size={56}
          radius={16}
        />
      )}
      <Text className="text-[13px] font-geist text-text3 mt-2">{monthLabel}</Text>
      <Text className="text-[11px] font-geist-semibold text-text3 uppercase tracking-[0.8px] mt-3 mb-1">
        Monthly Budget
      </Text>
      <Text className="text-[56px] font-geist-mono-bold text-text tracking-[-3px] leading-[64px]">
        {formatAmountShort(amount)}
      </Text>
      {showDailyAvg && (
        <Text className="text-[13px] font-geist-mono text-text3 mt-1">
          ≈ {formatAmountShort(dailyAvg)} per day
        </Text>
      )}
    </View>
  );
}
