import { useState, useEffect, useMemo } from 'react';
import { getTransactions, TransactionWithCategory } from '@/db/queries';
import { useAppStore } from '@/stores';

/**
 * Hook to fetch and manage transactions
 *  Triggers a re-fetch on every store mutation
 */
export function useTransactions() {
  const lastMutationAt = useAppStore((s) => s.lastMutationAt);
  const [transactions, setTransactions] = useState<TransactionWithCategory[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = async () => {
    setLoading(true);
    const txs = await getTransactions();
    setTransactions(txs);
    setLoading(false);
  };

  useEffect(() => {
    refresh();
  }, [lastMutationAt]);

  const groupedByDate = useMemo(() => {
    const groups: Record<string, TransactionWithCategory[]> = {};
    for (const tx of transactions) {
      const key = tx.date ?? '';
      if (!groups[key]) groups[key] = [];
      groups[key].push(tx);
    }
    return Object.entries(groups).sort(([a], [b]) => b.localeCompare(a));
  }, [transactions]);

  return {
    transactions,
    groupedByDate,
    loading,
    refresh,
  };
}
