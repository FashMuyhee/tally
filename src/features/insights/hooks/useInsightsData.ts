import { useEffect, useState } from 'react';
import {
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  startOfYear,
  endOfYear,
  subWeeks,
  subMonths,
  format,
  parseISO,
  isWithinInterval,
} from 'date-fns';
import { getTransactions, TransactionWithCategory } from '@/db/queries';
import { TransactionType } from '@/lib';
import { useAppStore } from '@/stores';
import { Period } from '../components';
import {
  PRIVACY_SPENT,
  PRIVACY_BAR_DATA,
  PRIVACY_CAT_SEGMENTS,
  PRIVACY_INSIGHT_TEXT,
} from '@/lib/privacy-data';

type BarDatum = { label: string; value: number; active?: boolean };
type CatSegment = { name: string; value: number; color: string };

export interface InsightsData {
  symbol: string;
  spent: number;
  lastPeriodSpent: number;
  barData: BarDatum[];
  catSegments: CatSegment[];
  insightText: string;
  loading: boolean;
}

function getDateRange(period: Period): { start: Date; end: Date } {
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
    case 'All':
      return { start: new Date(0), end: now };
  }
}

function getPrevDateRange(period: Period): { start: Date; end: Date } {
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
    case 'All':
      return { start: new Date(0), end: new Date(0) };
  }
}

function filterExpenses(txs: TransactionWithCategory[], start: Date, end: Date) {
  return txs.filter((t) => {
    if (t.type !== TransactionType.Expense) return false;
    const d = parseISO(t.date);
    return isWithinInterval(d, { start, end });
  });
}

function buildBarData(period: Period, txs: TransactionWithCategory[]): BarDatum[] {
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

  // All: last 6 months
  return Array.from({ length: 6 }, (_, i) => {
    const d = subMonths(now, 5 - i);
    const monthStr = format(d, 'yyyy-MM');
    const value = txs
      .filter((t) => t.type === TransactionType.Expense && t.date.startsWith(monthStr))
      .reduce((sum, t) => sum + (t.amount ?? 0), 0);
    return { label: format(d, 'MMM'), value, ...(i === 5 && { active: true }) };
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
  const periodLabel = period.toLowerCase();

  if (period !== 'All' && lastPeriodSpent > 0) {
    const pctChange = (((spent - lastPeriodSpent) / lastPeriodSpent) * 100).toFixed(0);
    if (Number(pctChange) < -5) {
      return `You spent ${Math.abs(Number(pctChange))}% less this ${periodLabel} vs last ${periodLabel}. ${topCat.name} is your top category at ${topPct}% of spend.`;
    }
    if (Number(pctChange) > 5) {
      return `Spending is up ${pctChange}% this ${periodLabel}. ${topCat.name} is your biggest category at ${topPct}% of spend.`;
    }
  }

  return `${topCat.name} is your top spending category at ${topPct}% of spend this ${periodLabel}.`;
}

export function useInsightsData(period: Period): InsightsData {
  const user = useAppStore((s) => s.user);
  const privacyMode = useAppStore((s) => s.privacyMode);
  const lastMutationAt = useAppStore((s) => s.lastMutationAt);
  const authUser = useAppStore((s) => s.authUser);

  const [transactions, setTransactions] = useState<TransactionWithCategory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authUser) return;
    setLoading(true);
    getTransactions(authUser.uid).then((txs) => {
      setTransactions(txs);
      setLoading(false);
    });
  }, [lastMutationAt, authUser?.uid]);

  const symbol = user?.currencySymbol ?? '₦';

  if (privacyMode) {
    return {
      symbol,
      spent: PRIVACY_SPENT,
      lastPeriodSpent: 285000,
      barData: PRIVACY_BAR_DATA as any,
      catSegments: PRIVACY_CAT_SEGMENTS,
      insightText: PRIVACY_INSIGHT_TEXT,
      loading: false,
    };
  }

  const { start, end } = getDateRange(period);
  const { start: prevStart, end: prevEnd } = getPrevDateRange(period);

  const periodExpenses = filterExpenses(transactions, start, end);
  const spent = periodExpenses.reduce((sum, t) => sum + (t.amount ?? 0), 0);

  const lastPeriodSpent =
    period === 'All'
      ? 0
      : filterExpenses(transactions, prevStart, prevEnd).reduce(
          (sum, t) => sum + (t.amount ?? 0),
          0,
        );

  const catMap = new Map<string, { name: string; color: string; value: number }>();
  periodExpenses.forEach((t) => {
    const key = t.categoryId ?? 'other';
    const existing = catMap.get(key);
    if (existing) {
      existing.value += t.amount ?? 0;
    } else {
      catMap.set(key, {
        name: t.categoryName ?? 'Other',
        color: t.categoryColor ?? '#888888',
        value: t.amount ?? 0,
      });
    }
  });

  const catSegments = Array.from(catMap.values())
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);

  const barData = buildBarData(period, transactions);
  const insightText = generateInsight(period, spent, lastPeriodSpent, catSegments);

  return { symbol, spent, lastPeriodSpent, barData, catSegments, insightText, loading };
}
