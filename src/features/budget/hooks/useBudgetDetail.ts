import { format, getDaysInMonth, parseISO } from 'date-fns';
import { useMemo } from 'react';
import { useDataStore, useJoinedBudgets, useJoinedTransactions } from '@/stores/useDataStore';
import { effectiveBudget, TransactionType } from '@/lib';

/**
 * How much of a month has to have passed before a straight-line projection of
 * it is worth showing. Five days is roughly where one unusual purchase stops
 * dominating the average.
 */
const FORECAST_MIN_DAYS = 5;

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
  /**
   * Days until the budget rolls over, counting today.
   *
   * `daysInMonth - daysElapsed` was one short: on 3 September that gave 27,
   * but the reset falls on 1 October, which is 28 days away. It also disagreed
   * with the dashboard, which counts the same way this now does.
   */
  const daysLeft = isCurrentMonth ? daysInMonth - daysElapsed + 1 : 0;
  const dailyAvg = spent / Math.max(daysElapsed, 1);
  const forecast = dailyAvg * daysInMonth;
  /**
   * A projection from two days of data is noise: on the 1st the forecast is
   * simply the day's spend times the month, so one big purchase reads as a
   * catastrophe. It is withheld until there is enough of the month behind it
   * to mean anything.
   */
  const forecastReliable = daysElapsed >= FORECAST_MIN_DAYS;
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
    forecastReliable,
    isCurrentMonth,
    monthLabel,
    loading: !budgetsLoaded && !budget,
  };
}
