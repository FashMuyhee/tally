import { router } from 'expo-router';
import { SearchIcon as Search, XIcon as X } from 'lucide-nativewind';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { Card, FilterChip, Money, SectionHeader, TxRow } from '@/components/ui';
import { useTheme, TransactionType } from '@/lib';
import { StyledSafeAreaView } from '@/components';
import { useAppStore } from '@/stores';
import { useJoinedTransactions } from '@/stores/useDataStore';

const PERIODS = ['7d', '30d', 'All'] as const;
type Period = (typeof PERIODS)[number];

const PERIOD_DAYS: Record<Period, number | null> = { '7d': 7, '30d': 30, All: null };

/** Inclusive lower bound for a period, as a YYYY-MM-DD string. */
function periodStart(period: Period): string | null {
  const days = PERIOD_DAYS[period];
  if (days === null) return null;
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString().slice(0, 10);
}

export default function SearchModal() {
  const { tk } = useTheme();
  const [query, setQuery] = useState('');
  const [period, setPeriod] = useState<Period>('30d');
  const transactions = useJoinedTransactions();

  const recentSearches = useAppStore((s) => s.recentSearches);
  const addRecentSearch = useAppStore((s) => s.addRecentSearch);
  const clearRecentSearches = useAppStore((s) => s.clearRecentSearches);

  const results = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return [];
    const from = periodStart(period);
    return transactions.filter((t) => {
      if (from && t.date < from) return false;
      return (
        t.merchant.toLowerCase().includes(needle) || (t.note ?? '').toLowerCase().includes(needle)
      );
    });
  }, [query, period, transactions]);

  // Remember a term once it has actually found something, so the recents list
  // reflects searches that worked rather than every keystroke on the way there.
  const pendingTerm = useRef('');
  pendingTerm.current = results.length > 0 ? query.trim() : '';
  useEffect(() => {
    return () => {
      if (pendingTerm.current) addRecentSearch(pendingTerm.current);
    };
  }, [addRecentSearch]);

  function handleSubmit() {
    if (results.length > 0) addRecentSearch(query.trim());
  }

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
            returnKeyType="search"
            onSubmitEditing={handleSubmit}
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
                  <Money value={totalAmount} />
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

        {query.length === 0 &&
          (recentSearches.length > 0 ? (
            <View className="px-4 pt-2">
              <View className="flex-row items-center justify-between mb-3">
                <Text className="text-[11px] font-geist-semibold text-text3 uppercase tracking-[0.8px]">
                  Recent Searches
                </Text>
                <Pressable onPress={clearRecentSearches} hitSlop={8}>
                  <Text className="text-[13px] font-geist-medium text-accent">Clear</Text>
                </Pressable>
              </View>
              <View className="flex-row flex-wrap gap-2">
                {recentSearches.map((term) => (
                  <Pressable
                    key={term}
                    onPress={() => setQuery(term)}
                    className="px-[14px] py-[7px] bg-surface2 rounded-full border border-border"
                  >
                    <Text className="text-[13px] font-geist-medium text-text2">{term}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          ) : (
            <View className="pt-[60px] items-center px-8 gap-2">
              <Search size={22} className="text-text3" strokeWidth={2} />
              <Text className="text-[15px] font-geist text-text3 text-center">
                Search your transactions
              </Text>
              <Text className="text-[13px] font-geist text-text3 text-center opacity-70">
                Look up a merchant or a note. Recent searches show up here.
              </Text>
            </View>
          ))}

        {query.length > 0 && results.length === 0 && (
          <View className="pt-[60px] items-center">
            <Text className="text-[15px] font-geist text-text3">No results for "{query}"</Text>
          </View>
        )}
      </ScrollView>
    </StyledSafeAreaView>
  );
}
