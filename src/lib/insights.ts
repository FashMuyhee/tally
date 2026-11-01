import {
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  startOfYear,
  endOfYear,
  startOfDay,
  endOfDay,
  subWeeks,
  subMonths,
  subYears,
  format,
  parseISO,
  isWithinInterval,
  differenceInCalendarDays,
  eachDayOfInterval,
  eachWeekOfInterval,
  eachMonthOfInterval,
  addDays,
} from 'date-fns';
import type { TransactionDoc } from '@/db/schema';
import { transactionBudgetMonth } from './budget-month';
import { TransactionType } from './enums';
import { flowTotals } from './totals';

export type InsightsPeriod = 'Week' | 'Month' | 'Year' | 'Custom';
export type InsightsDateRange = { start: Date; end: Date };
export type InsightsBarDatum = { label: string; value: number; active?: boolean };
type InsightsTransaction = Pick<TransactionDoc, 'date' | 'budgetMonth' | 'type' | 'amount'>;

export function insightsDateRange(
  period: InsightsPeriod,
  customRange?: InsightsDateRange,
  now = new Date(),
): InsightsDateRange {
  switch (period) {
    case 'Week':
      return {
        start: startOfWeek(now, { weekStartsOn: 1 }),
        end: endOfWeek(now, { weekStartsOn: 1 }),
      };
    case 'Month':
      return { start: startOfMonth(now), end: endOfMonth(now) };
    case 'Year':
      return { start: startOfYear(now), end: endOfYear(now) };
    case 'Custom':
      // Until a range is picked, fall back to the current month so the screen
      // still shows something meaningful rather than an empty chart.
      return customRange ?? { start: startOfMonth(now), end: endOfMonth(now) };
  }
}

export function previousInsightsDateRange(
  period: InsightsPeriod,
  customRange?: InsightsDateRange,
  now = new Date(),
): InsightsDateRange {
  // The current period is only part-way through, so the one before it stops
  // at the same point: a day into November against all of October reads as
  // "78% less" when nothing has changed. subMonths clamps the 31st to the
  // 30th, and subYears 29 Feb to the 28th.
  switch (period) {
    case 'Week': {
      const prev = subWeeks(now, 1);
      return { start: startOfWeek(prev, { weekStartsOn: 1 }), end: endOfDay(prev) };
    }
    case 'Month': {
      const prev = subMonths(now, 1);
      return { start: startOfMonth(prev), end: endOfDay(prev) };
    }
    case 'Year': {
      const prev = subYears(now, 1);
      return { start: startOfYear(prev), end: endOfDay(prev) };
    }
    case 'Custom': {
      if (!customRange) return { start: new Date(0), end: new Date(0) };
      // The equally-sized window immediately preceding the selected range.
      const span = customRange.end.getTime() - customRange.start.getTime();
      const prevEnd = new Date(customRange.start.getTime() - 1);
      return { start: new Date(prevEnd.getTime() - span), end: prevEnd };
    }
  }
}

export function expensesForInsights<T extends InsightsTransaction>(
  txs: T[],
  period: InsightsPeriod,
  { start, end }: InsightsDateRange,
): T[] {
  const budgetBased = period === 'Month' || period === 'Year';
  const firstMonth = format(start, 'yyyy-MM');
  const lastMonth = format(end, 'yyyy-MM');
  return txs.filter((t) => {
    if (t.type !== TransactionType.Expense) return false;
    if (budgetBased) {
      const month = transactionBudgetMonth(t);
      return month >= firstMonth && month <= lastMonth;
    }
    return isWithinInterval(parseISO(t.date), { start, end });
  });
}

/**
 * Spending in the comparison window. Month and Year select by budget month,
 * which ignores the window's end date, so the cut-off day is applied to the
 * actual date as well — the same rule as the Home screen's month-to-date.
 */
export function previousPeriodExpenses<T extends InsightsTransaction>(
  txs: T[],
  period: InsightsPeriod,
  customRange?: InsightsDateRange,
  now = new Date(),
): T[] {
  const range = previousInsightsDateRange(period, customRange, now);
  const cutoff = format(range.end, 'yyyy-MM-dd');
  return expensesForInsights(txs, period, range).filter((t) => t.date <= cutoff);
}

