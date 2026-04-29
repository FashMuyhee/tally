import React from 'react';
import { View, Text } from 'react-native';
import { useTheme, formatDate, formatAmount } from '@/lib';
import { Card } from './Card';
import { TxRow } from './TxRow';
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
export function TransactionGroup({
  date,
  transactions,
  currencySymbol = '₦',
}: TransactionGroupProps) {
  const { tk } = useTheme();

  const dayTotal = transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + (t.amount || 0), 0);

  return (
    <View className="mb-5">
      <View className="flex-row justify-between items-center mb-2 px-1">
        <Text className="text-[11px] font-geist-semibold text-text3 uppercase tracking-[0.8px]">
          {formatDate(date)}
        </Text>
        {dayTotal > 0 && (
          <Text className="text-[13px] font-geist-mono-semibold text-text3">
            -{currencySymbol}
            {dayTotal.toLocaleString('en-NG')}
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
            isRecurring={tx.isRecurring}
            showBorder={i < transactions.length - 1}
          />
        ))}
      </Card>
    </View>
  );
}
