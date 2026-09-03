import React, { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { FilterChip } from '@/components/ui';
import { FILTER_PERIOD_LABELS, FilterPeriod, TransactionType } from '@/lib';
import { haptics } from '@/lib';
import { TxFilterState, CustomDateRange } from '../hooks/useTransactionFilter';
import { DateRangeSheet } from './DateRangeSheet';
import { format } from 'date-fns';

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
  showType?: boolean;
  /**
   * Tags the visible transactions actually use. Empty on an account that has
   * never tagged anything, and the row stays out of the way rather than
   * offering a filter that would match nothing.
   */
  tags?: string[];
}

/**
 * Horizontal scrollable row of filter chips for type (All / Expenses / Income),
 * preset periods, and a Custom range picker.
 * Stateless — all state is owned by the parent via `filter` / `onChange`.
 */
export function TxFilterBar({ filter, onChange, showType = true, tags = [] }: TxFilterBarProps) {
  const [rangeSheetOpen, setRangeSheetOpen] = useState(false);

  function setTag(tag: string) {
    haptics.select();
    // Tapping the active tag clears it, the same way the period chips work.
    onChange({ ...filter, tag: filter.tag === tag ? undefined : tag });
  }

  function setType(type: TxFilterState['type']) {
    haptics.select();
    onChange({ ...filter, type });
  }

  function setPeriod(period: FilterPeriod) {
    haptics.select();
    // Tapping the active preset chip resets to All; tapping Custom opens the sheet.
    if (period === FilterPeriod.Custom) {
      setRangeSheetOpen(true);
      return;
    }
    onChange({
      ...filter,
      period: filter.period === period ? FilterPeriod.All : period,
      customRange: undefined,
    });
  }

  function handleRangeApply(range: CustomDateRange) {
    haptics.success();
    onChange({ ...filter, period: FilterPeriod.Custom, customRange: range });
    setRangeSheetOpen(false);
  }

  /** Label shown on the Custom chip when a range is active. */
  const customLabel =
    filter.period === FilterPeriod.Custom && filter.customRange
      ? `${format(filter.customRange.start, 'd MMM')} – ${format(filter.customRange.end, 'd MMM')}`
      : FILTER_PERIOD_LABELS[FilterPeriod.Custom];

  return (
    <View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 12, gap: 8 }}
      >
        {showType &&
          TYPE_CHIPS.map((chip) => (
            <FilterChip
              key={chip.value}
              label={chip.label}
              active={filter.type === chip.value}
              onPress={() => setType(chip.value)}
            />
          ))}

        {/* Divider dot */}
        {showType && <View className="self-center w-1 h-1 rounded-full bg-border2 mx-1" />}

        {PERIOD_CHIPS.map((period) => (
          <FilterChip
            key={period}
            label={FILTER_PERIOD_LABELS[period]}
            active={filter.period === period}
            onPress={() => setPeriod(period)}
          />
        ))}

        {/* Custom range chip — always last */}
        <FilterChip
          label={customLabel}
          active={filter.period === FilterPeriod.Custom}
          onPress={() => {
            haptics.select();
            setRangeSheetOpen(true);
          }}
        />
      </ScrollView>

      {tags.length > 0 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 12, gap: 8 }}
        >
          {tags.map((tag) => (
            <FilterChip
              key={tag}
              label={`#${tag}`}
              active={filter.tag === tag}
              onPress={() => setTag(tag)}
            />
          ))}
        </ScrollView>
      )}

      <DateRangeSheet
        visible={rangeSheetOpen}
        initial={filter.customRange}
        onApply={handleRangeApply}
        onClose={() => setRangeSheetOpen(false)}
      />
    </View>
  );
}
