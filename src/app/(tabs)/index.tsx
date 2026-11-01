import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View, Text, Pressable, Image, RefreshControl } from 'react-native';
import { router } from 'expo-router';
import { format, addMonths } from 'date-fns';
import { Screen, useTabBarInset } from '@/components/layout';
import { PageHeader } from '@/components/ui';
import {
  BalanceCarousel,
  BudgetProgressCard,
  DashboardFirstRun,
  DashboardSkeleton,
  FirstTransactionPrompt,
  TopCategoriesCard,
  TransactionList,
  UpcomingCard,
} from '@/features/dashboard/components';
import { useDashboardData, useUpcoming } from '@/features/dashboard/hooks';
import { useAvatar } from '@/features/profile/hooks';
import { currencyFractionDigits, getGreeting, haptics, useTheme } from '@/lib';
import { WalkthroughTarget } from '@/components/walkthrough';

export default function Dashboard() {
  const {
    loading,
    name,
    symbol,
    currency,
    totalIncome,
    totalSpent,
    earlyCount,
    currentDatedSpent,
    carried,
    unbudgetedSpent,
    incomeCount,
    expenseCount,
    lastMonthToDate,
    safeToSpend,
    totalBudget,
    overBudgetNames,
    budgetCount,
    topCategories,
    monthElapsed,
    daysLeft,
    dayOfMonth,
    monthLabel,
    lastMonthLabel,
    recentTxs,
    transactionCount,
    avatarSeed,
  } = useDashboardData();

  const { tk } = useTheme();
  const avatarUrl = useAvatar(name, avatarSeed);
  const upcoming = useUpcoming();
  const bottomInset = useTabBarInset();

  // Bumped by pull to refresh, which replays the figures' count-up. The data
  // itself is live from the snapshot listeners, so there is nothing to fetch —
  // but a pull is also how someone asks "is this current?", and seeing the
  // numbers settle again answers it. A re-render also picks up a new day.
  const [replayKey, setReplayKey] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const refreshTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const onRefresh = useCallback(() => {
    haptics.tap();
    setRefreshing(true);
    setReplayKey((k) => k + 1);
    refreshTimer.current = setTimeout(() => setRefreshing(false), 650);
  }, []);

  useEffect(() => () => clearTimeout(refreshTimer.current), []);

  // Three states, not one. An account with nothing in it gets a single next
  // action; an account with a budget but no spend gets the step after that.
  const isFirstRun = !loading && transactionCount === 0 && totalBudget === 0;
  const awaitingFirstTransaction = !loading && transactionCount === 0 && totalBudget > 0;

  return (
    <View className="flex-1 bg-bg">
      <Screen
        scroll
        padBottom={bottomInset}
        refreshControl={
          loading || isFirstRun ? undefined : (
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={tk.text3} />
          )
        }
      >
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
          <View className="px-4">
            {/* The overview: what the month has done, then what is left of the
                plan. Grouped tighter than the sections below so they read as
                one answer to "how am I doing?". */}
            <View className="gap-3">
              <View className="mb-1">
                <View className="flex-row items-center justify-between gap-3">
                  <Text className="text-[14px] font-geist-semibold text-text">
                    {monthLabel} overview
                  </Text>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => {
                      haptics.tap();
                      router.push(
                        `/budget?month=${format(addMonths(new Date(), 1), 'yyyy-MM')}` as never,
                      );
                    }}
                    className="min-h-11 justify-center px-2 rounded-xl active:bg-surface2"
                  >
                    <Text className="text-[13px] font-geist-semibold text-accent">
                      Plan {format(addMonths(new Date(), 1), 'MMMM')} →
                    </Text>
                  </Pressable>
                </View>
                <Text className="text-[12px] font-geist text-text3 leading-[18px]">
                  {earlyCount > 0
                    ? `Includes ${earlyCount} ${earlyCount === 1 ? 'transaction' : 'transactions'} recorded before ${monthLabel}.`
                    : `Income and spending assigned to ${monthLabel}.`}
                </Text>
              </View>
              <WalkthroughTarget id="balance-card">
                <BalanceCarousel
                  income={totalIncome}
                  spent={totalSpent}
                  incomeCount={incomeCount}
                  expenseCount={expenseCount}
                  currentDatedSpent={currentDatedSpent}
                  carried={carried}
                  dayOfMonth={dayOfMonth}
                  lastMonth={lastMonthToDate}
                  lastMonthLabel={lastMonthLabel}
                  symbol={symbol}
                  decimals={currencyFractionDigits(currency)}
                  replayKey={replayKey}
                />
              </WalkthroughTarget>

              <WalkthroughTarget id="budget-card">
                <BudgetProgressCard
                  spent={totalSpent}
                  unbudgetedSpent={unbudgetedSpent}
                  limit={totalBudget}
                  monthElapsed={monthElapsed}
                  daysLeft={daysLeft}
                  monthLabel={monthLabel}
                  safePerDay={safeToSpend}
                  overBudgetNames={overBudgetNames}
                  budgetCount={budgetCount}
                  symbol={symbol}
                  replayKey={replayKey}
                />
              </WalkthroughTarget>
            </View>

            {awaitingFirstTransaction ? (
              <FirstTransactionPrompt />
            ) : (
              <View className="gap-7 mt-7">
                <UpcomingCard
                  rows={upcoming.rows}
                  committed={upcoming.committedThisMonth}
                  symbol={upcoming.symbol}
                />

                <TransactionList
                  transactions={recentTxs}
                  symbol={symbol}
                  truncated={transactionCount > recentTxs.length}
                />

                <TopCategoriesCard
                  categories={topCategories}
                  totalSpent={totalSpent}
                  monthLabel={monthLabel}
                  symbol={symbol}
                  replayKey={replayKey}
                />
              </View>
            )}
          </View>
        )}
      </Screen>
    </View>
  );
}
