import { router } from 'expo-router';
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, { FadeInRight } from 'react-native-reanimated';
import { Card, CatChip, Money, SectionHeader } from '@/components/ui';
import { formatDueIn, haptics, RECURRING_PERIOD_SHORT, TABULAR, TransactionType } from '@/lib';
import type { UpcomingRow } from '../hooks/useUpcoming';

type Props = {
  rows: UpcomingRow[];
  committed: number;
  symbol: string;
};

/**
 * What the account has already committed to over the next month.
 *
 * The only thing on the dashboard the other tabs cannot show: Activity lists
 * what has happened, Insights explains it — neither says what is still coming.
 */
export function UpcomingCard({ rows, committed, symbol }: Props) {
  if (rows.length === 0) return null;

  return (
    <Animated.View entering={FadeInRight.delay(200).duration(300)}>
      <SectionHeader title="Coming Up" />
      <Card padding={0} radius={24} className="overflow-hidden">
        {rows.map((row, i) => (
          <UpcomingRowItem
            key={row.id}
            row={row}
            symbol={symbol}
            showBorder={i < rows.length - 1}
          />
        ))}
        {committed > 0 && (
          <View className="flex-row justify-between items-center px-4 py-3 border-t border-border bg-surface2">
            <Text className="text-[12px] font-geist text-text3">Committed this month</Text>
            <Text className="text-[13px] font-geist-semibold text-text" style={TABULAR}>
              <Money value={committed} symbol={symbol} short />
            </Text>
          </View>
        )}
      </Card>
    </Animated.View>
  );
}

function UpcomingRowItem({
  row,
  symbol,
  showBorder,
}: {
  row: UpcomingRow;
  symbol: string;
  showBorder: boolean;
}) {
  const isIncome = row.type === TransactionType.Income;
  // Due today or tomorrow is the only part of this worth drawing attention to.
  const isImminent = row.inDays <= 1;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${row.merchant}, due ${formatDueIn(row.inDays, row.date)}`}
      onPress={() => {
        haptics.tap();
        router.push(`/(modals)/transaction/${row.sourceId}` as never);
      }}
      className={`flex-row items-center py-3 px-4 active:bg-surface2 ${
        showBorder ? 'border-b border-border' : ''
      }`}
    >
      <CatChip
        icon={row.categoryIcon ?? 'Repeat'}
        color={row.categoryColor ?? '#999'}
        softColor={row.categorySoftColor ?? 'rgba(128,128,128,0.1)'}
        size={40}
        radius={12}
      />
      <View className="flex-1 ml-3">
        <Text className="text-[15px] font-geist-semibold text-text" numberOfLines={1}>
          {row.merchant}
        </Text>
        <Text className="text-[12px] font-geist text-text3 mt-[1px]">
          {row.categoryName ?? 'Other'} · {RECURRING_PERIOD_SHORT[row.period]}
        </Text>
      </View>
      <View className="items-end">
        <Text
          className={`text-[15px] font-geist-semibold tracking-[-0.2px] ${
            isIncome ? 'text-pos' : 'text-text'
          }`}
          style={TABULAR}
        >
          {isIncome ? '+' : ''}
          <Money value={row.amount} symbol={symbol} />
        </Text>
        <Text
          className={`text-[11px] font-geist-medium mt-[1px] ${
            isImminent ? 'text-warn' : 'text-text3'
          }`}
        >
          {formatDueIn(row.inDays, row.date)}
        </Text>
      </View>
    </Pressable>
  );
}
