import { router } from 'expo-router';
import { SearchIcon as Search, XIcon as X } from 'lucide-nativewind';
import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { Card, FilterChip, SectionHeader, TxRow } from '@/components/ui';
import { getTransactions, TransactionWithCategory } from '@/db/queries';
import { useTheme, TransactionType } from '@/lib';
import { StyledSafeAreaView } from '@/components';
import { useAppStore } from '@/stores';

const RECENT_SEARCHES = ['Bolt', 'Netflix', 'Shoprite', 'IKEDC', 'Uber'];
const PERIODS = ['7d', '30d', 'All'] as const;

export default function SearchModal() {
  const { tk } = useTheme();
  const authUser = useAppStore((s) => s.authUser);
  const [query, setQuery] = useState('');
  const [period, setPeriod] = useState<'7d' | '30d' | 'All'>('30d');
  const [transactions, setTransactions] = useState<TransactionWithCategory[]>([]);

  useEffect(() => {
    if (!authUser) return;
    getTransactions(authUser.uid).then(setTransactions);
  }, [authUser?.uid]);

  const results = useMemo(() => {
    if (!query.trim()) return [];
    return transactions.filter(
      (t) =>
        t.merchant.toLowerCase().includes(query.toLowerCase()) ||
        (t.note ?? '').toLowerCase().includes(query.toLowerCase()),
    );
  }, [query, transactions]);

  const totalAmount = results
    .filter((t) => t.type === TransactionType.Expense)
    .reduce((s, t) => s + t.amount, 0);

  return (
    <StyledSafeAreaView>
      {/* Search bar */}
      <View className="flex-row items-center px-4 py-3 gap-[10px]">
        <View
          className={`flex-1 flex-row items-center bg-surface2 rounded-2xl px-3 py-2.5 gap-2 border-[1.5px] ${query ? 'border-text' : 'border-transparent'}`}
        >
          <Search size={16} className="text-text3" strokeWidth={2} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search transactions"
            placeholderTextColor={tk.text3}
            autoFocus
            className="flex-1 text-[15px] font-geist text-text"
            cursorColor={tk.accent}
            selectionColor={tk.accent}
          />
          {query.length > 0 && (
            <Pressable onPress={() => setQuery('')}>
              <X size={16} className="text-text3" strokeWidth={2} />
            </Pressable>
          )}
        </View>
        <Pressable onPress={() => router.back()}>
          <Text className="text-[14px] font-geist-medium text-accent">Cancel</Text>
        </Pressable>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        {query.length > 0 && results.length > 0 && (
          <View className="px-4 gap-[14px]">
            {/* Summary card */}
            <Card padding={16}>
              <View className="flex-row justify-between items-center mb-2.5">
                <Text className="text-[11px] font-geist-semibold text-text3 uppercase tracking-[0.8px]">
                  {results.length} Match{results.length !== 1 ? 'es' : ''}
                </Text>
                <Text className="text-[16px] font-geist-mono-semibold text-text">
                  ₦{totalAmount.toLocaleString('en-NG')}
                </Text>
              </View>
              <View className="flex-row gap-2">
                {PERIODS.map((p) => (
                  <FilterChip
                    key={p}
                    label={p}
                    active={period === p}
                    onPress={() => setPeriod(p)}
                  />
                ))}
              </View>
            </Card>

            <SectionHeader title="Results" />
            <Card padding={0}>
              {results.map((tx, i) => (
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
                  showBorder={i < results.length - 1}
                />
              ))}
            </Card>
          </View>
        )}

        {query.length === 0 && (
          <View className="px-4 pt-2">
            <Text className="text-[11px] font-geist-semibold text-text3 uppercase tracking-[0.8px] mb-3">
              Recent Searches
            </Text>
            <View className="flex-row flex-wrap gap-2">
              {RECENT_SEARCHES.map((s) => (
                <Pressable
                  key={s}
                  onPress={() => setQuery(s)}
                  className="px-[14px] py-[7px] bg-surface2 rounded-full border border-border"
                >
                  <Text className="text-[13px] font-geist-medium text-text2">{s}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        )}

        {query.length > 0 && results.length === 0 && (
          <View className="pt-[60px] items-center">
            <Text className="text-[15px] font-geist text-text3">No results for "{query}"</Text>
          </View>
        )}
      </ScrollView>
    </StyledSafeAreaView>
  );
}
