import { router } from 'expo-router';
import { PlusIcon as Plus } from 'lucide-nativewind';
import React from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { Screen } from '@/components/layout';
import { ModalHeader } from '@/components/ui';
import { BudgetEmptyState, BudgetRowList, BudgetSummaryCard } from '@/features/budget/components';
import { useBudgetList } from '@/features/budget/hooks';
import { haptics, useTheme } from '@/lib';

export default function BudgetList() {
  const { tk } = useTheme();
  const { budgetsWithSpend, totalBudget, totalSpent, loading, currentMonth } = useBudgetList();

  const [year, month] = currentMonth.split('-');
  const monthLabel = new Date(Number(year), Number(month) - 1).toLocaleString('en', {
    month: 'long',
    year: 'numeric',
  });

  return (
    <Screen scroll padBottom={40} noTopEdgeAndroid>
      <ModalHeader
        right={{
          label: 'New',
          icon: Plus,
          onPress: () => {
            haptics.tap();
            router.push('/(modals)/budget/add' as never);
          },
        }}
      />

      <View className="px-5">
        <Text className="text-[28px] font-geist-bold text-text tracking-[-0.8px] mb-1">
          Budgets
        </Text>
        <Text className="text-[13px] font-geist text-text3 mb-5">{monthLabel}</Text>

        {totalBudget > 0 && <BudgetSummaryCard totalBudget={totalBudget} totalSpent={totalSpent} />}

        {loading ? (
          <View className="pt-16 items-center">
            <ActivityIndicator color={tk.accent} />
          </View>
        ) : budgetsWithSpend.length === 0 ? (
          <BudgetEmptyState monthLabel={monthLabel} />
        ) : (
          <BudgetRowList budgets={budgetsWithSpend} />
        )}
      </View>
    </Screen>
  );
}
