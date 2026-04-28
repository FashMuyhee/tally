import { router } from 'expo-router';
import { Filter, Search, Zap } from 'lucide-react-native';
import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Screen } from '../../components/layout/Screen';
import { TabBar } from '../../components/layout/TabBar';
import { Card } from '../../components/ui/Card';
import { FilterChip } from '../../components/ui/FilterChip';
import { TxRow } from '../../components/ui/TxRow';
import { getTransactions, TransactionWithCategory } from '../../db/queries/transactions';
import { formatDate } from '../../lib/format';
import { useTheme } from '../../lib/theme';
import { useAppStore } from '../../stores/useAppStore';

function groupByDate(txs: TransactionWithCategory[]) {
  const groups: Record<string, TransactionWithCategory[]> = {};
  for (const tx of txs) {
    const key = tx.date ?? '';
    if (!groups[key]) groups[key] = [];
    groups[key].push(tx);
  }
  return Object.entries(groups).sort(([a], [b]) => b.localeCompare(a));
}

export default function Wallet() {
  const { tk } = useTheme();
  const filter = useAppStore((s) => s.transactionFilter);
  const setFilter = useAppStore((s) => s.setTransactionFilter);
  const [transactions, setTransactions] = useState<TransactionWithCategory[]>([]);

  useEffect(() => {
    getTransactions().then(setTransactions);
  }, []);

  const filtered = useMemo(() => {
    if (filter === 'all') return transactions;
    return transactions.filter((t) => t.type === filter);
  }, [transactions, filter]);

  const groups = groupByDate(filtered);

  return (
    <View style={{ flex: 1, backgroundColor: tk.bg }}>
      <Screen scroll={false} padBottom={0}>
        {/* Header */}
        <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 8, paddingBottom: 16 }}>
          <Text style={{ flex: 1, fontSize: 32, fontFamily: 'Geist-Bold', color: tk.text, letterSpacing: -1 }}>
            Activity
          </Text>
          <Pressable
            style={{
              width: 40,
              height: 40,
              borderRadius: 20,
              borderWidth: 1,
              borderColor: tk.border,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Filter size={16} color={tk.text2} strokeWidth={2} />
          </Pressable>
        </View>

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
          <Text style={{ flex: 1, fontSize: 15, fontFamily: 'Geist-Regular', color: tk.text3 }}>
            Search transactions
          </Text>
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
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 120, gap: 20 }}
        >
          {groups.length === 0 ? (
            <View style={{ paddingTop: 60, alignItems: 'center' }}>
              <Text style={{ fontSize: 15, fontFamily: 'Geist-Regular', color: tk.text3 }}>
                No transactions found
              </Text>
            </View>
          ) : (
            groups.map(([date, txs]) => {
              const dayTotal = txs
                .filter((t) => t.type === 'expense')
                .reduce((sum, t) => sum + t.amount, 0);
              return (
                <View key={date}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <Text style={{ fontSize: 11, fontFamily: 'Geist-SemiBold', color: tk.text3, textTransform: 'uppercase', letterSpacing: 0.8 }}>
                      {formatDate(date)}
                    </Text>
                    {dayTotal > 0 && (
                      <Text style={{ fontSize: 13, fontFamily: 'GeistMono-SemiBold', color: tk.text3 }}>
                        -₦{dayTotal.toLocaleString('en-NG')}
                      </Text>
                    )}
                  </View>
                  <Card padding={0}>
                    {txs.map((tx, i) => (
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
                        showBorder={i < txs.length - 1}
                      />
                    ))}
                  </Card>
                </View>
              );
            })
          )}
        </ScrollView>
      </Screen>
      <TabBar />
    </View>
  );
}
