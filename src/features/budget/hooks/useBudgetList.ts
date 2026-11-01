import { useLocalSearchParams } from 'expo-router';
import { format } from 'date-fns';
import { useMemo, useState } from 'react';
import { useDataStore, useJoinedBudgets, useJoinedTransactions } from '@/stores';
import type { BudgetWithCategory } from '@/db/queries';
import {
  isBudgetMonth,
  createBudgetResolver,
  transactionBudgetMonth,
  TransactionType,
} from '@/lib';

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

  /**
   * Spend per category for the month — one pass, instead of a full scan per
   * budget. Keyed by the raw categoryId (null included) so a budget with no
   * category still matches uncategorised transactions, as it did before.
   */
  const spendByCategory = useMemo(() => {
    const map = new Map<string | null, number>();
    for (const t of transactions) {
      if (transactionBudgetMonth(t) !== currentMonth) continue;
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

  const { assignedIncome, assignedSpent, earlyIncome, earlySpent } = useMemo(() => {
    let assignedIncome = 0;
    let assignedSpent = 0;
    let earlyIncome = 0;
    let earlySpent = 0;
    for (const transaction of transactions) {
      if (transactionBudgetMonth(transaction) !== currentMonth) continue;
      const early = transaction.date.slice(0, 7) < currentMonth;
      if (transaction.type === TransactionType.Income) {
        assignedIncome += transaction.amount;
        if (early) earlyIncome += transaction.amount;
      } else {
        assignedSpent += transaction.amount;
        if (early) earlySpent += transaction.amount;
      }
    }
    return { assignedIncome, assignedSpent, earlyIncome, earlySpent };
  }, [transactions, currentMonth]);

  return {
    assignedIncome,
    assignedSpent,
    earlyIncome,
    earlySpent,
    setCurrentMonth,
    budgetsWithSpend,
    totalBudget,
    totalSpent,
    loading: !budgetsLoaded || !transactionsLoaded || !categoriesLoaded,
    currentMonth,
  };
}
