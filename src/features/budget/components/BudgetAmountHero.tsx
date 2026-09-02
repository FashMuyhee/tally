import React from 'react';
import { Keyboard, Text, TextInput, View } from 'react-native';
import { CatChip, Money } from '@/components/ui';
import { useTheme } from '@/lib';
import { useAppStore } from '@/stores';

interface Props {
  /** Numeric amount, used for the display value and the daily average. */
  amount: number;
  /** Month label e.g. "April 2025" */
  monthLabel: string;
  /** Optional category chip to show above the amount */
  categoryIcon?: string;
  categoryColor?: string;
  categorySoftColor?: string;
  /** When true renders the daily avg sub-label */
  showDailyAvg?: boolean;
  /**
   * Supply raw text and a handler to make the amount editable. Without it the
   * hero is display-only. The edit screen used to be presets-only, so a budget
   * that wasn't a round shortcut value could not be changed at all.
   */
  input?: { value: string; onChangeText: (value: string) => void };
}

/** Hero block showing the budget amount with optional category chip and daily avg. */
export function BudgetAmountHero({
  amount,
  monthLabel,
  categoryIcon,
  categoryColor,
  categorySoftColor,
  showDailyAvg,
  input,
}: Props) {
  const { tk } = useTheme();
  const symbol = useAppStore((s) => s.user?.currencySymbol) ?? '₦';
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

      {input ? (
        <View className="flex-row items-end">
          <Text className="text-[28px] font-geist-mono text-text2 leading-[64px] mb-1">
            {symbol}
          </Text>
          <TextInput
            value={input.value}
            onChangeText={input.onChangeText}
            placeholder="0"
            placeholderTextColor={tk.text3}
            keyboardType="numeric"
            returnKeyType="done"
            onSubmitEditing={() => Keyboard.dismiss()}
            accessibilityLabel="Budget amount"
            className="text-[56px] text-text font-geist-mono-bold tracking-[-3px] leading-[64px] p-0 min-w-[60px]"
            cursorColor={tk.accent}
          />
        </View>
      ) : (
        <Text className="text-[56px] font-geist-mono-bold text-text tracking-[-3px] leading-[64px]">
          <Money value={amount} short />
        </Text>
      )}

      {showDailyAvg && (
        <Text className="text-[13px] font-geist-mono text-text3 mt-1">
          ≈ <Money value={dailyAvg} short /> per day
        </Text>
      )}
    </View>
  );
}
