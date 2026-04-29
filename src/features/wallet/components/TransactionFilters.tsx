import React from 'react';
import { ScrollView, View } from 'react-native';
import { FilterChip } from '@/components/ui';
import { haptics, TransactionType } from '@/lib';
import { useAppStore } from '@/stores';

export function TransactionFilters() {
  const filter = useAppStore((s) => s.transactionFilter);
  const setFilter = useAppStore((s) => s.setTransactionFilter);

  return (
    <View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 12, gap: 8 }}
      >
        {(['all', TransactionType.Expense, TransactionType.Income] as const).map((f) => (
          <FilterChip
            key={f}
            label={f === 'all' ? 'All' : f === TransactionType.Expense ? 'Expenses' : 'Income'}
            active={filter === f}
            onPress={() => {
              haptics.select();
              setFilter(f);
            }}
          />
        ))}
        <FilterChip label="This month" />
        <FilterChip label="Recurring" />
      </ScrollView>
    </View>
  );
}
