import { subMonths, format } from 'date-fns';
import { useLocalSearchParams } from 'expo-router';
import { useMemo } from 'react';
import { useDataStore, useJoinedTransactions } from '@/stores';
import { useTransactionFilter } from '@/features/shared/hooks';
import { transactionBudgetMonth } from '@/lib';
import { useToday } from '@/hooks';

/**
 * Loads a category and all of its transactions.
 * Computes analytics (total spent, avg monthly, last-6-month bar chart data)
 * and exposes the shared filter hook for the transaction list.
 */
export function useCategoryDetail() {
  const now = useToday();
  const { id } = useLocalSearchParams<{ id: string }>();

  const allCategories = useDataStore((s) => s.categories);
  const transactions = useJoinedTransactions();
  const categoriesLoaded = useDataStore((s) => s.loaded.categories);

  const category = useMemo(
    () => allCategories.find((c) => c.id === id) || null,
    [allCategories, id],
  );
  const allTxs = useMemo(() => transactions.filter((t) => t.categoryId === id), [transactions, id]);

  const { filter, setFilter, filtered, groupedByDate } = useTransactionFilter(allTxs);

  const totalSpent = useMemo(() => allTxs.reduce((s, t) => s + (t.amount ?? 0), 0), [allTxs]);

  const avgMonthly = useMemo(() => {
    if (allTxs.length === 0) return 0;
    const months = new Set(allTxs.map(transactionBudgetMonth)).size;
    return totalSpent / Math.max(months, 1);
  }, [allTxs, totalSpent]);

  /** Bar chart data — spending per month for the last 6 months. */
  const chartData = useMemo(() => {
    return Array.from({ length: 6 }, (_, i) => {
      const month = subMonths(now, 5 - i);
      const key = format(month, 'yyyy-MM');
      const value = allTxs
        .filter((t) => transactionBudgetMonth(t) === key)
        .reduce((s, t) => s + (t.amount ?? 0), 0);
      return { label: format(month, 'MMM'), value };
    });
  }, [allTxs, now]);

  return {
    category,
    loading: !categoriesLoaded && !category,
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
