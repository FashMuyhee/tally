import React from 'react';
import { View, Text } from 'react-native';
import { cn, flowTotals, formatDate, useTheme } from '@/lib';
import { Card, Money, TxRow } from '@/components/ui';
import { TransactionWithCategory } from '@/db/queries';

interface TransactionGroupProps {
  date: string;
  transactions: TransactionWithCategory[];
  currencySymbol?: string;
}

/**
 * Renders a group of transactions for a specific date.
 * The header shows what the day did to the balance — income less spending —
 * so a payday reads as a gain rather than hiding the salary it was paid in.
 */
function TransactionGroupBase({ date, transactions, currencySymbol }: TransactionGroupProps) {
  useTheme();

  const { net } = flowTotals(transactions);

  return (
    <View className="mb-5">
      <View className="flex-row justify-between items-center mb-2 px-1">
        <Text className="text-[11px] font-geist-semibold text-text3 uppercase tracking-[0.8px]">
          {formatDate(date)}
        </Text>
        {net !== 0 && (
          <Text
            className={cn(
              'text-[13px] font-geist-mono-semibold',
              net > 0 ? 'text-pos' : 'text-text3',
            )}
          >
            {net > 0 ? '+' : ''}
            <Money value={net} symbol={currencySymbol} />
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
