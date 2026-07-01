import { format } from 'date-fns';
import { useMemo } from 'react';
import { useDataStore, useJoinedBudgets, useJoinedTransactions } from '@/stores/useDataStore';

export function useBudgetDetail(id: string | undefined) {
  const budgets = useJoinedBudgets();
  const transactions = useJoinedTransactions();
  const isLoaded = useDataStore((s) => s.isLoaded);

  const budget = useMemo(() => budgets.find((b) => b.id === id) || null, [budgets, id]);

  const currentMonth = format(new Date(), 'yyyy-MM');
  const catTxs = useMemo(() => {
    return budget
      ? transactions.filter(
          (t) => t.categoryId === budget.categoryId && t.date?.startsWith(currentMonth),
        )
      : [];
  }, [budget, transactions, currentMonth]);

  const spent = catTxs.reduce((s, t) => s + (t.amount ?? 0), 0);
  const remaining = budget ? budget.amount - spent : 0;
  const pct = budget && budget.amount > 0 ? Math.min(spent / budget.amount, 1) : 0;
  const daysLeft = 3;
  const dailyAvg = spent / (30 - daysLeft);
  const forecast = dailyAvg * 30;

  return { budget, catTxs, spent, remaining, pct, daysLeft, dailyAvg, forecast, loading: !isLoaded };
}
