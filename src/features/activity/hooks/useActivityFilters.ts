import { useMemo } from 'react';
import { useTransactions } from '@/features/transaction/hooks';
import { useTransactionFilter } from '@/features/shared/hooks';
import { allTags } from '@/lib';

/**
 * Combines the transaction fetch with the shared filter hook.
 * Exposes filter state + grouped results ready for the activity screen.
 */
export function useActivityFilters() {
  const { transactions, loading } = useTransactions();
  const { filter, setFilter, groupedByDate } = useTransactionFilter(transactions);

  // Only the tags this account actually uses — an empty list keeps the chip row
  // off the screen entirely.
  const tags = useMemo(() => allTags(transactions), [transactions]);

  return { filter, setFilter, filteredGroups: groupedByDate, transactions, tags, loading };
}
