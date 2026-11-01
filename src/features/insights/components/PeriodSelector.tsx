import React from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { cn, haptics, type InsightsPeriod } from '@/lib';

export const PERIODS = ['Week', 'Month', 'Year', 'Custom'] as const;
export type Period = InsightsPeriod;

type Props = {
  active: Period;
  onChange: (p: Period) => void;
};

export function PeriodSelector({ active, onChange }: Props) {
  return (
    <Animated.View entering={FadeInDown.delay(50).duration(250)}>
      <View className="flex-row bg-surface2 rounded-[14px] p-1">
        {PERIODS.map((p) => {
          const isActive = active === p;
          return (
            <Pressable
              key={p}
              onPress={() => {
                haptics.select();
                onChange(p);
              }}
              className={cn(
                'flex-1 py-2 rounded-[10px] items-center will-change-variable',
                isActive && 'bg-surface shadow-sm shadow-black/5 elevation-2',
                !isActive && 'bg-transparent',
              )}
            >
              <Text
                className={cn(
                  'text-[13px] will-change-variable',
                  isActive ? 'font-geist-semibold text-text' : 'font-geist text-text3',
                )}
              >
                {p}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </Animated.View>
  );
}
