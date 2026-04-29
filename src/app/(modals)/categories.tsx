import { router } from 'expo-router';
import {
  ArrowLeftIcon as ArrowLeft,
  GripVerticalIcon as GripVertical,
  PencilIcon as Pencil,
  PlusIcon as Plus,
} from 'lucide-nativewind';
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Screen } from '@/components/layout';
import { CatChip } from '@/components/ui';
import { formatAmountShort, useTheme, SAMPLE } from '@/lib';

export default function CategoriesModal() {
  const { tk } = useTheme();
  const categories = SAMPLE.categories.filter((c) => c.type === 'expense');

  const txCounts: Record<string, number> = {};
  for (const cat of categories) {
    txCounts[cat.id] = SAMPLE.transactions.filter((t) => t.categoryId === cat.id).length;
  }

  return (
    <Screen scroll padBottom={40}>
      {/* Header */}
      <View className="flex-row items-center px-5 pt-2 pb-4">
        <Pressable onPress={() => router.back()} className="w-10 h-10 items-center justify-center">
          <ArrowLeft size={20} className="text-text" strokeWidth={2} />
        </Pressable>
        <View className="flex-1" />
        <Pressable className="flex-row items-center gap-[6px] px-[14px] py-[7px] bg-text rounded-full">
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
            <Animated.View key={cat.id} entering={FadeInDown.delay(i * 40).duration(200)}>
              <View
                className={`flex-row items-center py-3 px-[14px] gap-[10px] ${i < categories.length - 1 ? 'border-b border-border' : ''}`}
              >
                <GripVertical size={16} className="text-text3" strokeWidth={2} />
                <CatChip
                  icon={cat.icon}
                  color={cat.color}
                  softColor={cat.softColor}
                  size={36}
                  radius={10}
                />
                <View className="flex-1">
                  <Text className="text-[14px] font-geist-semibold text-text">{cat.name}</Text>
                  <Text className="text-[12px] font-geist text-text3 mt-[px]">
                    {cat.budget ? `${formatAmountShort(cat.budget)}/mo` : 'No budget'} ·{' '}
                    {txCounts[cat.id] ?? 0} txns
                  </Text>
                </View>
                <Pressable className="w-[30px] h-[30px] rounded-lg bg-surface2 items-center justify-center">
                  <Pencil size={13} className="text-text3" strokeWidth={2} />
                </Pressable>
              </View>
            </Animated.View>
          ))}
        </View>
      </View>
    </Screen>
  );
}
