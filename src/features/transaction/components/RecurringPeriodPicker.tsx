import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { RECURRING_PERIODS, RECURRING_PERIOD_SHORT, RecurringPeriod, haptics } from '@/lib';

interface Props {
  value: RecurringPeriod;
  onChange: (period: RecurringPeriod) => void;
}

/** How often a repeating transaction should be created. */
export function RecurringPeriodPicker({ value, onChange }: Props) {
  return (
    <View className="flex-row gap-2 px-[14px] pb-[14px]">
      {RECURRING_PERIODS.map((period) => {
        const active = value === period;
        return (
          <Pressable
            key={period}
            onPress={() => {
              haptics.select();
              onChange(period);
            }}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            className={`flex-1 py-2 rounded-[12px] items-center border ${
              active ? 'bg-text border-text' : 'bg-surface2 border-border'
            }`}
          >
            <Text
              className={`text-[12px] font-geist-semibold ${active ? 'text-bg' : 'text-text2'}`}
            >
              {RECURRING_PERIOD_SHORT[period]}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