export function insightsBarData(
  period: InsightsPeriod,
  transactions: InsightsTransaction[],
  range: InsightsDateRange,
  now = new Date(),
): InsightsBarDatum[] {
  const txs = expensesForInsights(transactions, period, range);

  if (period === 'Week') {
    const weekStart = range.start;
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const todayStr = format(now, 'yyyy-MM-dd');
    return days.map((label, i) => {
      const day = new Date(weekStart);
      day.setDate(weekStart.getDate() + i);
      const dateStr = format(day, 'yyyy-MM-dd');
      const value = flowTotals(
        txs.filter((t) => t.type === TransactionType.Expense && t.date === dateStr),
      ).spent;
      return { label, value, ...(dateStr === todayStr && { active: true }) };
    });
  }

  if (period === 'Month') {
    const monthStart = range.start;
    const monthEnd = range.end;
    const weeks: { label: string; start: Date; end: Date }[] = [];
    let cursor = new Date(monthStart);
    let weekNum = 1;
    while (cursor <= monthEnd) {
      const rawEnd = endOfWeek(cursor, { weekStartsOn: 1 });
      const weekEnd = rawEnd < monthEnd ? rawEnd : new Date(monthEnd);
      weeks.push({ label: `W${weekNum}`, start: new Date(cursor), end: weekEnd });
      cursor = startOfDay(addDays(weekEnd, 1));
      weekNum++;
    }
    const currentWeekLabel = `W${weeks.findIndex((w) => isWithinInterval(now, { start: w.start, end: w.end })) + 1}`;
    const bars: InsightsBarDatum[] = weeks.map((w) => {
      const value = flowTotals(
        txs.filter((t) => {
          if (t.type !== TransactionType.Expense) return false;
          const d = parseISO(t.date);
          return isWithinInterval(d, { start: w.start, end: w.end });
        }),
      ).spent;
      return { label: w.label, value, ...(w.label === currentWeekLabel && { active: true }) };
    });
    const early = flowTotals(txs.filter((t) => parseISO(t.date) < monthStart)).spent;
    const later = flowTotals(txs.filter((t) => parseISO(t.date) > monthEnd)).spent;
    // Keep purchases outside the month visible without pretending they happened on the 1st.
    if (early > 0) bars.unshift({ label: 'Early', value: early });
    if (later > 0) bars.push({ label: 'Later', value: later });
    return bars;
  }

  if (period === 'Year') {
    const months = [
      'Jan',
      'Feb',
      'Mar',
      'Apr',
      'May',
      'Jun',
      'Jul',
      'Aug',
      'Sep',
      'Oct',
      'Nov',
      'Dec',
    ];
    const year = range.start.getFullYear();
    const currentMonth = now.getMonth();
    return months.map((label, i) => {
      const monthStr = `${year}-${String(i + 1).padStart(2, '0')}`;
      const value = flowTotals(
        txs.filter(
          (t) => t.type === TransactionType.Expense && transactionBudgetMonth(t) === monthStr,
        ),
      ).spent;
      return { label, value, ...(i === currentMonth && { active: true }) };
    });
  }

  return buildCustomBarData(txs, range.start, range.end);
}

/**
 * Buckets a custom range into readable bars: days for a short window, weeks for
 * up to a quarter, months beyond that — so a two-year range does not render
 * hundreds of unreadable bars.
 */
function buildCustomBarData(
  txs: InsightsTransaction[],
  start: Date,
  end: Date,
): InsightsBarDatum[] {
  const sumBetween = (from: Date, to: Date) =>
    flowTotals(
      txs.filter((t) => {
        if (t.type !== TransactionType.Expense) return false;
        return isWithinInterval(parseISO(t.date), { start: from, end: to });
      }),
    ).spent;

  const spanDays = differenceInCalendarDays(end, start) + 1;

  if (spanDays <= 14) {
    return eachDayOfInterval({ start, end }).map((day) => ({
      label: format(day, 'd MMM'),
      value: sumBetween(startOfDay(day), endOfDay(day)),
    }));
  }

  if (spanDays <= 92) {
    return eachWeekOfInterval({ start, end }, { weekStartsOn: 1 }).map((weekStart) => {
      // Clamp partial buckets to the selected range's edges.
      const from = weekStart < start ? start : weekStart;
      const rawEnd = endOfWeek(weekStart, { weekStartsOn: 1 });
      const to = rawEnd > end ? end : rawEnd;
      return { label: format(from, 'd MMM'), value: sumBetween(from, to) };
    });
  }

  return eachMonthOfInterval({ start, end }).map((monthStart) => {
    const from = monthStart < start ? start : monthStart;
    const rawEnd = endOfMonth(monthStart);
    const to = rawEnd > end ? end : rawEnd;
    return { label: format(monthStart, 'MMM'), value: sumBetween(from, to) };
  });
}
