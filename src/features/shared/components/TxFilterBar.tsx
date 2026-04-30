import React from 'react';
import { ScrollView, View } from 'react-native';
import { FilterChip } from '@/components/ui';
import { FILTER_PERIOD_LABELS, FilterPeriod, TransactionType } from '@/lib';
import { haptics } from '@/lib';
import { TxFilterState } from '../hooks/useTransactionFilter';

const TYPE_CHIPS: { value: TxFilterState['type']; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: TransactionType.Expense, label: 'Expenses' },
  { value: TransactionType.Income, label: 'Income' },
];

const PERIOD_CHIPS: FilterPeriod[] = [
  FilterPeriod.Today,
  FilterPeriod.Yesterday,
  FilterPeriod.ThisWeek,
  FilterPeriod.LastWeek,
  FilterPeriod.ThisMonth,
  FilterPeriod.LastMonth,
  FilterPeriod.ThisYear,
  FilterPeriod.LastYear,
];

interface TxFilterBarProps {
  filter: TxFilterState;
  onChange: (next: TxFilterState) => void;
}

/**
 * Horizontal scrollable row of filter chips for type (All / Expenses / Income)
 * and period (Today, This week, This month, etc.).
 * Stateless — all state is owned by the parent via `filter` / `onChange`.
 */
export function TxFilterBar({ filter, onChange }: TxFilterBarProps) {
  function setType(type: TxFilterState['type']) {
    haptics.select();
    onChange({ ...filter, type });
  }

  function setPeriod(period: FilterPeriod) {
    haptics.select();
    // Tapping the active period chip resets it to All.
    onChange({ ...filter, period: filter.period === period ? FilterPeriod.All : period });
  }

  return (
    <View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 12, gap: 8 }}
      >
        {TYPE_CHIPS.map((chip) => (
          <FilterChip
            key={chip.value}
            label={chip.label}
            active={filter.type === chip.value}
            onPress={() => setType(chip.value)}
          />
        ))}

        {/* Divider dot */}
        <View className="self-center w-1 h-1 rounded-full bg-border2 mx-1" />

        {PERIOD_CHIPS.map((period) => (
          <FilterChip
            key={period}
            label={FILTER_PERIOD_LABELS[period]}
            active={filter.period === period}
            onPress={() => setPeriod(period)}
          />
        ))}
      </ScrollView>
    </View>
  );
}
