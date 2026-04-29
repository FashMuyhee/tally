import { router } from 'expo-router';
import {
  BellIcon as Bell,
  ChevronRightIcon as ChevronRight,
  EyeIcon as Eye,
} from 'lucide-nativewind';
import React, { useEffect, useState } from 'react';
import { View, Text } from 'react-native';
import Animated, { FadeInDown, FadeInRight } from 'react-native-reanimated';
import { Screen, TabBar } from '@/components/layout';
import {
  BalanceCard,
  Card,
  CatChip,
  PageHeader,
  Progress,
  SectionHeader,
  TxRow,
} from '@/components/ui';
import { getTransactions, TransactionWithCategory } from '@/db/queries';
import { getBudgets, BudgetWithCategory } from '@/db/queries';
import { formatAmount, formatAmountShort, getGreeting } from '@/lib';
import { useTheme } from '@/lib';
import { SAMPLE } from '@/lib';
import { useAppStore } from '@/stores';

export default function Dashboard() {
  const { tk } = useTheme();
  const user = useAppStore((s) => s.user);
  const [transactions, setTransactions] = useState<TransactionWithCategory[]>([]);
  const [budgets, setBudgets] = useState<BudgetWithCategory[]>([]);

  useEffect(() => {
    getTransactions().then(setTransactions);
    getBudgets('2025-04').then(setBudgets);
  }, []);

  const name = user?.name ?? SAMPLE.user.name;
  const initial = name.charAt(0).toUpperCase();
  const symbol = user?.currencySymbol ?? '₦';

  const totalBalance = SAMPLE.balance;
  const totalIncome = SAMPLE.income;
  const totalSpent = SAMPLE.spent;
  const totalBudget = SAMPLE.budget;
  const saved = totalIncome - totalSpent;

  const budgetUsed = totalSpent / totalBudget;
  const budgetRemaining = totalBudget - totalSpent;

  const topCategories = SAMPLE.categories
    .filter((c) => c.type === 'expense')
    .slice(0, 3)
    .map((cat) => {
      const catTxs = transactions.filter((t) => t.categoryId === cat.id);
      const spent = catTxs.reduce((sum, t) => sum + (t.amount ?? 0), 0);
      const budget = cat.budget ?? 1;
      return { ...cat, spent, pct: Math.min(spent / budget, 1) };
    });

  const recentTxs = transactions.slice(0, 4);

  return (
    <View className="flex-1 bg-bg">
      <Screen scroll padBottom={120}>
        <PageHeader
          title={name}
          subtitle={getGreeting()}
          rightAction={{
            icon: Bell,
            onPress: () => router.push('/(modals)/notifications' as never),
            badge: true,
          }}
          leftAction={{
            icon: () => (
              <View className="w-10 h-10 rounded-[14px] bg-surface3 items-center justify-center">
                <Text className="text-[16px] font-geist-bold text-text">{initial}</Text>
              </View>
            ),
            onPress: () => {},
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

          {/* Budget progress card */}
          <Animated.View entering={FadeInRight.delay(150).duration(300)}>
            <Card padding={20}>
              <View className="flex-row justify-between items-center mb-3">
                <Text className="text-[11px] font-geist-semibold tracking-[0.8px] text-text3 uppercase">
                  April Budget
                </Text>
                <Text className="text-[12px] font-geist text-text3">3 days left</Text>
              </View>
              <Text className="text-[28px] font-geist-mono-bold text-text -tracking-[1.5px] mb-1">
                {formatAmountShort(budgetRemaining, symbol)}
              </Text>
              <Text className="text-[13px] font-geist text-text3 mb-3">
                of {formatAmountShort(totalBudget, symbol)} left
              </Text>
              <Progress
                value={budgetUsed}
                color={budgetUsed > 0.9 ? tk.neg : tk.accent}
                height={8}
              />
              <View className="flex-row justify-between mt-2">
                <Text className="text-[12px] font-geist text-text3">
                  {Math.round(budgetUsed * 100)}% used
                </Text>
                <Text className="text-[12px] font-geist-medium text-pos">✓ On track</Text>
              </View>
            </Card>
          </Animated.View>

          {/* Top categories */}
          <Animated.View entering={FadeInRight.delay(200).duration(300)}>
            <SectionHeader
              title="Top Categories"
              action="See all"
              onAction={() => router.push('/(modals)/categories' as never)}
            />
            <Card padding={0}>
              {topCategories.map((cat, i) => (
                <View
                  key={cat.id}
                  className={`flex-row items-center p-[14px] ${i < topCategories.length - 1 ? 'border-b border-border' : ''}`}
                >
                  <CatChip
                    icon={cat.icon}
                    color={cat.color}
                    softColor={cat.softColor}
                    size={36}
                    radius={10}
                  />
                  <View className="flex-1 ml-[10px]">
                    <Text className="text-[14px] font-geist-semibold text-text mb-1">
                      {cat.name}
                    </Text>
                    <View className="h-1 bg-surface3 rounded-[2px]">
                      <View
                        className="h-1 rounded-[2px]"
                        style={{
                          width: `${Math.round(cat.pct * 100)}%`,
                          backgroundColor: cat.color,
                        }}
                      />
                    </View>
                  </View>
                  <Text className="text-[13px] font-geist-mono-semibold text-text ml-3">
                    {formatAmountShort(cat.spent, symbol)}
                  </Text>
                </View>
              ))}
            </Card>
          </Animated.View>

          {/* Recent activity */}
          <Animated.View entering={FadeInRight.delay(250).duration(300)}>
            <SectionHeader
              title="Recent Activity"
              action="See all"
              onAction={() => router.push('/(tabs)/wallet' as never)}
            />
            <Card padding={0}>
              {recentTxs.length === 0 ? (
                <View className="p-6 items-center">
                  <Text className="text-[14px] font-geist text-text3">No transactions yet</Text>
                </View>
              ) : (
                recentTxs.map((tx, i) => (
                  <TxRow
                    key={tx.id}
                    id={tx.id}
                    merchant={tx.merchant}
                    categoryName={tx.categoryName ?? 'Other'}
                    categoryIcon={tx.categoryIcon ?? 'MoreHorizontal'}
                    categoryColor={tx.categoryColor ?? '#999'}
                    categorySoftColor={tx.categorySoftColor ?? 'rgba(128,128,128,0.1)'}
                    amount={tx.amount}
                    type={tx.type}
                    time={tx.time}
                    isRecurring={tx.isRecurring}
                    showBorder={i < recentTxs.length - 1}
                  />
                ))
              )}
            </Card>
          </Animated.View>
        </View>
      </Screen>
      <TabBar />
    </View>
  );
}
