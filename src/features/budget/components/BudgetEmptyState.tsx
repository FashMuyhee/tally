import { router } from 'expo-router';
import { PiggyBankIcon as PiggyBank } from 'lucide-nativewind';
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { haptics } from '@/lib';

interface Props {
  monthLabel: string;
}

/** Empty state shown when no budgets exist for the current month. */
export function BudgetEmptyState({ monthLabel }: Props) {
  return (
    <View className="pt-12 items-center px-6 gap-4">
      {/* Icon container */}
      <View className="w-16 h-16 rounded-[20px] items-center justify-center mb-1 bg-accent-soft">
        <PiggyBank size={30} strokeWidth={1.6} className="text-accent" />
      </View>

      {/* Copy */}
      <View className="items-center gap-3">
        <Text className="text-[16px] font-geist-semibold text-text">No budgets yet</Text>
        <Text className="text-[13px] font-geist text-text3 text-center leading-5">
          You haven't set a budget for {monthLabel}.{'\n'}Start tracking your spending limits.
        </Text>
      </View>

      {/* CTA */}
      <Pressable
        onPress={() => {
          haptics.tap();
          router.push('/(modals)/budget/add' as never);
        }}
        className="mt-2 px-6 py-3 rounded-2xl bg-accent"
      >
        <Text className="text-[14px] font-geist-semibold text-accent-text">Create a budget</Text>
      </Pressable>
    </View>
  );
}
