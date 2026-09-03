import { useMemo } from 'react';
import { forecastUpcoming, type UpcomingItem } from '@/lib';
import { useAppStore } from '@/stores';
import { useDataStore } from '@/stores/useDataStore';

/** An upcoming occurrence with the category fields the row needs to draw. */
export interface UpcomingRow extends UpcomingItem {
  categoryName: string | null;
  categoryIcon: string | null;
  categoryColor: string | null;
  categorySoftColor: string | null;
}

export interface UpcomingData {
  rows: UpcomingRow[];
  committed: number;
  expected: number;
  committedThisMonth: number;
  symbol: string;
  loading: boolean;
}

/**
 * The next month of committed spending, joined to categories for display.
 *
 * Gated on transactions alone — the forecast never reads budgets, and waiting
 * on collections a screen does not use is what made everything feel slow.
 */
export function useUpcoming(limit = 3): UpcomingData {
  const user = useAppStore((s) => s.user);
  const privacyMode = useAppStore((s) => s.privacyMode);

  const transactions = useDataStore((s) => s.transactions);
  const categories = useDataStore((s) => s.categories);
  const txsLoaded = useDataStore((s) => s.loaded.transactions);

  const forecast = useMemo(() => forecastUpcoming(transactions), [transactions]);

  const rows = useMemo(() => {
    const byId = new Map(categories.map((c) => [c.id, c]));
    return forecast.items.slice(0, limit).map((item) => {
      const cat = item.categoryId ? byId.get(item.categoryId) : undefined;
      return {
        ...item,
        categoryName: cat?.name ?? null,
        categoryIcon: cat?.icon ?? null,
        categoryColor: cat?.color ?? null,
        categorySoftColor: cat?.softColor ?? null,
      };
    });
  }, [forecast, categories, limit]);

  const symbol = user?.currencySymbol ?? '₦';

  // Privacy mode hides the card rather than inventing decoy bills: a made-up
  // "Rent due Tuesday" is a claim about the account, not a masked figure.
  if (privacyMode) {
    return { rows: [], committed: 0, expected: 0, committedThisMonth: 0, symbol, loading: false };
  }

  return {
    rows,
    committed: forecast.committed,
    expected: forecast.expected,
    committedThisMonth: forecast.committedThisMonth,
    symbol,
    loading: !txsLoaded,
  };
}
