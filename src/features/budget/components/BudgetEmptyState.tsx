import { router } from 'expo-router';
import { PiggyBankIcon as PiggyBank } from 'lucide-nativewind';
import React from 'react';
import { EmptyState } from '@/components/ui';

interface Props {
  monthLabel: string;
}

/** Empty state shown when no budgets exist for the current month. */
export function BudgetEmptyState({ monthLabel }: Props) {
  return (
    <EmptyState
      icon={PiggyBank}
      title={`No budgets for ${monthLabel}`}
      description="A budget is a limit you set on one category for the month. Tally counts every expense against it and shows you what is left, so you find out before you overspend rather than after."
      action={{
        label: 'Create a budget',
        onPress: () => router.push('/budget/add' as never),
      }}
      inset={48}
    />
  );
}
