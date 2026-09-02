import { format, getDaysInMonth, parseISO } from 'date-fns';
import { useMemo } from 'react';
import { useDataStore, useJoinedBudgets, useJoinedTransactions } from '@/stores/useDataStore';
import { effectiveBudget, TransactionType } from '@/lib';

export function useBudgetDetail(id: string | undefined) {
  const budgets = useJoinedBudgets();
  const transactions = useJoinedTransactions();
  const budgetsLoaded = useDataStore((s) => s.loaded.budgets);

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

  /** Rollover carried in from earlier months; zero unless the budget rolls over. */
  const { rollover, total: limit } = useMemo(
    () =>
      budget ? effectiveBudget(budget, budgets, transactions) : { base: 0, rollover: 0, total: 0 },
    [budget, budgets, transactions],
  );

  const spent = catTxs.reduce(
    (s, t) => (t.type === TransactionType.Income ? s : s + (t.amount ?? 0)),
    0,
  );
  const remaining = limit - spent;
  const pct = limit > 0 ? Math.min(spent / limit, 1) : 0;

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
    rollover,
    limit,
    spent,
    remaining,
    pct,
    daysLeft,
    dailyAvg,
    forecast,
    monthLabel,
    loading: !budgetsLoaded && !budget,
  };
}
