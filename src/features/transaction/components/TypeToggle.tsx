import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { cn, haptics, TransactionType } from '@/lib';

type ToggleType = TransactionType.Expense | TransactionType.Income;

interface TypeToggleProps {
  value: ToggleType;
  onChange: (type: ToggleType) => void;
}

const OPTIONS: { value: ToggleType; label: string }[] = [
  { value: TransactionType.Expense, label: 'Expense' },
  { value: TransactionType.Income, label: 'Income' },
];

/**
 * Two-segment pill toggle for switching between Expense and Income.
 * Active Expense segment uses the negative (red) token;
 * active Income segment uses the positive (green) token.
 */
export function TypeToggle({ value, onChange }: TypeToggleProps) {
  return (
    <View className="flex-row bg-surface2 rounded-[14px] p-1 mx-5 mb-1">
      {OPTIONS.map((opt) => {
        const isActive = value === opt.value;
        const isExpense = opt.value === TransactionType.Expense;

        const activeBg = isExpense ? 'bg-neg-soft' : 'bg-pos-soft';
        const activeText = isExpense ? 'text-neg' : 'text-pos';

        return (
          <Pressable
            key={opt.value}
            onPress={() => {
              if (value === opt.value) return;
              haptics.select();
              onChange(opt.value);
            }}
            className={cn(
              'flex-1 py-[10px] rounded-[10px] items-center will-change-variable',
              isActive ? `${activeBg} shadow-sm shadow-black/5 elevation-2` : 'bg-transparent',
            )}
          >
            <Text
              className={cn(
                'text-[14px] will-change-variable',
                isActive ? `font-geist-semibold ${activeText}` : 'font-geist text-text3',
              )}
            >
              {opt.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
