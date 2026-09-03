import { useMemo } from 'react';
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
  format,
  parseISO,
  isWithinInterval,
  differenceInCalendarDays,
  eachDayOfInterval,
  eachWeekOfInterval,
  eachMonthOfInterval,
} from 'date-fns';
import type { CustomDateRange } from '@/features/shared/hooks/useTransactionFilter';
import type { TransactionWithCategory } from '@/db/queries';
import { TransactionType } from '@/lib';
import { useAppStore } from '@/stores';
import { useDataStore, useJoinedTransactions } from '@/stores/useDataStore';
import { Period } from '../components';
import {
  PRIVACY_SPENT,
  PRIVACY_BAR_DATA,
  PRIVACY_CAT_SEGMENTS,
  PRIVACY_INSIGHT_TEXT,
} from '@/lib/privacy-data';

type BarDatum = { label: string; value: number; active?: boolean };
/**
 * `id` is the category document id, and is what makes a legend row navigable.
 * It is absent for uncategorised spend and for the privacy-mode decoys, neither
 * of which has a category screen to open.
 */
type CatSegment = { name: string; value: number; color: string; id?: string | null };

/** Spend under one tag in the period, for the tag breakdown. */
export type TagSegment = { tag: string; value: number; count: number };

/** Noun used when a period is referred to inside a sentence ("this month"). */
const PERIOD_NOUN: Record<Period, string> = {
  Week: 'week',
  Month: 'month',
  Year: 'year',
  Custom: 'period',
};

/** How the preceding comparison window is named ("vs last month"). */
const PREV_PERIOD_LABEL: Record<Period, string> = {
  Week: 'last week',
  Month: 'last month',
  Year: 'last year',
  Custom: 'the previous period',
};

const HEADING_LABEL: Record<Exclude<Period, 'Custom'>, string> = {
  Week: 'This Week',
  Month: 'This Month',
  Year: 'This Year',
};

/** Heading for the spend card — a date range when the period is custom. */
function headingLabel(period: Period, range: { start: Date; end: Date }): string {
  if (period !== 'Custom') return HEADING_LABEL[period];
  const sameYear = range.start.getFullYear() === range.end.getFullYear();
  const startFmt = sameYear ? 'd MMM' : 'd MMM yyyy';
  return `${format(range.start, startFmt)} – ${format(range.end, 'd MMM yyyy')}`;
}

export interface InsightsData {
  symbol: string;
  spent: number;
  lastPeriodSpent: number;
  barData: BarDatum[];
  catSegments: CatSegment[];
  tagSegments: TagSegment[];
  insightText: string;
  /** Heading label, e.g. "This Month" or "1 – 15 Sep". */
  periodLabel: string;
  /** Comparison label, e.g. "last month" or "the previous period". */
  prevPeriodLabel: string;
  /** Whether the account has any transaction at all, in any period. */
  hasAnyTransactions: boolean;
  loading: boolean;
}

