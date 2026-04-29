import { FilterIcon as Filter } from 'lucide-nativewind';
import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Screen, TabBar } from '@/components/layout';
import { PageHeader } from '@/components/ui';
import { SearchBar, TransactionFilters, TransactionGroup } from '@/features/wallet/components';
import { useWalletFilters } from '@/features/wallet/hooks';

export default function Wallet() {
  const { filteredGroups } = useWalletFilters();

  return (
    <View className="flex-1 bg-bg">
      <Screen scroll={false} padBottom={0}>
        <PageHeader title="Activity" large rightAction={{ icon: Filter, onPress: () => {} }} />

        <SearchBar />

        <TransactionFilters />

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
