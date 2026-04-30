import React from 'react';
import { View } from 'react-native';
import { BudgetListRow } from './BudgetListRow';
import type { BudgetWithSpend } from '../hooks/useBudgetList';

interface Props {
  budgets: BudgetWithSpend[];
}

/** Renders the grouped list of budget rows inside a rounded card container. */
export function BudgetRowList({ budgets }: Props) {
  return (
    <View className="bg-surface rounded-[20px] border border-border overflow-hidden">
      {budgets.map((b, i) => (
        <BudgetListRow key={b.id} budget={b} showBorder={i < budgets.length - 1} />
      ))}
    </View>
  );
}
