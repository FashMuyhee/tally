import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Screen } from '@/components/layout';
import { PageHeader } from '@/components/ui';
import { SearchBar, TransactionGroup, ActivitySkeleton } from '@/features/activity/components';
import { useActivityFilters } from '@/features/activity/hooks';
import { TxFilterBar } from '@/features/shared/components';
import { WalkthroughTarget } from '@/components/walkthrough';

export default function Activity() {
  const { filteredGroups, filter, setFilter, loading } = useActivityFilters();

  return (
    <View className="flex-1 bg-bg">
      <Screen scroll={false} padBottom={0}>
        <PageHeader title="Activity" large />

        <SearchBar />

        <WalkthroughTarget id="activity-filters">
          <TxFilterBar filter={filter} onChange={setFilter} />
        </WalkthroughTarget>

        {loading ? (
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 120 }}
          >
            <ActivitySkeleton />
          </ScrollView>
        ) : (
          <WalkthroughTarget id="activity-list" style={{ flex: 1 }}>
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
          </WalkthroughTarget>
        )}
      </Screen>
    </View>
  );
}