function getDateRange(period: Period, customRange?: CustomDateRange): { start: Date; end: Date } {
  const now = new Date();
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

function getPrevDateRange(
  period: Period,
  customRange?: CustomDateRange,
): { start: Date; end: Date } {
  const now = new Date();
  switch (period) {
    case 'Week': {
      const prev = subWeeks(now, 1);
      return {
        start: startOfWeek(prev, { weekStartsOn: 1 }),
        end: endOfWeek(prev, { weekStartsOn: 1 }),
      };
    }
    case 'Month': {
      const prev = subMonths(now, 1);
      return { start: startOfMonth(prev), end: endOfMonth(prev) };
    }
    case 'Year': {
      const prev = new Date(now.getFullYear() - 1, 0, 1);
      return { start: startOfYear(prev), end: endOfYear(prev) };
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

function filterExpenses(txs: TransactionWithCategory[], start: Date, end: Date) {
  return txs.filter((t) => {
    if (t.type !== TransactionType.Expense) return false;
    const d = parseISO(t.date);
    return isWithinInterval(d, { start, end });
  });
}

function buildBarData(
  period: Period,
  txs: TransactionWithCategory[],
  range: { start: Date; end: Date },
): BarDatum[] {
  const now = new Date();

  if (period === 'Week') {
    const weekStart = startOfWeek(now, { weekStartsOn: 1 });
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const todayStr = format(now, 'yyyy-MM-dd');
    return days.map((label, i) => {
      const day = new Date(weekStart);
      day.setDate(weekStart.getDate() + i);
      const dateStr = format(day, 'yyyy-MM-dd');
      const value = txs
        .filter((t) => t.type === TransactionType.Expense && t.date === dateStr)
        .reduce((sum, t) => sum + (t.amount ?? 0), 0);
      return { label, value, ...(dateStr === todayStr && { active: true }) };
    });
  }

  if (period === 'Month') {
    const monthStart = startOfMonth(now);
    const monthEnd = endOfMonth(now);
    const weeks: { label: string; start: Date; end: Date }[] = [];
    let cursor = new Date(monthStart);
    let weekNum = 1;
    while (cursor <= monthEnd) {
      const rawEnd = endOfWeek(cursor, { weekStartsOn: 1 });
      const weekEnd = rawEnd < monthEnd ? rawEnd : new Date(monthEnd);
      weeks.push({ label: `W${weekNum}`, start: new Date(cursor), end: weekEnd });
      cursor = new Date(weekEnd);
      cursor.setDate(cursor.getDate() + 1);
      weekNum++;
    }
    const currentWeekLabel = `W${weeks.findIndex((w) => isWithinInterval(now, { start: w.start, end: w.end })) + 1}`;
    return weeks.map((w) => {
      const value = txs
        .filter((t) => {
          if (t.type !== TransactionType.Expense) return false;
          const d = parseISO(t.date);
          return isWithinInterval(d, { start: w.start, end: w.end });
        })
        .reduce((sum, t) => sum + (t.amount ?? 0), 0);
      return { label: w.label, value, ...(w.label === currentWeekLabel && { active: true }) };
    });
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
    const year = now.getFullYear();
    const currentMonth = now.getMonth();
    return months.map((label, i) => {
      const monthStr = `${year}-${String(i + 1).padStart(2, '0')}`;
      const value = txs
        .filter((t) => t.type === TransactionType.Expense && t.date.startsWith(monthStr))
        .reduce((sum, t) => sum + (t.amount ?? 0), 0);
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
function buildCustomBarData(txs: TransactionWithCategory[], start: Date, end: Date): BarDatum[] {
  const sumBetween = (from: Date, to: Date) =>
    txs
      .filter((t) => {
        if (t.type !== TransactionType.Expense) return false;
        return isWithinInterval(parseISO(t.date), { start: from, end: to });
      })
      .reduce((sum, t) => sum + (t.amount ?? 0), 0);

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

function generateInsight(
  period: Period,
  spent: number,
  lastPeriodSpent: number,
  catSegments: CatSegment[],
): string {
  if (catSegments.length === 0 || spent === 0) {
    return 'No expenses recorded yet for this period. Add your first transaction to see insights.';
  }

  const topCat = catSegments[0];
  const total = catSegments.reduce((s, c) => s + c.value, 0);
  const topPct = total > 0 ? Math.round((topCat.value / total) * 100) : 0;
  // Reading the period name directly produced "this all" (and would now produce
  // "this custom"), so each period maps to a noun that reads as a sentence.
  const noun = PERIOD_NOUN[period];
  const prev = PREV_PERIOD_LABEL[period];

  if (lastPeriodSpent > 0) {
    const pctChange = (((spent - lastPeriodSpent) / lastPeriodSpent) * 100).toFixed(0);
    if (Number(pctChange) < -5) {
      return `You spent ${Math.abs(Number(pctChange))}% less this ${noun} vs ${prev}. ${topCat.name} is your top category at ${topPct}% of spend.`;
    }
    if (Number(pctChange) > 5) {
      return `Spending is up ${pctChange}% this ${noun}. ${topCat.name} is your biggest category at ${topPct}% of spend.`;
    }
  }

  return `${topCat.name} is your top spending category at ${topPct}% of spend this ${noun}.`;
}

export function useInsightsData(period: Period, customRange?: CustomDateRange): InsightsData {
  const user = useAppStore((s) => s.user);
  const privacyMode = useAppStore((s) => s.privacyMode);

  const transactions = useJoinedTransactions();
  const txsLoaded = useDataStore((s) => s.loaded.transactions);

  // Memoised because buildBarData walks the whole transaction list once per bar
  // (twelve times for the Year period) and the insights tab stays mounted.
  const derived = useMemo(() => {
    const range = getDateRange(period, customRange);
    const { start, end } = range;
    const { start: prevStart, end: prevEnd } = getPrevDateRange(period, customRange);

    const periodExpenses = filterExpenses(transactions, start, end);
    const spent = periodExpenses.reduce((sum, t) => sum + (t.amount ?? 0), 0);

    const lastPeriodSpent = filterExpenses(transactions, prevStart, prevEnd).reduce(
      (sum, t) => sum + (t.amount ?? 0),
      0,
    );

    const catMap = new Map<string, CatSegment>();
    periodExpenses.forEach((t) => {
      const key = t.categoryId ?? 'other';
      const existing = catMap.get(key);
      if (existing) {
        existing.value += t.amount ?? 0;
      } else {
        catMap.set(key, {
          id: t.categoryId,
          name: t.categoryName ?? 'Other',
          color: t.categoryColor ?? '#888888',
          value: t.amount ?? 0,
        });
      }
    });

    const catSegments = Array.from(catMap.values())
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);

    // Tags cut across categories, so this is the one breakdown the donut
    // cannot express — a transaction can carry several.
    const tagMap = new Map<string, { value: number; count: number }>();
    periodExpenses.forEach((t) => {
      for (const tag of t.tags ?? []) {
        const entry = tagMap.get(tag) ?? { value: 0, count: 0 };
        entry.value += t.amount ?? 0;
        entry.count += 1;
        tagMap.set(tag, entry);
      }
    });

    const tagSegments: TagSegment[] = [...tagMap.entries()]
      .map(([tag, v]) => ({ tag, ...v }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6);

    return {
      spent,
      lastPeriodSpent,
      catSegments,
      tagSegments,
      barData: buildBarData(period, transactions, range),
      insightText: generateInsight(period, spent, lastPeriodSpent, catSegments),
      periodLabel: headingLabel(period, range),
    };
  }, [transactions, period, customRange]);

  const symbol = user?.currencySymbol ?? '₦';

  if (privacyMode) {
    return {
      symbol,
      spent: PRIVACY_SPENT,
      lastPeriodSpent: 285000,
      barData: PRIVACY_BAR_DATA as any,
      catSegments: PRIVACY_CAT_SEGMENTS,
      // No decoy tags: inventing "reimbursable" would be a claim about the
      // account rather than a masked figure.
      tagSegments: [],
      insightText: PRIVACY_INSIGHT_TEXT,
      periodLabel: 'This Month',
      prevPeriodLabel: PREV_PERIOD_LABEL.Month,
      // Privacy mode shows decoys, so it must never fall through to the
      // "nothing recorded yet" state and give the real account away.
      hasAnyTransactions: true,
      loading: false,
    };
  }

  return {
    symbol,
    ...derived,
    prevPeriodLabel: PREV_PERIOD_LABEL[period],
    hasAnyTransactions: transactions.length > 0,
    loading: !txsLoaded,
  };
}
