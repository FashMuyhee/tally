import React from 'react';
import { View, Image } from 'react-native';
import { Screen } from '@/components/layout';
import { PageHeader } from '@/components/ui';
import {
  BalanceCard,
  BudgetProgressCard,
  DashboardFirstRun,
  FirstTransactionPrompt,
  RecentActivityCard,
  TopCategoriesCard,
  UpcomingCard,
  DashboardSkeleton,
} from '@/features/dashboard/components';
import { useDashboardData, useUpcoming } from '@/features/dashboard/hooks';
import { useAvatar } from '@/features/profile/hooks';
import { getGreeting, haptics } from '@/lib';
import { WalkthroughTarget } from '@/components/walkthrough';

export default function Dashboard() {
  const {
    loading,
    name,
    symbol,
    totalBalance,
    totalIncome,
    totalSpent,
    saved,
    budgetUsed,
    budgetRemaining,
    totalBudget,
    topCategories,
    recentTxs,
    transactionCount,
    avatarSeed,
  } = useDashboardData();

  const avatarUrl = useAvatar(name, avatarSeed);
  const upcoming = useUpcoming();

  // Three states, not one. An account with nothing in it gets a single next
  // action; an account with a budget but no spend gets the step after that.
  const isFirstRun = !loading && transactionCount === 0 && totalBudget === 0;
  const awaitingFirstTransaction = !loading && transactionCount === 0 && totalBudget > 0;

  return (
    <View className="flex-1 bg-bg">
      <Screen scroll padBottom={120}>
        <PageHeader
          title={name}
          subtitle={getGreeting()}
          leftAction={{
            icon: () => (
              <View className="w-10 h-10 rounded-[14px] bg-surface3 items-center justify-center overflow-hidden">
                <Image source={{ uri: avatarUrl }} className="w-full h-full" />
              </View>
            ),
            onPress: () => haptics.tap(),
          }}
        />

        {loading ? (
          <DashboardSkeleton />
        ) : isFirstRun ? (
          <DashboardFirstRun name={name} />
        ) : (
          <View className="px-4 gap-4">
            <WalkthroughTarget id="balance-card">
              <BalanceCard
                balance={totalBalance}
                income={totalIncome}
                spent={totalSpent}
                saved={saved}
                currencySymbol={symbol}
              />
            </WalkthroughTarget>

            <WalkthroughTarget id="budget-card">
              <BudgetProgressCard
                budgetRemaining={budgetRemaining}
                totalBudget={totalBudget}
                budgetUsed={budgetUsed}
                symbol={symbol}
              />
            </WalkthroughTarget>

            {awaitingFirstTransaction ? (
              <FirstTransactionPrompt />
            ) : (
              <>
                <UpcomingCard
                  rows={upcoming.rows}
                  committed={upcoming.committedThisMonth}
                  symbol={upcoming.symbol}
                />

                <WalkthroughTarget id="top-categories">
                  <TopCategoriesCard categories={topCategories} symbol={symbol} />
                </WalkthroughTarget>

                <RecentActivityCard transactions={recentTxs} />
              </>
            )}
          </View>
        )}
      </Screen>
    </View>
  );
}
