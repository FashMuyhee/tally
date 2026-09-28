import { router } from 'expo-router';
import React from 'react';
import { Text, View } from 'react-native';
import Animated, { FadeInRight } from 'react-native-reanimated';
import { Card, SectionHeader, TxRow } from '@/components/ui';
import { TransactionWithCategory } from '@/db/queries';
import { haptics } from '@/lib';

type Props = {
  transactions: TransactionWithCategory[];
};

export function RecentActivityCard({ transactions }: Props) {
  return (
    <Animated.View entering={FadeInRight.delay(250).duration(300)}>
      <SectionHeader
        title="Recent Activity"
        action="See all"
        onAction={() => {
          haptics.tap();
          router.push('/(tabs)/activity' as never);
        }}
      />
      <Card padding={0}>
        {transactions.length === 0 ? (
          <View className="p-6 items-center">
            <Text className="text-[14px] font-geist text-text3">No transactions yet</Text>
          </View>
        ) : (
          transactions.map((tx, i) => (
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
              date={tx.date}
              time={tx.time}
              isRecurring={tx.isRecurring || !!tx.recurringSourceId}
              tags={tx.tags}
              itemCount={tx.items?.length}
              showBorder={i < transactions.length - 1}
            />
          ))
        )}
      </Card>
    </Animated.View>
  );
}
