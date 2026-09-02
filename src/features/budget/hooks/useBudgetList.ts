import { format } from 'date-fns';
import { useMemo } from 'react';
import { useDataStore, useJoinedBudgets, useJoinedTransactions } from '@/stores/useDataStore';
import type { BudgetWithCategory } from '@/db/queries';
import { createBudgetResolver, TransactionType } from '@/lib';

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
      if (t.type === TransactionType.Income) continue;
      map.set(t.categoryId, (map.get(t.categoryId) ?? 0) + (t.amount ?? 0));
    }
    return map;
  }, [transactions, currentMonth]);

  const budgetsWithSpend = useMemo(() => {
    const resolver = createBudgetResolver(allBudgets, transactions);

    return budgets.map((b) => {
      const spent = spendByCategory.get(b.categoryId) ?? 0;
      // Progress is measured against the rolled-over limit, not the amount the
      // user typed — otherwise turning rollover on changes nothing they see.
      const { rollover, total: limit } = resolver.effective(b);
      const pct = limit > 0 ? Math.min(spent / limit, 1) : 0;
      const remaining = limit - spent;
      const isOverBudget = spent > limit;
      const isWarning = !isOverBudget && pct >= (b.alertThreshold ?? 0.8);
      return { ...b, spent, pct, remaining, isOverBudget, isWarning, rollover, limit };
    });
  }, [budgets, allBudgets, transactions, spendByCategory]);

  const totalBudget = budgetsWithSpend.reduce((s, b) => s + b.limit, 0);
  const totalSpent = budgetsWithSpend.reduce((s, b) => s + b.spent, 0);

  return { budgetsWithSpend, totalBudget, totalSpent, loading: !budgetsLoaded, currentMonth };
}
