import { format, getDaysInMonth, parseISO } from 'date-fns';
import { useMemo } from 'react';
import { useDataStore, useJoinedBudgets, useJoinedTransactions } from '@/stores';
import {
  effectiveBudget,
  transactionBudgetMonth,
  forecastBudgetExpenses,
  projectBudgetSpend,
  TransactionType,
} from '@/lib';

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
          (t) => t.categoryId === budget.categoryId && transactionBudgetMonth(t) === budgetMonth,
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
  const isFutureMonth = budgetMonth > format(new Date(), 'yyyy-MM');
  const daysElapsed = isFutureMonth ? 0 : isCurrentMonth ? new Date().getDate() : daysInMonth;
  /**
   * Days until the budget rolls over, counting today.
   *
   * `daysInMonth - daysElapsed` was one short: on 3 September that gave 27,
   * but the reset falls on 1 October, which is 28 days away. It also disagreed
   * with the dashboard, which counts the same way this now does.
   */
  const daysLeft = isFutureMonth ? daysInMonth : isCurrentMonth ? daysInMonth - daysElapsed + 1 : 0;
  const dailyAvg = daysElapsed > 0 ? spent / daysElapsed : 0;

  /**
   * What is contractually still to come in this category before month end —
   * read from the recurring templates rather than extrapolated, because they
   * already say exactly when and how much.
   */
  const committed = useMemo(() => {
    if ((!isCurrentMonth && !isFutureMonth) || !budget) return 0;
    return forecastBudgetExpenses(transactions, budgetMonth)
      .filter((i) => i.categoryId === budget.categoryId)
      .reduce((s, i) => s + i.amount, 0);
  }, [transactions, budget, isCurrentMonth, isFutureMonth, budgetMonth]);

  const projection = useMemo(
    () =>
      projectBudgetSpend({
        monthTransactions: catTxs,
        committed,
        daysElapsed,
        daysInMonth,
        rateMonth: budgetMonth,
      }),
    [catTxs, committed, daysElapsed, daysInMonth, budgetMonth],
  );

  const monthLabel = format(monthDate, 'MMMM yyyy');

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
    projection,
    isCurrentMonth,
    isFutureMonth,
    monthLabel,
    loading: !budgetsLoaded && !budget,
  };
}
