import {
  endOfDay,
  endOfWeek,
  endOfYear,
  startOfDay,
  startOfWeek,
  startOfYear,
  subDays,
  subMonths,
  subYears,
  startOfMonth,
  endOfMonth,
} from 'date-fns';
import { useMemo, useState } from 'react';
import { TransactionWithCategory } from '@/db/queries';
import { FilterPeriod, TransactionType } from '@/lib';

/** Start/end pair used when `period === FilterPeriod.Custom`. */
export interface CustomDateRange {
  start: Date;
  end: Date;
}

export interface TxFilterState {
  type: 'all' | TransactionType.Expense | TransactionType.Income;
  period: FilterPeriod;
  /** Populated only when `period === FilterPeriod.Custom`. */
  customRange?: CustomDateRange;
  /** A single tag to narrow to. Undefined means every tag, and untagged rows. */
  tag?: string;
}

/**
 * Returns the inclusive [start, end] date range for a given FilterPeriod.
 * Returns `null` for `FilterPeriod.All` (no date restriction).
 * For `FilterPeriod.Custom`, returns `customRange` if provided, else `null`.
 */
function getDateRange(
  period: FilterPeriod,
  customRange?: CustomDateRange,
): { start: Date; end: Date } | null {
  const now = new Date();
  switch (period) {
    case FilterPeriod.Today:
      return { start: startOfDay(now), end: endOfDay(now) };
    case FilterPeriod.Yesterday: {
      const yesterday = subDays(now, 1);
      return { start: startOfDay(yesterday), end: endOfDay(yesterday) };
    }
    case FilterPeriod.ThisWeek:
      return {
        start: startOfWeek(now, { weekStartsOn: 1 }),
        end: endOfWeek(now, { weekStartsOn: 1 }),
      };
    case FilterPeriod.LastWeek: {
      const lastWeekStart = startOfWeek(subDays(now, 7), { weekStartsOn: 1 });
      const lastWeekEnd = endOfWeek(subDays(now, 7), { weekStartsOn: 1 });
      return { start: lastWeekStart, end: lastWeekEnd };
    }
    case FilterPeriod.ThisMonth:
      return { start: startOfMonth(now), end: endOfMonth(now) };
    case FilterPeriod.LastMonth: {
      const lastMonth = subMonths(now, 1);
      return { start: startOfMonth(lastMonth), end: endOfMonth(lastMonth) };
    }
    case FilterPeriod.ThisYear:
      return { start: startOfYear(now), end: endOfYear(now) };
    case FilterPeriod.LastYear: {
      const lastYear = subYears(now, 1);
      return { start: startOfYear(lastYear), end: endOfYear(lastYear) };
    }
    case FilterPeriod.Custom:
      return customRange ?? null;
    default:
      return null;
  }
}

/**
 * Manages filter state (type + period + optional custom date range) and applies
 * it to a transaction list. Designed for any screen that shows a filterable list.
 */
export function useTransactionFilter(transactions: TransactionWithCategory[]) {
  const [filter, setFilter] = useState<TxFilterState>({
    type: 'all',
    period: FilterPeriod.All,
  });

  const filtered = useMemo(() => {
    let result = transactions;

    if (filter.type !== 'all') {
      result = result.filter((t) => t.type === filter.type);
    }

    const range = getDateRange(filter.period, filter.customRange);
    if (range) {
      result = result.filter((t) => {
        if (!t.date) return false;
        const txDate = new Date(t.date);
        return txDate >= range.start && txDate <= range.end;
      });
    }

    if (filter.tag) {
      result = result.filter((t) => (t.tags ?? []).includes(filter.tag!));
    }

    return result;
  }, [transactions, filter]);

  /** Groups the filtered transactions by date, newest-first. */
  const groupedByDate = useMemo(() => {
    const groups: Record<string, TransactionWithCategory[]> = {};
    for (const tx of filtered) {
      const key = tx.date ?? '';
      if (!groups[key]) groups[key] = [];
      groups[key].push(tx);
    }
    return Object.entries(groups).sort(([a], [b]) => b.localeCompare(a));
  }, [filtered]);

  return { filter, setFilter, filtered, groupedByDate };
}
