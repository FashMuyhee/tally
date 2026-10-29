import { router } from 'expo-router';
import { SearchIcon as Search, XIcon as X } from 'lucide-nativewind';
import React from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { Card, FilterChip, Money, SectionHeader, TransactionRow } from '@/components/ui';
import { cn, TABULAR, useTheme, type FlowTotals } from '@/lib';
import { StyledSafeAreaView } from '@/components';
import { SEARCH_PERIODS, useTransactionSearch } from '@/features/shared/hooks';

export default function SearchModal() {
  const { tk } = useTheme();
  const {
    query,
    setQuery,
    clearQuery,
    period,
    setPeriod,
    results,
    totals,
    recentSearches,
    clearRecentSearches,
    handleSubmit,
  } = useTransactionSearch();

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
            <Pressable onPress={clearQuery}>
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
              <View className="flex-row justify-between items-start mb-3">
                <Text className="text-[11px] font-geist-semibold text-text3 uppercase tracking-[0.8px] mt-[2px]">
                  {results.length} Match{results.length !== 1 ? 'es' : ''}
                </Text>
                <SearchHeadline totals={totals} />
              </View>

              {totals.expenseCount > 0 && totals.incomeCount > 0 && (
                <View className="flex-row gap-2 mb-3">
                  <FlowStat
                    label="Spent"
                    count={totals.expenseCount}
                    value={-totals.spent}
                    tone="neg"
                  />
                  <FlowStat
                    label="Received"
                    count={totals.incomeCount}
                    value={totals.received}
                    tone="pos"
                  />
                </View>
              )}
              <View className="flex-row gap-2">
                {SEARCH_PERIODS.map((p) => (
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
            <Card padding={0} className="overflow-hidden">
              {results.map((tx, i) => (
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
                    date={tx.date}
                    time={tx.time}
                    budgetMonth={tx.budgetMonth}
                    isRecurring={tx.isRecurring || !!tx.recurringSourceId}
                    tags={tx.tags}
                    itemCount={tx.items?.length}
                    // Matches span any date and are not grouped under day
                    // headers, so each row carries its own.
                    showDate
                  />
                </React.Fragment>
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
                Look up a merchant, a note, or an item. Recent searches show up here.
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

/**
 * The one figure that sums the matches. A set of only expenses or only income
 * says so; a mixed set shows the net, because adding unsigned amounts across
 * both directions produced a number no row on screen could account for.
 */
function SearchHeadline({ totals }: { totals: FlowTotals }) {
  const mixed = totals.expenseCount > 0 && totals.incomeCount > 0;
  const onlyIncome = totals.incomeCount > 0 && totals.expenseCount === 0;

  const label = mixed ? 'Net' : onlyIncome ? 'Received' : 'Spent';
  // Signed so the "+" rule below can read it; printed unsigned, like the rows —
  // money out plain, money in with a "+".
  const value = mixed ? totals.net : onlyIncome ? totals.received : -totals.spent;

  return (
    <View className="items-end">
      <Text className="text-[10px] font-geist-semibold text-text3 uppercase tracking-[0.8px] mb-[2px]">
        {label}
      </Text>
      <Text
        className={cn(
          'text-[18px] font-geist-bold tracking-[-0.4px]',
          value > 0 ? 'text-pos' : 'text-text',
        )}
        style={TABULAR}
      >
        {value > 0 ? '+' : ''}
        <Money value={Math.abs(value)} />
      </Text>
    </View>
  );
}

function FlowStat({
  label,
  count,
  value,
  tone,
}: {
  label: string;
  count: number;
  value: number;
  tone: 'pos' | 'neg';
}) {
  return (
    <View
      className={cn(
        'flex-1 rounded-xl px-3 py-2.5',
        tone === 'pos' ? 'bg-pos-soft' : 'bg-neg-soft',
      )}
    >
      <Text className="text-[11px] font-geist-medium text-text3 mb-[2px]">
        {label} · {count}
      </Text>
      <Text
        className={cn(
          'text-[14px] font-geist-semibold tracking-[-0.2px]',
          tone === 'pos' ? 'text-pos' : 'text-neg',
        )}
        style={TABULAR}
      >
        {value > 0 ? '+' : ''}
        <Money value={Math.abs(value)} />
      </Text>
    </View>
  );
}
