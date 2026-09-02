import { router } from 'expo-router';
import { PlusIcon as Plus } from 'lucide-nativewind';
import React, { useEffect, useMemo, useState } from 'react';
import { format } from 'date-fns';
import { ScrollView, Text, View } from 'react-native';
import { toast } from 'sonner-native';
import { Screen } from '@/components/layout';
import { ConfirmSheet, ModalHeader } from '@/components/ui';
import { deleteCategory, getCategoryTransactionCount, getCategories } from '@/db/queries';
import { CategoryListItem, CategoriesSkeleton } from '@/features/categories/components';
import { haptics } from '@/lib';
import { useAppStore } from '@/stores';
import { useDataStore } from '@/stores/useDataStore';
import { Category } from '@/db/schema';

export default function CategoriesModal() {
  const lastMutationAt = useAppStore((s) => s.lastMutationAt);
  const bumpMutation = useAppStore((s) => s.bumpMutation);
  const authUser = useAppStore((s) => s.authUser);
  const [categories, setCategories] = useState<Category[]>([]);
  const [txCounts, setTxCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);

  // cat.budgetAmount is a denormalised copy only the category editor writes, so a
  // budget created on the budget screen left this list reading "No budget".
  const budgets = useDataStore((s) => s.budgets);
  const budgetByCategory = useMemo(() => {
    const month = format(new Date(), 'yyyy-MM');
    return new Map(budgets.filter((b) => b.month === month).map((b) => [b.categoryId, b.amount]));
  }, [budgets]);

  /** Pending delete — holds the category that awaits confirmation. */
  const [pendingDelete, setPendingDelete] = useState<Category | null>(null);

  useEffect(() => {
    loadCategories();
  }, [lastMutationAt, authUser?.uid]);

  async function loadCategories() {
    if (!authUser) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const cats = await getCategories(authUser.uid);
    setCategories(cats);
    const counts: Record<string, number> = {};
    await Promise.all(
      cats.map(async (c) => {
        counts[c.id] = await getCategoryTransactionCount(authUser.uid, c.id);
      }),
    );
    setTxCounts(counts);
    setLoading(false);
  }

  function handleDelete(cat: Category) {
    // Built-in categories used to be undeletable outright, which left users
    // stuck with the duplicate seeded "Subscriptions". Deleting is allowed as
    // long as no transactions reference the category.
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

  async function doDeleteCategory() {
    if (!pendingDelete) return;
    haptics.error();
    await deleteCategory(authUser!.uid, pendingDelete.id);
    bumpMutation();
    toast.success('Category removed successfully');
    setPendingDelete(null);
  }

  const expenseCategories = categories.filter((c) => c.type === 'expense');
  const incomeCategories = categories.filter((c) => c.type === 'income');

  function renderSection(title: string, cats: Category[]) {
    if (cats.length === 0) return null;
    return (
      <View className="mb-6">
        <Text className="text-[11px] font-geist-semibold text-text3 uppercase tracking-[0.8px] mb-3 px-1">
          {title}
        </Text>
        <View className="bg-surface rounded-[20px] border border-border overflow-hidden">
          {cats.map((cat, i) => (
            <CategoryListItem
              key={cat.id}
              icon={cat.icon}
              color={cat.color}
              softColor={cat.softColor}
              name={cat.name}
              budget={budgetByCategory.get(cat.id) ?? cat.budgetAmount}
              txCount={txCounts[cat.id] ?? 0}
              isDefault={!!cat.isDefault}
              showBorder={i < cats.length - 1}
              enterDelay={i * 40}
              onPress={() => router.push(`/(modals)/categories/${cat.id}` as never)}
              onEdit={() => router.push(`/(modals)/categories/${cat.id}/edit` as never)}
              onDelete={() => handleDelete(cat)}
            />
          ))}
        </View>
      </View>
    );
  }

  return (
    <Screen scroll={false} padBottom={40}>
      <ModalHeader
        right={{
          label: 'New',
          icon: Plus,
          onPress: () => {
            haptics.tap();
            router.push('/(modals)/categories/add' as never);
          },
        }}
      />

      <ScrollView collapsable className="px-5">
        <Text className="text-[28px] font-geist-bold text-text tracking-[-0.8px] mb-1">
          Categories
        </Text>
        <Text className="text-[13px] font-geist text-text3 mb-6">
          {loading
            ? 'Loading...'
            : `${categories.length} ${categories.length === 1 ? 'category' : 'categories'}`}
        </Text>

        {loading ? (
          <CategoriesSkeleton />
        ) : (
          <>
            {renderSection('Expenses', expenseCategories)}
            {renderSection('Income', incomeCategories)}

            {categories.length === 0 && (
              <View className="items-center pt-16">
                <Text className="text-[15px] font-geist text-text3">No categories yet</Text>
              </View>
            )}
          </>
        )}
      </ScrollView>

      <ConfirmSheet
        visible={!!pendingDelete}
        title="Delete category"
        message={`Delete "${pendingDelete?.name}"? This cannot be undone.`}
        confirmLabel="Delete"
        danger
        onConfirm={doDeleteCategory}
        onCancel={() => setPendingDelete(null)}
      />
    </Screen>
  );
}
