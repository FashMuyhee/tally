import React from 'react';
import { View, Text } from 'react-native';
import { formatDate, useTheme, TransactionType } from '@/lib';
import { Card, Money, TxRow } from '@/components/ui';
import { TransactionWithCategory } from '@/db/queries';

interface TransactionGroupProps {
  date: string;
  transactions: TransactionWithCategory[];
  currencySymbol?: string;
}

/**
 * Renders a group of transactions for a specific date.
 * Includes a header with the date and total daily expenditure.
 */
function TransactionGroupBase({ date, transactions, currencySymbol = '₦' }: TransactionGroupProps) {
  useTheme();

  const dayTotal = transactions
    .filter((t) => t.type === TransactionType.Expense)
    .reduce((sum, t) => sum + (t.amount || 0), 0);

  return (
    <View className="mb-5">
      <View className="flex-row justify-between items-center mb-2 px-1">
        <Text className="text-[11px] font-geist-semibold text-text3 uppercase tracking-[0.8px]">
          {formatDate(date)}
        </Text>
        {dayTotal > 0 && (
          <Text className="text-[13px] font-geist-mono-semibold text-text3">
            <Money value={-dayTotal} symbol={currencySymbol} />
          </Text>
        )}
      </View>
      <Card padding={0}>
        {transactions.map((tx, i) => (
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
            isRecurring={tx.isRecurring || !!tx.recurringSourceId}
            tags={tx.tags}
            itemCount={tx.items?.length}
            showBorder={i < transactions.length - 1}
          />
        ))}
      </Card>
    </View>
  );
}

/** Memoised so unrelated screen state does not rebuild every day's card. */
export const TransactionGroup = React.memo(TransactionGroupBase);
