import React from 'react';
import { View, Text } from 'react-native';
import { cn, flowTotals, formatDate, spokenNet, TABULAR, useTheme } from '@/lib';
import { useAppStore } from '@/stores';
import { Card, Money, TransactionRow } from '@/components/ui';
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
 * Same convention as the rows: a day that went out prints plain, a day that
 * came out ahead gets a "+".
 */
function TransactionGroupBase({ date, transactions, currencySymbol }: TransactionGroupProps) {
  useTheme();
  const accountSymbol = useAppStore((s) => s.user?.currencySymbol);
  const symbol = currencySymbol ?? accountSymbol ?? '₦';

  const { net } = flowTotals(transactions);

  return (
    <View className="mb-5">
      <View className="flex-row justify-between items-center mb-2 px-1">
        <Text className="text-[11px] font-geist-semibold text-text3 uppercase tracking-[0.8px]">
          {formatDate(date)}
        </Text>
        {net !== 0 && (
          <Text
            className={cn('text-[13px] font-geist-medium', net > 0 ? 'text-pos' : 'text-text3')}
            style={TABULAR}
            accessibilityLabel={spokenNet(net, symbol)}
          >
            {net > 0 ? '+' : ''}
            <Money value={Math.abs(net)} symbol={symbol} />
          </Text>
        )}
      </View>
      <Card padding={0} className="overflow-hidden">
        {transactions.map((tx, i) => (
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
              time={tx.time}
              budgetMonth={tx.budgetMonth}
              date={tx.date}
              isRecurring={tx.isRecurring || !!tx.recurringSourceId}
              tags={tx.tags}
              itemCount={tx.items?.length}
              symbol={symbol}
            />
          </React.Fragment>
        ))}
      </Card>
    </View>
  );
}

/** Memoised so unrelated screen state does not rebuild every day's card. */
export const TransactionGroup = React.memo(TransactionGroupBase);
