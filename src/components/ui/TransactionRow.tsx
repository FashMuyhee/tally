import { router } from 'expo-router';
import { RepeatIcon as Repeat } from 'lucide-nativewind';
import React from 'react';
import { Text, View } from 'react-native';
import { format, parseISO } from 'date-fns';
import {
  isBudgetMonth,
  formatDate,
  formatMoney,
  formatTime,
  haptics,
  TABULAR,
  TransactionType,
} from '@/lib';
import { CatChip } from './CatChip';
import { Money } from './Money';
import { PressableScale } from './PressableScale';

interface Props {
  id: string;
  merchant: string;
  categoryName: string;
  categoryIcon: string;
  categoryColor: string;
  categorySoftColor: string;
  amount: number;
  type: string;
  date?: string | null;
  budgetMonth?: string | null;
  time?: string | null;
  isRecurring?: boolean | null;
  tags?: string[] | null;
  /** Lines on an itemised expense; zero or absent on an ordinary one. */
  itemCount?: number;
  /** Off inside a list already grouped under day headers, where the date repeats itself. */
  showDate?: boolean;
  symbol?: string;
}

/**
 * A transaction as one title and one line of context, with the amount centred
 * against both. Everything secondary shares that single meta line and
 * truncates, so a row is the same height whatever it carries — the previous
 * row grew a line for items and another for tags, and wrapped into the amount.
 *
 * Money out is printed plain and money in gets a "+" in the positive colour:
 * a column of minus signs is noise when nearly every row is spending.
 */
function TransactionRowBase({
  id,
  merchant,
  categoryName,
  categoryIcon,
  categoryColor,
  categorySoftColor,
  amount,
  type,
  date,
  budgetMonth,
  time,
  isRecurring,
  tags,
  itemCount = 0,
  showDate = false,
  symbol,
}: Props) {
  const assignment =
    isBudgetMonth(budgetMonth) && budgetMonth !== date?.slice(0, 7)
      ? `${format(parseISO(`${budgetMonth}-01`), 'MMM yyyy')} budget`
      : null;
  const isIncome = type === TransactionType.Income;
  const when = [showDate && date ? formatDate(date) : null, time ? formatTime(time) : null]
    .filter(Boolean)
    .join(', ');
  const items = itemCount > 0 ? `${itemCount} ${itemCount === 1 ? 'item' : 'items'}` : null;
  const firstTag = tags?.[0];

  const spoken = [
    merchant,
    `${formatMoney(amount, symbol)} ${isIncome ? 'received' : 'spent'}`,
    categoryName,
    assignment,
    when,
    items,
    isRecurring ? 'recurring' : null,
    tags?.length ? `tagged ${tags.join(', ')}` : null,
  ]
    .filter(Boolean)
    .join(', ');

  return (
    <PressableScale
      scaleTo={0.975}
      onPress={() => {
        haptics.tap();
        router.push(`/(modals)/transaction/${id}` as never);
      }}
      accessibilityRole="button"
      accessibilityLabel={spoken}
      accessibilityHint="Opens the transaction"
      className="flex-row items-center px-4 py-3 active:bg-surface2"
    >
      <CatChip
        icon={categoryIcon}
        color={categoryColor}
        softColor={categorySoftColor}
        size={40}
        radius={12}
      />

      <View className="flex-1 ml-3 mr-3">
        <Text className="text-[15px] font-geist-semibold text-text" numberOfLines={1}>
          {merchant}
        </Text>
        <View className="flex-row items-center mt-[2px]">
          {isRecurring && <Repeat size={11} className="text-text3 mr-1" strokeWidth={2.4} />}
          <Text className="text-[12.5px] font-geist text-text3 shrink" numberOfLines={1}>
            {categoryName}
            {assignment ? ` · ${assignment}` : ''}
            {when ? ` · ${when}` : ''}
            {items ? ` · ${items}` : ''}
            {firstTag ? <Text className="text-accent">{` · #${firstTag}`}</Text> : null}
          </Text>
        </View>
      </View>

      <Text
        className={`text-[15px] font-geist-semibold tracking-[-0.2px] ${isIncome ? 'text-pos' : 'text-text'}`}
        style={TABULAR}
      >
        {isIncome ? '+' : ''}
        <Money value={amount} symbol={symbol} />
      </Text>
    </PressableScale>
  );
}

/** Props are all primitives and the row navigates itself, so a memo keeps lists from rebuilding. */
export const TransactionRow = React.memo(TransactionRowBase);
