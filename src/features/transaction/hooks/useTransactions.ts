import { useState, useEffect, useMemo } from 'react';
import { getTransactions, TransactionWithCategory } from '@/db/queries';
import { useAppStore } from '@/stores';
import { PRIVACY_TRANSACTIONS } from '@/lib/privacy-data';

/**
 * Hook to fetch and manage transactions.
 * Returns fake data when Privacy Mode is active.
 */
export function useTransactions() {
  const lastMutationAt = useAppStore((s) => s.lastMutationAt);
  const privacyMode = useAppStore((s) => s.privacyMode);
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

  const activeTransactions = privacyMode
    ? (PRIVACY_TRANSACTIONS as unknown as TransactionWithCategory[])
    : transactions;

  const groupedByDate = useMemo(() => {
    const groups: Record<string, TransactionWithCategory[]> = {};
    for (const tx of activeTransactions) {
      const key = tx.date ?? '';
      if (!groups[key]) groups[key] = [];
      groups[key].push(tx);
    }
    return Object.entries(groups).sort(([a], [b]) => b.localeCompare(a));
  }, [activeTransactions]);

  return {
    transactions: activeTransactions,
    groupedByDate,
    loading: privacyMode ? false : loading,
    refresh,
  };
}
