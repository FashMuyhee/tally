import { format } from 'date-fns';
import { useMemo } from 'react';
import { useDataStore, useJoinedBudgets, useJoinedTransactions } from '@/stores/useDataStore';
import type { BudgetWithCategory } from '@/db/queries';

/** Shape of a budget enriched with live spending data. */
export type BudgetWithSpend = BudgetWithCategory & {
  spent: number;
  pct: number;
  remaining: number;
  isOverBudget: boolean;
  isWarning: boolean;
};

export function useBudgetList() {
  const allBudgets = useJoinedBudgets();
  const transactions = useJoinedTransactions();
  const isLoaded = useDataStore((s) => s.isLoaded);

  const currentMonth = format(new Date(), 'yyyy-MM');

  // Filter budgets to only those matching current month
  const budgets = useMemo(() => {
    return allBudgets.filter((b) => b.month === currentMonth);
  }, [allBudgets, currentMonth]);

  /**
   * Spend per category for the month — one pass, instead of a full scan per
   * budget. Keyed by the raw categoryId (null included) so a budget with no
   * category still matches uncategorised transactions, as it did before.
   */
  const spendByCategory = useMemo(() => {
    const map = new Map<string | null, number>();
    for (const t of transactions) {
      if (!t.date?.startsWith(currentMonth)) continue;
      map.set(t.categoryId, (map.get(t.categoryId) ?? 0) + (t.amount ?? 0));
    }
    return map;
  }, [transactions, currentMonth]);

  const budgetsWithSpend = useMemo(
    () =>
      budgets.map((b) => {
        const spent = spendByCategory.get(b.categoryId) ?? 0;
        const pct = b.amount > 0 ? Math.min(spent / b.amount, 1) : 0;
        const remaining = b.amount - spent;
        const isOverBudget = spent > b.amount;
        const isWarning = !isOverBudget && pct >= (b.alertThreshold ?? 0.8);
        return { ...b, spent, pct, remaining, isOverBudget, isWarning };
      }),
    [budgets, spendByCategory],
  );

  const totalBudget = budgets.reduce((s, b) => s + b.amount, 0);
  const totalSpent = budgetsWithSpend.reduce((s, b) => s + b.spent, 0);

  return { budgetsWithSpend, totalBudget, totalSpent, loading: !isLoaded, currentMonth };
}
