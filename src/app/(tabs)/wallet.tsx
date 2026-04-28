import { router } from 'expo-router';
import { Filter, Search, Zap } from 'lucide-react-native';
import React, { useMemo } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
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
    return groupedByDate.map(([date, txs]) => {
      const filtered = txs.filter((t) => t.type === filter);
      return [date, filtered] as [string, typeof txs];
    }).filter(([_, txs]) => txs.length > 0);
  }, [groupedByDate, filter]);

  return (
    <View style={{ flex: 1, backgroundColor: tk.bg }}>
      <Screen scroll={false} padBottom={0}>
        <PageHeader title="Activity" large rightAction={{ icon: Filter, onPress: () => {} }} />

        {/* Search bar */}
        <Pressable
          onPress={() => router.push('/(modals)/search' as never)}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            marginHorizontal: 16,
            marginBottom: 12,
            paddingHorizontal: 14,
            paddingVertical: 12,
            borderRadius: 14,
            backgroundColor: tk.surface2,
            gap: 10,
          }}
        >
          <Search size={16} color={tk.text3} strokeWidth={2} />
          <View style={{ flex: 1 }}>
            <View style={{ fontSize: 15, fontFamily: 'Geist-Regular', color: tk.text3 }}>
              Search transactions
            </View>
          </View>
          <Zap size={16} color={tk.accent} strokeWidth={2} />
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
            <View style={{ paddingTop: 60, alignItems: 'center' }}>
              <View style={{ fontSize: 15, fontFamily: 'Geist-Regular', color: tk.text3 }}>
                No transactions found
              </View>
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
