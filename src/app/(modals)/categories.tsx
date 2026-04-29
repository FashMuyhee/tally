import { router } from 'expo-router';
import { ArrowLeftIcon as ArrowLeft, PlusIcon as Plus } from 'lucide-nativewind';
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Screen } from '@/components/layout';
import { haptics, SAMPLE } from '@/lib';
import { CategoryListItem } from '@/features/categories/components';

export default function CategoriesModal() {
  const categories = SAMPLE.categories.filter((c) => c.type === 'expense');

  const txCounts: Record<string, number> = {};
  for (const cat of categories) {
    txCounts[cat.id] = SAMPLE.transactions.filter((t) => t.categoryId === cat.id).length;
  }

  return (
    <Screen scroll padBottom={40} noTopEdgeAndroid>
        <View className="flex-row items-center px-5 pt-2 pb-4">
          <Pressable
            onPress={() => {
              haptics.tap();
              router.back();
            }}
            className="w-10 h-10 items-center justify-center"
          >
            <ArrowLeft size={20} className="text-text" strokeWidth={2} />
          </Pressable>
          <View className="flex-1" />
          <Pressable
            onPress={() => haptics.tap()}
            className="flex-row items-center gap-[6px] px-[14px] py-[7px] bg-text rounded-full"
          >
            <Plus size={14} className="text-bg" strokeWidth={2.5} />
            <Text className="text-[13px] font-geist-semibold text-bg">New</Text>
          </Pressable>
        </View>

        <View className="px-5">
          <Text className="text-[28px] font-geist-bold text-text tracking-[-0.8px] mb-1">
            Categories
          </Text>
          <Text className="text-[13px] font-geist text-text3 mb-6">
            {categories.length} categories · drag to reorder
          </Text>

          <View className="bg-surface rounded-[20px] border border-border overflow-hidden">
            {categories.map((cat, i) => (
              <CategoryListItem
                key={cat.id}
                icon={cat.icon}
                color={cat.color}
                softColor={cat.softColor}
                name={cat.name}
                budget={cat.budget}
                txCount={txCounts[cat.id] ?? 0}
                showBorder={i < categories.length - 1}
                enterDelay={i * 40}
              />
            ))}
          </View>
        </View>
    </Screen>
  );
}
