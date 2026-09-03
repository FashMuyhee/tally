import { router } from 'expo-router';
import { ReceiptTextIcon as ReceiptText, SearchXIcon as SearchX } from 'lucide-nativewind';
import React from 'react';
import { ScrollView, View } from 'react-native';
import { Screen } from '@/components/layout';
import { EmptyState, PageHeader } from '@/components/ui';
import { SearchBar, TransactionGroup, ActivitySkeleton } from '@/features/activity/components';
import { useActivityFilters } from '@/features/activity/hooks';
import { TxFilterBar } from '@/features/shared/components';
import { FilterPeriod, haptics } from '@/lib';
import { WalkthroughTarget } from '@/components/walkthrough';

export default function Activity() {
  const { filteredGroups, filter, setFilter, loading, transactions, tags } = useActivityFilters();

  // "Nothing here" and "nothing matches" are different problems with different
  // fixes, and the screen used to show one bare line for both.
  const hasAnyTransactions = transactions.length > 0;

  return (
    <View className="flex-1 bg-bg">
      <Screen scroll={false} padBottom={0}>
        <PageHeader title="Activity" large />

        <SearchBar />

        <WalkthroughTarget id="activity-filters">
          <TxFilterBar filter={filter} onChange={setFilter} tags={tags} />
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
                hasAnyTransactions ? (
                  <EmptyState
                    icon={SearchX}
                    title="Nothing matches those filters"
                    description="No transactions fall inside the type and period you picked. Widen the range, or clear the filters to see everything again."
                    action={{
                      label: 'Clear filters',
                      onPress: () => setFilter({ type: 'all', period: FilterPeriod.All }),
                    }}
                  />
                ) : (
                  <EmptyState
                    icon={ReceiptText}
                    title="Nothing logged yet"
                    description="Add an expense or income and it lands here, grouped by day so a whole week reads at a glance."
                    action={{
                      label: 'Add a transaction',
                      onPress: () => {
                        haptics.tap();
                        router.push('/(modals)/add-transaction' as never);
                      },
                    }}
                  />
                )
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
