import { router } from 'expo-router';
import { PencilIcon as Pencil } from 'lucide-nativewind';
import React from 'react';
import { ActivityIndicator, ScrollView, Text, View } from 'react-native';
import { Card, CatChip, ModalHeader } from '@/components/ui';
import { Screen } from '@/components/layout';
import { useCategoryDetail } from '@/features/categories/hooks';
import { TxFilterBar } from '@/features/shared/components';
import { TransactionGroup } from '@/features/activity/components';
import { BarChart } from '@/components/charts';
import { formatAmountShort, useTheme } from '@/lib';
import { ListIcon } from 'lucide-nativewind';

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
      <ModalHeader
        right={{
          icon: Pencil,
          onPress: () => router.push(`/(modals)/categories/${category.id}/edit` as never),
        }}
      />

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

        {/* Spending chart — last 6 months */}
        {txCount > 0 && (
          <View className="mx-5 mb-5">
            <Card padding={20}>
              <Text className="text-[11px] font-geist-semibold text-text3 uppercase tracking-[0.8px] mb-4">
                Last 6 months
              </Text>
              <BarChart
                data={chartData}
                height={80}
                color={color}
                trackColor={category.softColor}
              />
            </Card>
          </View>
        )}

        {/* Filter bar */}
        <TxFilterBar filter={filter} onChange={setFilter} />

        {/* Transaction list */}
        <View className="px-4">
          {groupedByDate.length === 0 ? (
            <View className="pt-10 items-center">
              <View className="bg-surface border border-border w-[42px] h-[42px] rounded-md items-center justify-center mb-2">
                <ListIcon className="text-text3" size={20} strokeWidth={1.8} />
              </View>
              <Text className="text-[14px] font-geist-semibold text-text3">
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
