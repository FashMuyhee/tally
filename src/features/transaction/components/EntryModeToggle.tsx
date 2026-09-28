import { CalculatorIcon as Calculator, ListChecksIcon as ListChecks } from 'lucide-nativewind';
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { cn, haptics, type EntryMode } from '@/lib';

type Props = {
  value: EntryMode;
  onChange: (mode: EntryMode) => void;
};

const OPTIONS = [
  { value: 'amount', label: 'Amount', icon: Calculator },
  { value: 'items', label: 'Item list', icon: ListChecks },
] as const;

/**
 * Chooses how an expense is entered: one figure on the numpad, or a list of
 * lines that add up to it. Deliberately smaller than the Expense/Income toggle
 * above it — it changes the form, not what the money is.
 */
export function EntryModeToggle({ value, onChange }: Props) {
  return (
    <View className="flex-row self-center bg-surface2 rounded-full p-[3px] mt-3">
      {OPTIONS.map((opt) => {
        const active = value === opt.value;
        const Icon = opt.icon;
        return (
          <Pressable
            key={opt.value}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            onPress={() => {
              if (active) return;
              haptics.select();
              onChange(opt.value);
            }}
            className={cn(
              'flex-row items-center gap-[6px] px-[14px] py-[7px] rounded-full will-change-variable',
              active ? 'bg-surface shadow-sm shadow-black/5 elevation-1' : 'bg-transparent',
            )}
          >
            <Icon size={13} strokeWidth={2.2} className={active ? 'text-text' : 'text-text3'} />
            <Text
              className={cn(
                'text-[12px] will-change-variable',
                active ? 'font-geist-semibold text-text' : 'font-geist-medium text-text3',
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
