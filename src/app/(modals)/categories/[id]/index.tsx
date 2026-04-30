import { router } from 'expo-router';
import { ArrowLeftIcon as ArrowLeft, PencilIcon as Pencil } from 'lucide-nativewind';
import React from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { Card } from '@/components/ui';
import { CatChip } from '@/components/ui';
import { Screen } from '@/components/layout';
import { useCategoryDetail } from '@/features/categories/hooks';
import { TxFilterBar } from '@/features/shared/components';
import { TransactionGroup } from '@/features/activity/components';
import { BarChart } from '@/components/charts';
import { formatAmountShort, haptics, useTheme } from '@/lib';

export default function CategoryDetail() {
  const { tk } = useTheme();
  const {
    category,
    loading,
    totalSpent,
    avgMonthly,
    txCount,
    chartData,
    filter,
    setFilter,
    groupedByDate,
    filtered,
  } = useCategoryDetail();

  if (loading || !category) {
    return (
      <View className="flex-1 bg-bg items-center justify-center">
        <ActivityIndicator color={tk.accent} />
      </View>
    );
  }

  const color = category.color;

  return (
    <Screen scroll={false} padBottom={0} noTopEdgeAndroid>
      {/* Header */}
      <View className="flex-row items-center px-5 pt-2 pb-4">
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
            router.push(`/(modals)/categories/${category.id}/edit` as never);
          }}
          className="w-10 h-10 rounded-[10px] bg-surface2 items-center justify-center"
        >
          <Pencil size={15} className="text-text2" strokeWidth={2} />
        </Pressable>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        {/* Hero */}
        <View className="items-center py-4 gap-2 px-5">
          <CatChip
            icon={category.icon}
            color={color}
            softColor={category.softColor}
            size={64}
            radius={20}
          />
          <Text className="text-[22px] font-geist-bold text-text tracking-[-0.5px]">
            {category.name}
          </Text>
          <Text className="text-[13px] font-geist text-text3 capitalize">{category.type}</Text>
        </View>

        {/* Stats row */}
        <View className="mx-5 mb-5">
          <Card padding={0}>
            <View className="flex-row">
              {[
                { label: 'Total spent', value: formatAmountShort(totalSpent) },
                { label: 'Avg / month', value: formatAmountShort(avgMonthly) },
                { label: 'Transactions', value: String(txCount) },
              ].map((stat, i, arr) => (
                <View
                  key={stat.label}
                  className={`flex-1 items-center py-[14px] ${i < arr.length - 1 ? 'border-r border-border' : ''}`}
                >
                  <Text className="text-[12px] font-geist text-text3 mb-[3px]">{stat.label}</Text>
                  <Text className="text-[15px] font-geist-mono-semibold text-text">
                    {stat.value}
                  </Text>
                </View>
              ))}
            </View>
          </Card>
        </View>

        {/* Filter bar */}
        <TxFilterBar filter={filter} onChange={setFilter} />

        {/* Spending chart — last 6 months */}
        {txCount > 0 && (
          <View className="mx-5 mb-5">
            <Card padding={20}>
              <Text className="text-[11px] font-geist-semibold text-text3 uppercase tracking-[0.8px] mb-4">
                Last 6 months
              </Text>
              <BarChart data={chartData} height={80} />
            </Card>
          </View>
        )}

        {/* Transaction list */}
        <View className="px-4">
          {groupedByDate.length === 0 ? (
            <View className="pt-10 items-center">
              <Text className="text-[14px] font-geist text-text3">
                No transactions match this filter
              </Text>
            </View>
          ) : (
            groupedByDate.map(([date, txs]) => (
              <TransactionGroup key={date} date={date} transactions={txs} />
            ))
          )}
        </View>
      </ScrollView>
    </Screen>
  );
}
