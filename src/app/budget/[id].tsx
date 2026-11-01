import { router, useLocalSearchParams } from 'expo-router';
import { PencilIcon as Pencil } from 'lucide-nativewind';
import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Screen } from '@/components/layout';
import { Card, ModalHeader, Money, SectionHeader, TransactionRow } from '@/components/ui';
import { format } from 'date-fns';
import { haptics, isAssignableBudgetMonth } from '@/lib';
import {
  BudgetHero,
  BudgetRing,
  BudgetStatsRow,
  BudgetDetailSkeleton,
} from '@/features/budget/components';
import { useBudgetDetail } from '@/features/budget/hooks';
import { AddTrxnFab } from '@/features/transaction/components';

export default function BudgetDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const {
    budget,
    catTxs,
    rollover,
    limit,
    spent,
    remaining,
    pct,
    daysLeft,
    dailyAvg,
    projection,
    isCurrentMonth,
    isFutureMonth,
    monthLabel,
    loading,
  } = useBudgetDetail(id);

  if (loading || !budget)
    return (
      <Screen scroll padBottom={40} contentStyle={{ flex: 1 }}>
        <ModalHeader />
        <BudgetDetailSkeleton />
      </Screen>
    );

  const color = budget.categoryColor ?? '#999';

  return (
    /* `scroll={false}` with the list in its own ScrollView: the FAB is absolutely
       positioned, and inside a ScrollView that anchors it to the content, so it
       slid up the screen as the page scrolled. As a sibling it stays put. */
    <Screen scroll={false} padBottom={0}>
      <ModalHeader
        right={{
          icon: Pencil,
          accessibilityLabel: 'Edit budget',
          onPress: () => {
            haptics.tap();
            router.push(`/budget/${id}/edit` as never);
          },
        }}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        <View className="px-5">
          <BudgetHero
            icon={budget.categoryIcon ?? 'MoreHorizontal'}
            color={color}
            name={budget.categoryName ?? ''}
            daysLeft={daysLeft}
            monthLabel={monthLabel}
            isFutureMonth={isFutureMonth}
          />

          <BudgetRing pct={pct} spent={spent} total={limit} color={color} />

          {rollover > 0 && (
            <Text className="text-[12px] font-geist text-text3 text-center -mt-2 mb-4">
              <Money value={budget.amount} /> budget
              {'  ·  +'}
              <Text className="text-pos">
                <Money value={rollover} /> rolled over
              </Text>
              {isFutureMonth ? '\nRollover updates as earlier months change.' : ''}
            </Text>
          )}

          <BudgetStatsRow
            dailyAvg={dailyAvg}
            remaining={remaining}
            projection={projection}
            limit={limit}
            isCurrentMonth={isCurrentMonth}
            isFutureMonth={isFutureMonth}
          />

          <SectionHeader title={`${catTxs.length} Transactions`} action="Filter" />
          {catTxs.length === 0 ? (
            <Card padding={20}>
              <Text className="text-[14px] font-geist text-text3 text-center">
                No transactions this month
              </Text>
            </Card>
          ) : (
            <Card padding={0} className="overflow-hidden">
              {catTxs.map((tx, i) => (
                <React.Fragment key={tx.id}>
                  {i > 0 && <View className="h-px bg-border ml-[68px]" />}
                  <TransactionRow
                    id={tx.id}
                    merchant={tx.merchant}
                    categoryName={tx.categoryName ?? 'Other'}
                    categoryIcon={tx.categoryIcon ?? 'MoreHorizontal'}
                    categoryColor={tx.categoryColor ?? '#999'}
                    categorySoftColor={tx.categorySoftColor ?? 'rgba(128,128,128,0.1)'}
                    amount={tx.amount}
                    type={tx.type}
                    date={tx.date}
                    time={tx.time}
                    budgetMonth={tx.budgetMonth}
                    isRecurring={tx.isRecurring || !!tx.recurringSourceId}
                    tags={tx.tags}
                    itemCount={tx.items?.length}
                    // A month of one category, not grouped by day — without the
                    // date every row read as a bare time of day.
                    showDate
                  />
                </React.Fragment>
              ))}
            </Card>
          )}
        </View>
      </ScrollView>
      {isAssignableBudgetMonth(format(new Date(), 'yyyy-MM-dd'), budget.month) && (
        <AddTrxnFab color={color} category={budget.categoryId || ''} budgetMonth={budget.month} />
      )}
    </Screen>
  );
}
