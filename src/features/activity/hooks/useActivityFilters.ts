import { useTransactions } from '@/features/transaction/hooks';
import { useTransactionFilter } from '@/features/shared/hooks';

/**
 * Combines the transaction fetch with the shared filter hook.
 * Exposes filter state + grouped results ready for the activity screen.
 */
export function useActivityFilters() {
  const { transactions, loading } = useTransactions();
  const { filter, setFilter, groupedByDate } = useTransactionFilter(transactions);

  return { filter, setFilter, filteredGroups: groupedByDate, transactions, loading };
}
