import { router, useLocalSearchParams } from 'expo-router';
import { ArrowLeftIcon as ArrowLeft, PencilIcon as Pencil } from 'lucide-nativewind';
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Screen } from '@/components/layout';
import { Card, SectionHeader, TxRow } from '@/components/ui';
import { haptics } from '@/lib';
import { BudgetHero, BudgetRing, BudgetStatsRow } from '@/features/budget/components';
import { useBudgetDetail } from '@/features/budget/hooks';

export default function BudgetDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { budget, catTxs, spent, remaining, pct, daysLeft, dailyAvg, forecast } =
    useBudgetDetail(id);

  if (!budget) return null;

  const color = budget.categoryColor ?? '#999';

  return (
    <Screen noTopEdgeAndroid scroll padBottom={40}>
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
            router.push(`/(modals)/budget/${id}/edit` as never);
          }}
          className="w-10 h-10 rounded-[10px] bg-surface2 items-center justify-center"
        >
          <Pencil size={15} className="text-text2" strokeWidth={2} />
        </Pressable>
      </View>

      <View className="px-5">
        <BudgetHero
          icon={budget.categoryIcon ?? 'MoreHorizontal'}
          color={color}
          name={budget.categoryName ?? ''}
          daysLeft={daysLeft}
        />

        <BudgetRing pct={pct} spent={spent} total={budget.amount} color={color} />

        <BudgetStatsRow dailyAvg={dailyAvg} remaining={remaining} forecast={forecast} />

        <SectionHeader title={`${catTxs.length} Transactions`} action="Filter" />
        {catTxs.length === 0 ? (
          <Card padding={20}>
            <Text className="text-[14px] font-geist text-text3 text-center">
              No transactions this month
            </Text>
          </Card>
        ) : (
          <Card padding={0}>
            {catTxs.map((tx, i) => (
              <TxRow
                key={tx.id}
                id={tx.id}
                merchant={tx.merchant}
                categoryName={tx.categoryName ?? 'Other'}
                categoryIcon={tx.categoryIcon ?? 'MoreHorizontal'}
                categoryColor={tx.categoryColor ?? '#999'}
                categorySoftColor={tx.categorySoftColor ?? 'rgba(128,128,128,0.1)'}
                amount={tx.amount}
                type={tx.type}
                time={tx.time}
                showBorder={i < catTxs.length - 1}
              />
            ))}
          </Card>
        )}
      </View>
    </Screen>
  );
}
