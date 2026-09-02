import { useMemo } from 'react';
import { useDataStore } from '@/stores/useDataStore';

/**
 * Transaction count per category id, tallied from the synced store.
 *
 * The categories list used to fire one `getCountFromServer` per category —
 * a dozen parallel round trips before the list could render, and the same
 * again on every mutation. Every transaction is already in memory, so one
 * pass over it answers all of them.
 */
export function useCategoryTxCounts(): Record<string, number> {
  const transactions = useDataStore((s) => s.transactions);

  return useMemo(() => {
    const counts: Record<string, number> = {};
    for (const tx of transactions) {
      if (!tx.categoryId) continue;
      counts[tx.categoryId] = (counts[tx.categoryId] ?? 0) + 1;
    }
    return counts;
  }, [transactions]);
}
