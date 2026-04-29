import { useMemo } from 'react';
import { useAppStore } from '@/stores';
import { useTransactions } from '@/features/transaction/hooks';

export function useActivityFilters() {
  const filter = useAppStore((s) => s.transactionFilter);
  const setFilter = useAppStore((s) => s.setTransactionFilter);
  const { transactions, groupedByDate } = useTransactions();

  const filteredGroups = useMemo(() => {
    if (filter === 'all') return groupedByDate;
    return groupedByDate
      .map(([date, txs]) => {
        const filtered = txs.filter((t) => t.type === filter);
        return [date, filtered] as [string, typeof txs];
      })
      .filter(([, txs]) => txs.length > 0);
  }, [groupedByDate, filter]);

  return { filter, setFilter, filteredGroups, transactions };
}
