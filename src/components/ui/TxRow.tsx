import { router } from 'expo-router';
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { cn, formatTime, formatDate, haptics, TransactionType } from '@/lib';
import { CatChip } from './CatChip';
import { Money } from './Money';

interface TxRowProps {
  id: string;
  merchant: string;
  categoryName: string;
  categoryIcon: string;
  categoryColor: string;
  categorySoftColor: string;
  amount: number;
  type: string;
  date?: string | null;
  time?: string | null;
  isRecurring?: boolean | null;
  showBorder?: boolean;
}

/**
 * Renders a single transaction row with merchant info, category icon, and amount.
 * Navigates to the transaction detail screen on press.
 */
function TxRowBase({
  id,
  merchant,
  categoryName,
  categoryIcon,
  categoryColor,
  categorySoftColor,
  amount,
  type,
  date,
  time,
  isRecurring,
  showBorder = true,
}: TxRowProps) {
  const isIncome = type === TransactionType.Income;
  const prefix = isIncome ? '+' : '-';

  return (
    <Pressable
      onPress={() => {
        haptics.tap();
        router.push(`/(modals)/transaction/${id}` as never);
      }}
      className={cn(
        `flex-row items-center py-3 px-4 active:bg-surface2 ${showBorder ? 'border-b border-border' : ''}`,
      )}
    >
      <CatChip
        icon={categoryIcon}
        color={categoryColor}
        softColor={categorySoftColor}
        size={40}
        radius={12}
      />
      <View className="flex-1 ml-3">
        <Text className="text-[15px] font-geist-semibold text-text" numberOfLines={1}>
          {merchant}
        </Text>
        <Text className="text-[12px] font-geist text-text3 mt-[px]">
          {categoryName}
          {date ? ` · ${formatDate(date)}` : ''}
          {time ? ` · ${formatTime(time)}` : ''}
          {isRecurring ? ' · Recurring' : ''}
        </Text>
      </View>
      <Text
        className={`text-[15px] font-geist-mono-semibold ${isIncome ? 'text-pos' : 'text-text'} tracking-[-0.5px]`}
      >
        {prefix}
        <Money value={amount} />
      </Text>
    </Pressable>
  );
}

/**
 * Rows are re-rendered by any parent state change — a filter chip, a theme
 * flip, a new snapshot. Props here are all primitives and the row navigates
 * itself, so memoising keeps long lists from rebuilding wholesale.
 */
export const TxRow = React.memo(TxRowBase);
