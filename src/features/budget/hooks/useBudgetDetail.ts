import { format, getDaysInMonth, parseISO } from 'date-fns';
import { useMemo } from 'react';
import { useDataStore, useJoinedBudgets, useJoinedTransactions } from '@/stores/useDataStore';

export function useBudgetDetail(id: string | undefined) {
  const budgets = useJoinedBudgets();
  const transactions = useJoinedTransactions();
  const isLoaded = useDataStore((s) => s.isLoaded);

  const budget = useMemo(() => budgets.find((b) => b.id === id) || null, [budgets, id]);

  // Scope spending to the budget's own month, not whatever month it is today —
  // otherwise opening an older budget listed the current month's transactions.
  const budgetMonth = budget?.month ?? format(new Date(), 'yyyy-MM');
  const catTxs = useMemo(() => {
    return budget
      ? transactions.filter(
          (t) => t.categoryId === budget.categoryId && t.date?.startsWith(budgetMonth),
        )
      : [];
  }, [budget, transactions, budgetMonth]);

  const spent = catTxs.reduce((s, t) => s + (t.amount ?? 0), 0);
  const remaining = budget ? budget.amount - spent : 0;
  const pct = budget && budget.amount > 0 ? Math.min(spent / budget.amount, 1) : 0;

  // daysLeft / dailyAvg / forecast were previously hardcoded around a fixed
  // `daysLeft = 3` and a 30-day month, so every figure here was wrong.
  const monthDate = parseISO(`${budgetMonth}-01`);
  const daysInMonth = getDaysInMonth(monthDate);
  const isCurrentMonth = budgetMonth === format(new Date(), 'yyyy-MM');
  // A past month is fully elapsed; the current one is elapsed up to today.
  const daysElapsed = isCurrentMonth ? new Date().getDate() : daysInMonth;
  const daysLeft = Math.max(daysInMonth - daysElapsed, 0);
  const dailyAvg = spent / Math.max(daysElapsed, 1);
  const forecast = dailyAvg * daysInMonth;
  const monthLabel = format(monthDate, 'MMMM');

  return {
    budget,
    catTxs,
    spent,
    remaining,
    pct,
    daysLeft,
    dailyAvg,
    forecast,
    monthLabel,
    loading: !isLoaded,
  };
}
