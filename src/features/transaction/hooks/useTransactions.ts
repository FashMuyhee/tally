import { useMemo } from 'react';
import type { TransactionWithCategory } from '@/db/queries';
import { useAppStore } from '@/stores';
import { useDataStore, useJoinedTransactions } from '@/stores/useDataStore';
import { PRIVACY_TRANSACTIONS } from '@/lib/privacy-data';

/**
 * Hook to fetch and manage transactions.
 * Returns fake data when Privacy Mode is active.
 */
export function useTransactions() {
  const privacyMode = useAppStore((s) => s.privacyMode);

  const transactions = useJoinedTransactions();
  const txsLoaded = useDataStore((s) => s.loaded.transactions);

  const refresh = async () => {
    // Refresh is handled by Firestore onSnapshot globally
  };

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
    loading: privacyMode ? false : !txsLoaded,
    refresh,
  };
}
