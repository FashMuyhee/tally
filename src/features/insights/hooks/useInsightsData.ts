import { useMemo } from 'react';
import { format } from 'date-fns';
import type { CustomDateRange } from '@/features/shared/hooks';
import {
  expensesForInsights,
  flowTotals,
  insightsBarData,
  insightsDateRange,
  previousInsightsDateRange,
} from '@/lib';
import { useToday } from '@/hooks';
import { useAppStore, useDataStore, useJoinedTransactions } from '@/stores';
import type { Period } from '../components';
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
  earlySpent: number;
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
  const now = useToday();
  const user = useAppStore((s) => s.user);
  const privacyMode = useAppStore((s) => s.privacyMode);

  const transactions = useJoinedTransactions();
  const txsLoaded = useDataStore((s) => s.loaded.transactions);
  const categoriesLoaded = useDataStore((s) => s.loaded.categories);

  // Memoised because insightsBarData walks the whole transaction list once per bar
  // (twelve times for the Year period) and the insights tab stays mounted.
  const derived = useMemo(() => {
    const range = insightsDateRange(period, customRange, now);
    const { start: prevStart, end: prevEnd } = previousInsightsDateRange(period, customRange, now);

    const periodExpenses = expensesForInsights(transactions, period, range);
    const spent = flowTotals(periodExpenses).spent;
    const earlySpent = flowTotals(
      periodExpenses.filter((t) => t.date.slice(0, 7) < format(range.start, 'yyyy-MM')),
    ).spent;

    const lastPeriodSpent = flowTotals(
      expensesForInsights(transactions, period, { start: prevStart, end: prevEnd }),
    ).spent;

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
      earlySpent,
      lastPeriodSpent,
      catSegments,
      tagSegments,
      barData: insightsBarData(period, transactions, range, now),
      insightText: generateInsight(period, spent, lastPeriodSpent, catSegments),
      periodLabel: headingLabel(period, range),
    };
  }, [transactions, period, customRange, now]);

  const symbol = user?.currencySymbol ?? '₦';

  if (privacyMode) {
    return {
      symbol,
      spent: PRIVACY_SPENT,
      earlySpent: 0,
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
    loading: !txsLoaded || !categoriesLoaded,
  };
}
