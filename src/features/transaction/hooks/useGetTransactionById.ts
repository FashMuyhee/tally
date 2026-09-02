import { useMemo, useRef } from 'react';
import type { TransactionWithCategory } from '@/db';
import { useDataStore, useJoinedTransactions } from '@/stores/useDataStore';

interface Props {
  id: string;
}

/**
 * Reads one transaction out of the synced store.
 *
 * This used to `getDoc` the transaction and then `getDoc` its category — two
 * sequential round trips on every open, behind a skeleton, for a row the
 * snapshot listener already had in memory. Opening a transaction is now a
 * lookup, so the detail screen paints on the first frame.
 */
export const useGetTransactionById = (props: Props) => {
  const { id } = props;
  const transactions = useJoinedTransactions();
  const txsLoaded = useDataStore((s) => s.loaded.transactions);

  /**
   * Deleting pulls the row out of the snapshot while this screen is still
   * popping. Keep the last copy so the content does not blank out mid-exit.
   */
  const lastSeen = useRef<TransactionWithCategory | null>(null);

  const transaction = useMemo(() => {
    const live = transactions.find((t) => t.id === id) ?? null;
    if (live) lastSeen.current = live;
    return live ?? lastSeen.current;
  }, [transactions, id]);

  return {
    transaction,
    loading: !txsLoaded && !transaction,
    /** Kept for call-site compatibility — the snapshot listener owns freshness. */
    refresh: () => {},
  };
};
