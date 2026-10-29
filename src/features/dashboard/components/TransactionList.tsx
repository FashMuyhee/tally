import { router } from 'expo-router';
import React, { useMemo } from 'react';
import { Text, View } from 'react-native';
import Animated, { FadeInDown, useReducedMotion } from 'react-native-reanimated';
import { Card, Money, SectionHeader, TransactionRow } from '@/components/ui';
import { TransactionWithCategory } from '@/db/queries';
import { cn, flowTotals, formatDate, haptics, spokenNet, TABULAR } from '@/lib';

interface Props {
  transactions: TransactionWithCategory[];
  symbol: string;
  /** The ledger holds more than is shown, so the oldest day may be cut short. */
  truncated: boolean;
}

interface DayGroup {
  date: string;
  rows: TransactionWithCategory[];
}

/**
 * Recent activity under Today / Yesterday / date headers, all in one card.
 *
 * The date moved out of every row's meta line and into the header, which is
 * what freed the row to hold one line; the header also carries what the day
 * did to the balance, so a busy day reads at a glance.
 */
export function TransactionList({ transactions, symbol, truncated }: Props) {
  const reduceMotion = useReducedMotion();

  const groups = useMemo(() => {
    const out: DayGroup[] = [];
    for (const tx of transactions) {
      const last = out[out.length - 1];
      if (last && last.date === tx.date) last.rows.push(tx);
      else out.push({ date: tx.date, rows: [tx] });
    }
    return out;
  }, [transactions]);

  // One running index across groups, so the stagger runs down the card as a
  // single cascade rather than restarting under each header.
  let order = 0;

  return (
    <View>
      <SectionHeader
        title="Recent activity"
        action="See all"
        onAction={() => {
          haptics.tap();
          router.push('/(tabs)/activity' as never);
        }}
      />
      <Card padding={0} radius={24} className="overflow-hidden">
        {transactions.length === 0 ? (
          <View className="p-6 items-center">
            <Text className="text-[14px] font-geist text-text3">No transactions yet</Text>
          </View>
        ) : (
          groups.map((group, g) => (
            <View key={group.date} className={cn(g > 0 && 'border-t border-border')}>
              <DayHeader
                date={group.date}
                rows={group.rows}
                symbol={symbol}
                // A day the list cuts off would total only the rows that fit
                // and disagree with the same day on the Activity tab.
                partial={truncated && g === groups.length - 1}
              />
              {group.rows.map((tx, i) => {
                const delay = 80 + order++ * 45;
                return (
                  <Animated.View
                    key={tx.id}
                    entering={
                      reduceMotion
                        ? undefined
                        : FadeInDown.delay(delay).springify().damping(20).stiffness(180)
                    }
                  >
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
                  </Animated.View>
                );
              })}
            </View>
          ))
        )}
      </Card>
    </View>
  );
}

function DayHeader({
  date,
  rows,
  symbol,
  partial,
}: {
  date: string;
  rows: TransactionWithCategory[];
  symbol: string;
  partial: boolean;
}) {
  const { net } = flowTotals(rows);
  // A one-row day would only repeat the row's own amount.
  const showTotal = !partial && rows.length > 1 && net !== 0;

  return (
    <View
      className="flex-row items-center justify-between px-4 pt-3 pb-[2px]"
      accessibilityRole="header"
    >
      <Text className="text-[11px] font-geist-semibold text-text3 uppercase tracking-[0.8px]">
        {formatDate(date)}
      </Text>
      {showTotal && (
        // Same convention as the rows: money out plain, money in with a "+".
        <Text
          className={cn('text-[12px] font-geist-medium', net > 0 ? 'text-pos' : 'text-text3')}
          style={TABULAR}
          accessibilityLabel={spokenNet(net, symbol)}
        >
          {net > 0 ? '+' : ''}
          <Money value={Math.abs(net)} symbol={symbol} />
        </Text>
      )}
    </View>
  );
}
