import { subMonths, format } from 'date-fns';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { getCategory, getTransactions } from '@/db/queries';
import { TransactionWithCategory } from '@/db/queries/transactions';
import { useAppStore } from '@/stores';
import { Category } from '@/db/schema';
import { useTransactionFilter } from '@/features/shared/hooks';

/**
 * Loads a category and all of its transactions.
 * Computes analytics (total spent, avg monthly, last-6-month bar chart data)
 * and exposes the shared filter hook for the transaction list.
 */
export function useCategoryDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const lastMutationAt = useAppStore((s) => s.lastMutationAt);
  const authUser = useAppStore((s) => s.authUser);

  const [category, setCategory] = useState<Category | null>(null);
  const [allTxs, setAllTxs] = useState<TransactionWithCategory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id || !authUser) return;
    setLoading(true);
    Promise.all([getCategory(authUser.uid, id), getTransactions(authUser.uid)]).then(([cat, txs]) => {
      setCategory(cat);
      // Keep only transactions belonging to this category.
      setAllTxs(txs.filter((t) => t.categoryId === id));
      setLoading(false);
    });
  }, [id, lastMutationAt, authUser?.uid]);

  const { filter, setFilter, filtered, groupedByDate } = useTransactionFilter(allTxs);

  const totalSpent = useMemo(() => allTxs.reduce((s, t) => s + (t.amount ?? 0), 0), [allTxs]);

  const avgMonthly = useMemo(() => {
    if (allTxs.length === 0) return 0;
    const months = new Set(allTxs.map((t) => t.date?.slice(0, 7))).size;
    return totalSpent / Math.max(months, 1);
  }, [allTxs, totalSpent]);

  /** Bar chart data — spending per month for the last 6 months. */
  const chartData = useMemo(() => {
    const now = new Date();
    return Array.from({ length: 6 }, (_, i) => {
      const month = subMonths(now, 5 - i);
      const key = format(month, 'yyyy-MM');
      const value = allTxs
        .filter((t) => t.date?.startsWith(key))
        .reduce((s, t) => s + (t.amount ?? 0), 0);
      return { label: format(month, 'MMM'), value };
    });
  }, [allTxs]);

  return {
    category,
    loading,
    totalSpent,
    avgMonthly,
    txCount: allTxs.length,
    chartData,
    filter,
    setFilter,
    filtered,
    groupedByDate,
  };
}
