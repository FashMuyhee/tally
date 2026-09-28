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
  tags?: string[] | null;
  /** Lines on an itemised expense; zero or absent on an ordinary one. */
  itemCount?: number;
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
  tags,
  itemCount = 0,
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
          {itemCount > 0 ? ` · ${itemCount} ${itemCount === 1 ? 'item' : 'items'}` : ''}
        </Text>
        {/* Tags earn their place on the row — the note never appeared here,
            which is exactly why nobody filled it in. */}
        {!!tags?.length && (
          <View className="flex-row flex-wrap gap-1 mt-[5px]">
            {tags.slice(0, 3).map((tag) => (
              <View key={tag} className="px-[7px] py-[2px] rounded-full bg-accent-soft">
                <Text className="text-[10px] font-geist-medium text-accent">{tag}</Text>
              </View>
            ))}
          </View>
        )}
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
