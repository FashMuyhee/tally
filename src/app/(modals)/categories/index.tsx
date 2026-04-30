import { router } from 'expo-router';
import { ArrowLeftIcon as ArrowLeft, PlusIcon as Plus } from 'lucide-nativewind';
import React, { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { toast } from 'react-native-pretty-toast';
import { Screen } from '@/components/layout';
import { deleteCategory, getCategoryTransactionCount, getCategories } from '@/db/queries';
import { CategoryListItem } from '@/features/categories/components';
import { haptics } from '@/lib';
import { useAppStore } from '@/stores';
import { Category } from '@/db/schema';

export default function CategoriesModal() {
  const lastMutationAt = useAppStore((s) => s.lastMutationAt);
  const bumpMutation = useAppStore((s) => s.bumpMutation);
  const [categories, setCategories] = useState<Category[]>([]);
  const [txCounts, setTxCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    loadCategories();
  }, [lastMutationAt]);

  async function loadCategories() {
    const cats = await getCategories();
    setCategories(cats);
    const counts: Record<string, number> = {};
    await Promise.all(
      cats.map(async (c) => {
        counts[c.id] = await getCategoryTransactionCount(c.id);
      }),
    );
    setTxCounts(counts);
  }

  function handleDelete(cat: Category) {
    if (cat.isDefault) {
      haptics.error();
      toast.error("Default categories can't be deleted");
      return;
    }

    const txCount = txCounts[cat.id] ?? 0;
    if (txCount > 0) {
      haptics.error();
      toast.error(`Move or delete the ${txCount} transaction${txCount > 1 ? 's' : ''} first`);
      return;
    }

    Alert.alert('Delete category', `Delete "${cat.name}"? This cannot be undone.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          haptics.error();
          await deleteCategory(cat.id);
          bumpMutation();
          toast.success('Category deleted');
        },
      },
    ]);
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
              budget={cat.budgetAmount}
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
    <Screen scroll={false} padBottom={40} noTopEdgeAndroid>
      <View collapsable={false} className="flex-row items-center px-5 pt-2 pb-4">
        <Pressable
          onPress={() => {
            haptics.tap();
            router.back();
          }}
          className="w-10 h-10 rounded-[10px] bg-surface2 items-center justify-center"
        >
          <ArrowLeft size={20} className="text-text" strokeWidth={2} />
        </Pressable>
        <View className="flex-1" />
        <Pressable
          onPress={() => {
            haptics.tap();
            router.push('/(modals)/categories/add' as never);
          }}
          className="flex-row items-center gap-[6px] px-[14px] py-[7px] bg-surface2 rounded-[10px]"
        >
          <Plus size={14} className="text-text" strokeWidth={2.5} />
          <Text className="text-[13px] font-geist-semibold text-text">New</Text>
        </Pressable>
      </View>

      <ScrollView collapsable className="px-5">
        <Text className="text-[28px] font-geist-bold text-text tracking-[-0.8px] mb-1">
          Categories
        </Text>
        <Text className="text-[13px] font-geist text-text3 mb-6">
          {categories.length} {categories.length === 1 ? 'category' : 'categories'}
        </Text>

        {renderSection('Expenses', expenseCategories)}
        {renderSection('Income', incomeCategories)}

        {categories.length === 0 && (
          <View className="items-center pt-16">
            <Text className="text-[15px] font-geist text-text3">No categories yet</Text>
          </View>
        )}
      </ScrollView>
    </Screen>
  );
}
