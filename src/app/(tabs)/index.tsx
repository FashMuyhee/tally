import React from 'react';
import { View, Image } from 'react-native';
import { Screen } from '@/components/layout';
import { PageHeader } from '@/components/ui';
import {
  BalanceCard,
  BudgetProgressCard,
  RecentActivityCard,
  TopCategoriesCard,
  DashboardSkeleton,
} from '@/features/dashboard/components';
import { useDashboardData } from '@/features/dashboard/hooks';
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
    avatarSeed,
  } = useDashboardData();

  const avatarUrl = useAvatar(name, avatarSeed);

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

            <WalkthroughTarget id="top-categories">
              <TopCategoriesCard categories={topCategories} symbol={symbol} />
            </WalkthroughTarget>

            <RecentActivityCard transactions={recentTxs} />
          </View>
        )}
      </Screen>
    </View>
  );
}
