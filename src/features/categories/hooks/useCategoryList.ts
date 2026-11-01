import { format } from 'date-fns';
import { useMemo, useState } from 'react';
import { toast } from 'sonner-native';
import { deleteCategory } from '@/db/queries';
import type { Category } from '@/db/schema';
import { haptics } from '@/lib';
import { useAppStore, useDataStore } from '@/stores';
import { useToday } from '@/hooks';
import { useCategoryTxCounts } from './useCategoryTxCounts';

/**
 * Backs the categories modal: the two type sections, this month's budget per
 * category, transaction counts, and the guarded delete.
 *
 * Everything is derived from the synced store — the screen previously refetched
 * categories and counted transactions over the network on every mutation.
 */
export function useCategoryList() {
  const month = format(useToday(), 'yyyy-MM');
  const authUser = useAppStore((s) => s.authUser);

  const categories = useDataStore((s) => s.categories);
  const budgets = useDataStore((s) => s.budgets);
  const categoriesLoaded = useDataStore((s) => s.loaded.categories);
  const txCounts = useCategoryTxCounts();

  /** Pending delete — holds the category that awaits confirmation. */
  const [pendingDelete, setPendingDelete] = useState<Category | null>(null);

  /**
   * `cat.budgetAmount` is a denormalised copy only the category editor writes,
   * so a budget created on the budget screen left this list reading
   * "No budget". This month's budget document wins over it.
   */
  const budgetByCategory = useMemo(() => {
    return new Map(budgets.filter((b) => b.month === month).map((b) => [b.categoryId, b.amount]));
  }, [budgets, month]);

  const { expenseCategories, incomeCategories } = useMemo(
    () => ({
      expenseCategories: categories.filter((c) => c.type === 'expense'),
      incomeCategories: categories.filter((c) => c.type === 'income'),
    }),
    [categories],
  );

  /**
   * Built-in categories used to be undeletable outright, which left users stuck
   * with the duplicate seeded "Subscriptions". Deleting is allowed as long as
   * no transactions reference the category.
   */
  function requestDelete(cat: Category) {
    const txCount = txCounts[cat.id] ?? 0;
    if (txCount > 0) {
      haptics.error();
      toast.error(
        `This category has ${txCount} transaction${txCount > 1 ? 's' : ''} linked to it — reassign or delete them first`,
      );
      return;
    }

    haptics.tap();
    setPendingDelete(cat);
  }

  async function confirmDelete() {
    if (!pendingDelete || !authUser) return;
    haptics.error();
    await deleteCategory(authUser.uid, pendingDelete.id);
    toast.success('Category removed successfully');
    setPendingDelete(null);
  }

  return {
    categories,
    expenseCategories,
    incomeCategories,
    budgetByCategory,
    txCounts,
    loading: !categoriesLoaded,
    pendingDelete,
    requestDelete,
    confirmDelete,
    cancelDelete: () => setPendingDelete(null),
  };
}
