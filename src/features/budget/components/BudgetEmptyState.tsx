import { router } from 'expo-router';
import { PiggyBankIcon as PiggyBank } from 'lucide-nativewind';
import React from 'react';
import { EmptyState } from '@/components/ui';

interface Props {
  monthLabel: string;
  month: string;
}

/** Empty state shown when no budgets exist for the current month. */
export function BudgetEmptyState({ monthLabel, month }: Props) {
  return (
    <EmptyState
      icon={PiggyBank}
      title={`No budgets for ${monthLabel}`}
      description="Set a limit for your first category. Income and expenses assigned to this month will be ready when you are."
      action={{
        label: 'Create a budget',
        onPress: () => router.push(`/budget/add?month=${month}` as never),
      }}
      inset={48}
    />
  );
}
