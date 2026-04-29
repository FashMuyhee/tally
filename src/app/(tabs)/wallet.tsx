import { router } from 'expo-router';
import { FilterIcon as Filter, SearchIcon as Search, ZapIcon as Zap } from 'lucide-nativewind';
import React, { useMemo } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Screen, TabBar } from '@/components/layout';
import { FilterChip, PageHeader, TransactionGroup } from '@/components/ui';
import { useTransactions } from '@/hooks/useTransactions';
import { useTheme } from '@/lib';
import { useAppStore } from '@/stores';

export default function Wallet() {
  const { tk } = useTheme();
  const filter = useAppStore((s) => s.transactionFilter);
  const setFilter = useAppStore((s) => s.setTransactionFilter);
  const { transactions, groupedByDate } = useTransactions();

  const filteredGroups = useMemo(() => {
    if (filter === 'all') return groupedByDate;
    return groupedByDate
      .map(([date, txs]) => {
        const filtered = txs.filter((t) => t.type === filter);
        return [date, filtered] as [string, typeof txs];
      })
      .filter(([_, txs]) => txs.length > 0);
  }, [groupedByDate, filter]);

  return (
    <View className="flex-1 bg-bg">
      <Screen scroll={false} padBottom={0}>
        <PageHeader title="Activity" large rightAction={{ icon: Filter, onPress: () => {} }} />

        {/* Search bar */}
        <Pressable
          onPress={() => router.push('/(modals)/search' as never)}
          className="flex-row items-center mx-4 mb-3 px-3.5 py-3 rounded-2xl bg-surface2 gap-[10px]"
        >
          <Search size={16} className="text-text3" strokeWidth={2} />
          <View className="flex-1">
            <Text className="text-[15px] font-geist text-text3">Search transactions</Text>
          </View>
          <Zap size={16} className="text-accent" strokeWidth={2} />
        </Pressable>

        {/* Filter chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 12, gap: 8 }}
        >
          {(['all', 'expense', 'income'] as const).map((f) => (
            <FilterChip
              key={f}
              label={f === 'all' ? 'All' : f === 'expense' ? 'Expenses' : 'Income'}
              active={filter === f}
              onPress={() => setFilter(f)}
            />
          ))}
          <FilterChip label="This month" />
          <FilterChip label="Recurring" />
        </ScrollView>

        {/* Transaction list */}
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 120 }}
        >
          {filteredGroups.length === 0 ? (
            <View className="pt-[60px] items-center">
              <Text className="text-[15px] font-geist text-text3">No transactions found</Text>
            </View>
          ) : (
            filteredGroups.map(([date, txs]) => (
              <TransactionGroup key={date} date={date} transactions={txs} />
            ))
          )}
        </ScrollView>
      </Screen>
      <TabBar />
    </View>
  );
}
