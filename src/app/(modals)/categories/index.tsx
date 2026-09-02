import { router } from 'expo-router';
import { PlusIcon as Plus } from 'lucide-nativewind';
import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Screen } from '@/components/layout';
import { ConfirmSheet, ModalHeader } from '@/components/ui';
import type { Category } from '@/db/schema';
import { CategoryListItem, CategoriesSkeleton } from '@/features/categories/components';
import { useCategoryList } from '@/features/categories/hooks';
import { haptics } from '@/lib';

export default function CategoriesModal() {
  const {
    categories,
    expenseCategories,
    incomeCategories,
    budgetByCategory,
    txCounts,
    loading,
    pendingDelete,
    requestDelete,
    confirmDelete,
    cancelDelete,
  } = useCategoryList();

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
              onDelete={() => requestDelete(cat)}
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
        onConfirm={confirmDelete}
        onCancel={cancelDelete}
      />
    </Screen>
  );
}
