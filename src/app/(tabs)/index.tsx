import React from 'react';
import { Text, View } from 'react-native';
import { Screen, TabBar } from '@/components/layout';
import { PageHeader } from '@/components/ui';
import { BalanceCard, BudgetProgressCard, RecentActivityCard, TopCategoriesCard } from '@/features/dashboard/components';
import { useDashboardData } from '@/features/dashboard/hooks';
import { getGreeting, haptics } from '@/lib';

export default function Dashboard() {
  const {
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
  } = useDashboardData();

  const initial = name.charAt(0).toUpperCase();

  return (
    <View className="flex-1 bg-bg">
      <Screen scroll padBottom={120}>
        <PageHeader
          title={name}
          subtitle={getGreeting()}
          leftAction={{
            icon: () => (
              <View className="w-10 h-10 rounded-[14px] bg-surface3 items-center justify-center">
                <Text className="text-[16px] font-geist-bold text-text">{initial}</Text>
              </View>
            ),
            onPress: () => haptics.tap(),
          }}
        />

        <View className="px-4 gap-4">
          <BalanceCard
            balance={totalBalance}
            income={totalIncome}
            spent={totalSpent}
            saved={saved}
            currencySymbol={symbol}
          />

          <BudgetProgressCard
            budgetRemaining={budgetRemaining}
            totalBudget={totalBudget}
            budgetUsed={budgetUsed}
            symbol={symbol}
          />

          <TopCategoriesCard categories={topCategories} symbol={symbol} />

          <RecentActivityCard transactions={recentTxs} />
        </View>
      </Screen>
      <TabBar />
    </View>
  );
}
