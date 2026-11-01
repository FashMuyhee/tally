import { router } from 'expo-router';
import { PencilIcon as Pencil } from 'lucide-nativewind';
import React from 'react';
import { ActivityIndicator, ScrollView, Text, View } from 'react-native';
import { Card, CatChip, ModalHeader, Money } from '@/components/ui';
import { Screen } from '@/components/layout';
import {
  CategoryBudgetCard,
  CategoryBudgetSheet,
  CategoryTxEmptyState,
} from '@/features/categories/components';
import { useCategoryBudget, useCategoryDetail } from '@/features/categories/hooks';
import { TxFilterBar } from '@/features/shared/components';
import { TransactionGroup } from '@/features/activity/components';
import { BarChart } from '@/components/charts';
import { CategoryType, useTheme } from '@/lib';
import { AddTrxnFab } from '@/features/transaction/components';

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

  const budget = useCategoryBudget(category?.id);

  if (loading || !category) {
    return (
      <View className="flex-1 bg-bg items-center justify-center">
        <ActivityIndicator color={tk.accent} />
      </View>
    );
  }

  const color = category.color;

  return (
    <Screen scroll={false} padBottom={0}>
      <ModalHeader
        right={{
          icon: Pencil,
          accessibilityLabel: 'Edit category',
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
                { label: 'Total spent', value: <Money value={totalSpent} short /> },
                { label: 'Avg / month', value: <Money value={avgMonthly} short /> },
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

        {/* Budgets only apply to spending, so income categories skip this.
            Held back until the collection has arrived, so a category that does
            have a budget never flashes "No budget set" first. */}
        {category.type === CategoryType.Expense && !budget.loading && (
          <View className="mx-5 mb-5">
            <CategoryBudgetCard
              monthLabel={budget.monthLabel}
              hasBudget={budget.hasBudget}
              limit={budget.limit}
              spent={budget.spent}
              rollover={budget.rollover}
              pct={budget.pct}
              isFallback={budget.isFallback}
              color={color}
              onEdit={budget.openSheet}
            />
          </View>
        )}

        {/* Spending chart — last 6 months */}
        {txCount > 0 && (
          <View className="mx-5 mb-5">
            <Card padding={20}>
              <Text className="text-[11px] font-geist-semibold text-text3 uppercase tracking-[0.8px] mb-4">
                Last 6 budget months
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
        <TxFilterBar showType={false} filter={filter} onChange={setFilter} />

        {/* Transaction list */}
        <View className="px-4">
          {groupedByDate.length === 0 ? (
            <CategoryTxEmptyState isFiltered={filter.type !== 'all' || filter.period !== 'all'} />
          ) : (
            groupedByDate.map(([date, txs]) => (
              <TransactionGroup key={date} date={date} transactions={txs} />
            ))
          )}
        </View>
      </ScrollView>
      <AddTrxnFab category={category.id} color={color} />

      <CategoryBudgetSheet
        visible={budget.sheetOpen}
        onClose={budget.closeSheet}
        categoryName={category.name}
        monthLabel={budget.monthLabel}
        editing={budget.hasBudget}
        currency={budget.currency}
        amount={budget.amount}
        onAmountChange={budget.setAmount}
        alertThreshold={budget.alertThreshold}
        onAlertThresholdChange={budget.setAlertThreshold}
        rollOver={budget.rollOver}
        onRollOverChange={budget.setRollOver}
        repeatMonthly={budget.repeatMonthly}
        onRepeatMonthlyChange={budget.setRepeatMonthly}
        saving={budget.saving}
        onSave={budget.handleSave}
      />
    </Screen>
  );
}
