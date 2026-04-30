import { SearchXIcon as SearchX } from 'lucide-nativewind';
import React from 'react';
import { Text, View } from 'react-native';

interface Props {
  /** True when a filter is active — copy changes to reflect that vs. truly empty. */
  isFiltered?: boolean;
}

/** Empty state for the category detail transaction list. */
export function CategoryTxEmptyState({ isFiltered = false }: Props) {
  return (
    <View className="pt-12 items-center px-6 gap-3">
      <View className="w-14 h-14 rounded-[18px] bg-accent-soft border border-border items-center justify-center mb-1">
        <SearchX size={24} strokeWidth={1.6} className="text-accent" />
      </View>
      <Text className="text-[15px] font-geist-semibold text-text">
        {isFiltered ? 'No matches' : 'No transactions'}
      </Text>
      <Text className="text-[13px] font-geist text-text3 text-center leading-5">
        {isFiltered
          ? 'Try adjusting the filter\nor select a different period.'
          : 'Transactions in this category\nwill appear here.'}
      </Text>
    </View>
  );
}
