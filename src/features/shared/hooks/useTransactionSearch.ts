import { format } from 'date-fns';
import { useEffect, useMemo, useRef, useState } from 'react';
import { DATE_KEY, flowTotals } from '@/lib';
import { useAppStore } from '@/stores';
import { useJoinedTransactions } from '@/stores/useDataStore';

export const SEARCH_PERIODS = ['7d', '30d', 'All'] as const;
export type SearchPeriod = (typeof SEARCH_PERIODS)[number];

const PERIOD_DAYS: Record<SearchPeriod, number | null> = { '7d': 7, '30d': 30, All: null };

/** Inclusive lower bound for a period, as a YYYY-MM-DD string. */
function periodStart(period: SearchPeriod): string | null {
  const days = PERIOD_DAYS[period];
  if (days === null) return null;
  const d = new Date();
  d.setDate(d.getDate() - days);
  // Local, not UTC — transaction dates are stored in local time, so a UTC
  // boundary put the cut-off on the wrong day for part of every day.
  return format(d, DATE_KEY);
}

/**
 * Merchant/tag/note search over the synced transactions, scoped to a period, plus
 * the recent-terms list. Matching runs in memory — there is no query round trip
 * between a keystroke and its results.
 */
export function useTransactionSearch() {
  const [query, setQuery] = useState('');
  const [period, setPeriod] = useState<SearchPeriod>('30d');

  const transactions = useJoinedTransactions();
  const recentSearches = useAppStore((s) => s.recentSearches);
  const addRecentSearch = useAppStore((s) => s.addRecentSearch);
  const clearRecentSearches = useAppStore((s) => s.clearRecentSearches);

  const results = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return [];
    const from = periodStart(period);
    return transactions.filter((t) => {
      if (from && t.date < from) return false;
      return (
        t.merchant.toLowerCase().includes(needle) ||
        (t.note ?? '').toLowerCase().includes(needle) ||
        (t.tags ?? []).some((tag) => tag.includes(needle)) ||
        (t.items ?? []).some((item) => item.name.toLowerCase().includes(needle))
      );
    });
  }, [query, period, transactions]);

  // Split by direction, not summed: amounts are unsigned, so adding a salary to
  // a rent payment gave a "total" that matched neither the rows nor reality.
  const totals = useMemo(() => flowTotals(results), [results]);

  // Remember a term once it has actually found something, so the recents list
  // reflects searches that worked rather than every keystroke on the way there.
  const pendingTerm = useRef('');
  pendingTerm.current = results.length > 0 ? query.trim() : '';
  useEffect(() => {
    return () => {
      if (pendingTerm.current) addRecentSearch(pendingTerm.current);
    };
  }, [addRecentSearch]);

  return {
    query,
    setQuery,
    clearQuery: () => setQuery(''),
    period,
    setPeriod,
    results,
    totals,
    recentSearches,
    clearRecentSearches,
    /** Commits the current term to recents when the keyboard's search key is hit. */
    handleSubmit: () => {
      if (results.length > 0) addRecentSearch(query.trim());
    },
  };
}
