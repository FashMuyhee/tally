import { useLocalSearchParams } from 'expo-router';
import { format } from 'date-fns';
import { useMemo, useState } from 'react';
import { useDataStore, useJoinedBudgets, useJoinedTransactions } from '@/stores';
import type { BudgetWithCategory } from '@/db/queries';
import { isBudgetMonth, budgetMonthSummary } from '@/lib';

/** Shape of a budget enriched with live spending data. */
export type BudgetWithSpend = BudgetWithCategory & {
  spent: number;
  pct: number;
  remaining: number;
  isOverBudget: boolean;
  isWarning: boolean;
  /** Unspent budget carried in from earlier months. Zero unless `rollOver` is on. */
  rollover: number;
  /** `amount + rollover` — what the month can actually spend. */
  limit: number;
};

export function useBudgetList() {
  const allBudgets = useJoinedBudgets();
  const transactions = useJoinedTransactions();
  const budgetsLoaded = useDataStore((s) => s.loaded.budgets);
  const transactionsLoaded = useDataStore((s) => s.loaded.transactions);
  const categoriesLoaded = useDataStore((s) => s.loaded.categories);

  const { month } = useLocalSearchParams<{ month?: string }>();
  const [currentMonth, setCurrentMonth] = useState(() =>
    isBudgetMonth(month) ? month : format(new Date(), 'yyyy-MM'),
  );

  const budgets = useMemo(() => {
    return allBudgets.filter((b) => b.month === currentMonth);
  }, [allBudgets, currentMonth]);

  const summary = useMemo(
    () => budgetMonthSummary(allBudgets, transactions, currentMonth),
    [allBudgets, transactions, currentMonth],
  );

  const budgetsWithSpend = useMemo(() => {
    const { resolver } = summary;

    return budgets.map((b) => {
      const spent = resolver.spendFor(b.categoryId, currentMonth);
      // Progress is measured against the rolled-over limit, not the amount the
      // user typed — otherwise turning rollover on changes nothing they see.
      const { rollover, total: limit } = resolver.effective(b);
      const pct = limit > 0 ? Math.min(spent / limit, 1) : 0;
      const remaining = limit - spent;
      const isOverBudget = spent > limit;
      const isWarning = !isOverBudget && pct >= (b.alertThreshold ?? 0.8);
      return { ...b, spent, pct, remaining, isOverBudget, isWarning, rollover, limit };
    });
  }, [budgets, summary, currentMonth]);

  return {
    assignedIncome: summary.flow.received,
    assignedSpent: summary.flow.spent,
    earlyIncome: summary.earlyFlow.received,
    earlySpent: summary.earlyFlow.spent,
    carried: summary.carried,
    unbudgetedSpent: summary.unbudgetedSpent,
    setCurrentMonth,
    budgetsWithSpend,
    totalBudget: summary.totalBudget,
    totalSpent: summary.flow.spent,
    loading: !budgetsLoaded || !transactionsLoaded || !categoriesLoaded,
    currentMonth,
  };
}
