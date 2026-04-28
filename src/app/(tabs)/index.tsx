import { router } from 'expo-router';
import { Bell, ChevronRight, Eye } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, { FadeInDown, FadeInRight } from 'react-native-reanimated';
import { Screen } from '../../components/layout/Screen';
import { TabBar } from '../../components/layout/TabBar';
import { Card } from '../../components/ui/Card';
import { CatChip } from '../../components/ui/CatChip';
import { Progress } from '../../components/ui/Progress';
import { SectionHeader } from '../../components/ui/SectionHeader';
import { TxRow } from '../../components/ui/TxRow';
import { getTransactions, TransactionWithCategory } from '../../db/queries/transactions';
import { getBudgets, BudgetWithCategory } from '../../db/queries/budgets';
import { formatAmount, formatAmountShort, getGreeting } from '../../lib/format';
import { useTheme } from '../../lib/theme';
import { SAMPLE } from '../../lib/tokens';
import { useAppStore } from '../../stores/useAppStore';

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
    <View style={{ flex: 1, backgroundColor: tk.bg }}>
      <Screen scroll padBottom={120}>
        {/* Top bar */}
        <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 8, paddingBottom: 16 }}>
          <View
            style={{
              width: 40,
              height: 40,
              borderRadius: 14,
              backgroundColor: tk.surface3,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text style={{ fontSize: 16, fontFamily: 'Geist-Bold', color: tk.text }}>{initial}</Text>
          </View>
          <View style={{ flex: 1, marginLeft: 10 }}>
            <Text style={{ fontSize: 12, fontFamily: 'Geist-Regular', color: tk.text3 }}>{getGreeting()}</Text>
            <Text style={{ fontSize: 15, fontFamily: 'Geist-SemiBold', color: tk.text }}>{name}</Text>
          </View>
          <Pressable
            onPress={() => router.push('/(modals)/notifications' as never)}
            style={{
              width: 40,
              height: 40,
              borderRadius: 20,
              borderWidth: 1,
              borderColor: tk.border,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Bell size={18} color={tk.text2} strokeWidth={2} />
            <View
              style={{
                position: 'absolute',
                top: 8,
                right: 8,
                width: 7,
                height: 7,
                borderRadius: 4,
                backgroundColor: tk.accent,
              }}
            />
          </Pressable>
        </View>

        <View style={{ paddingHorizontal: 16, gap: 16 }}>
          {/* Hero balance card */}
          <Animated.View entering={FadeInDown.delay(100).duration(300)}>
            <View
              style={{
                borderRadius: 28,
                backgroundColor: tk.text,
                padding: 24,
                overflow: 'hidden',
              }}
            >
              {/* Decorative rings */}
              {[200, 160, 120].map((size, i) => (
                <View
                  key={i}
                  style={{
                    position: 'absolute',
                    right: -size / 3,
                    top: -size / 3,
                    width: size,
                    height: size,
                    borderRadius: size / 2,
                    borderWidth: 1,
                    borderColor: 'rgba(255,255,255,0.08)',
                  }}
                />
              ))}

              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
                <Text style={{ fontSize: 11, fontFamily: 'Geist-SemiBold', letterSpacing: 1, color: 'rgba(245,244,239,0.5)', textTransform: 'uppercase' }}>
                  Total Balance
                </Text>
                <Eye size={14} color="rgba(245,244,239,0.4)" strokeWidth={2} style={{ marginLeft: 6 }} />
              </View>
              <Text style={{ fontSize: 44, fontFamily: 'GeistMono-Bold', color: tk.bg, letterSpacing: -2, marginBottom: 20 }}>
                {symbol}{totalBalance.toLocaleString('en-NG')}
              </Text>
              <View style={{ flexDirection: 'row', gap: 20 }}>
                {[
                  { label: 'Income', amount: totalIncome, color: tk.pos },
                  { label: 'Spent', amount: totalSpent, color: tk.neg },
                  { label: 'Saved', amount: saved, color: 'rgba(245,244,239,0.7)' },
                ].map((item) => (
                  <View key={item.label}>
                    <Text style={{ fontSize: 10, fontFamily: 'Geist-Medium', color: 'rgba(245,244,239,0.4)', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 2 }}>
                      {item.label}
                    </Text>
                    <Text style={{ fontSize: 14, fontFamily: 'GeistMono-SemiBold', color: item.color, letterSpacing: -0.5 }}>
                      {formatAmountShort(item.amount, symbol)}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          </Animated.View>

          {/* Budget progress card */}
          <Animated.View entering={FadeInRight.delay(150).duration(300)}>
            <Card padding={20}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <Text style={{ fontSize: 11, fontFamily: 'Geist-SemiBold', letterSpacing: 0.8, color: tk.text3, textTransform: 'uppercase' }}>
                  April Budget
                </Text>
                <Text style={{ fontSize: 12, fontFamily: 'Geist-Regular', color: tk.text3 }}>3 days left</Text>
              </View>
              <Text style={{ fontSize: 28, fontFamily: 'GeistMono-Bold', color: tk.text, letterSpacing: -1.5, marginBottom: 4 }}>
                {formatAmountShort(budgetRemaining, symbol)}
              </Text>
              <Text style={{ fontSize: 13, fontFamily: 'Geist-Regular', color: tk.text3, marginBottom: 12 }}>
                of {formatAmountShort(totalBudget, symbol)} left
              </Text>
              <Progress value={budgetUsed} color={budgetUsed > 0.9 ? tk.neg : tk.accent} height={8} />
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 }}>
                <Text style={{ fontSize: 12, fontFamily: 'Geist-Regular', color: tk.text3 }}>
                  {Math.round(budgetUsed * 100)}% used
                </Text>
                <Text style={{ fontSize: 12, fontFamily: 'Geist-Medium', color: tk.pos }}>
                  ✓ On track
                </Text>
              </View>
            </Card>
          </Animated.View>

          {/* Top categories */}
          <Animated.View entering={FadeInRight.delay(200).duration(300)}>
            <SectionHeader title="Top Categories" action="See all" onAction={() => router.push('/(modals)/categories' as never)} />
            <Card padding={0}>
              {topCategories.map((cat, i) => (
                <View
                  key={cat.id}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    padding: 14,
                    borderBottomWidth: i < topCategories.length - 1 ? 1 : 0,
                    borderBottomColor: tk.border,
                  }}
                >
                  <CatChip icon={cat.icon} color={cat.color} softColor={cat.softColor} size={36} radius={10} />
                  <View style={{ flex: 1, marginLeft: 10 }}>
                    <Text style={{ fontSize: 14, fontFamily: 'Geist-SemiBold', color: tk.text, marginBottom: 4 }}>{cat.name}</Text>
                    <View style={{ height: 4, backgroundColor: tk.surface3, borderRadius: 2 }}>
                      <View style={{ height: 4, width: `${Math.round(cat.pct * 100)}%`, backgroundColor: cat.color, borderRadius: 2 }} />
                    </View>
                  </View>
                  <Text style={{ fontSize: 13, fontFamily: 'GeistMono-SemiBold', color: tk.text, marginLeft: 12 }}>
                    {formatAmountShort(cat.spent, symbol)}
                  </Text>
                </View>
              ))}
            </Card>
          </Animated.View>

          {/* Recent activity */}
          <Animated.View entering={FadeInRight.delay(250).duration(300)}>
            <SectionHeader title="Recent Activity" action="See all" onAction={() => router.push('/(tabs)/wallet' as never)} />
            <Card padding={0}>
              {recentTxs.length === 0 ? (
                <View style={{ padding: 24, alignItems: 'center' }}>
                  <Text style={{ fontSize: 14, fontFamily: 'Geist-Regular', color: tk.text3 }}>No transactions yet</Text>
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
