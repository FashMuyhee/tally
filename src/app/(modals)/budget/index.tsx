import { router } from 'expo-router';
import { ArrowLeftIcon as ArrowLeft, PlusIcon as Plus } from 'lucide-nativewind';
import React from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { Screen } from '@/components/layout';
import { Card, Progress } from '@/components/ui';
import { CatChip } from '@/components/ui';
import { useBudgetList } from '@/features/budget/hooks';
import { formatAmountShort, haptics, useTheme } from '@/lib';

export default function BudgetList() {
  const { tk } = useTheme();
  const { budgetsWithSpend, totalBudget, totalSpent, loading, currentMonth } = useBudgetList();

  const [year, month] = currentMonth.split('-');
  const monthLabel = new Date(Number(year), Number(month) - 1).toLocaleString('en', { month: 'long', year: 'numeric' });
  const overallPct = totalBudget > 0 ? Math.min(totalSpent / totalBudget, 1) : 0;

  return (
    <Screen scroll padBottom={40} noTopEdgeAndroid>
      {/* Header */}
      <View className="flex-row items-center px-5 pt-2 pb-4">
        <Pressable
          onPress={() => { haptics.tap(); router.back(); }}
          className="w-10 h-10 rounded-[10px] bg-surface2 items-center justify-center"
        >
          <ArrowLeft size={20} className="text-text" strokeWidth={2} />
        </Pressable>
        <View className="flex-1" />
        <Pressable
          onPress={() => { haptics.tap(); router.push('/(modals)/budget/add' as never); }}
          className="flex-row items-center gap-[6px] px-[14px] py-[7px] bg-surface2 rounded-[10px]"
        >
          <Plus size={14} className="text-text" strokeWidth={2.5} />
          <Text className="text-[13px] font-geist-semibold text-text">New</Text>
        </Pressable>
      </View>

      <View className="px-5">
        <Text className="text-[28px] font-geist-bold text-text tracking-[-0.8px] mb-1">Budgets</Text>
        <Text className="text-[13px] font-geist text-text3 mb-5">{monthLabel}</Text>

        {/* Overall summary card */}
        {totalBudget > 0 && (
          <Card padding={20} className="mb-5">
            <View className="flex-row justify-between items-center mb-3">
              <Text className="text-[11px] font-geist-semibold text-text3 uppercase tracking-[0.8px]">
                Overall
              </Text>
              <Text className="text-[12px] font-geist-mono text-text3">
                {formatAmountShort(totalSpent)} of {formatAmountShort(totalBudget)}
              </Text>
            </View>
            <Progress
              value={overallPct}
              color={overallPct > 0.9 ? tk.neg : tk.accent}
              height={8}
            />
            <Text className="text-[12px] font-geist text-text3 mt-2">
              {Math.round(overallPct * 100)}% used · {formatAmountShort(totalBudget - totalSpent)} remaining
            </Text>
          </Card>
        )}

        {loading ? (
          <View className="pt-16 items-center">
            <ActivityIndicator color={tk.accent} />
          </View>
        ) : budgetsWithSpend.length === 0 ? (
          <View className="pt-16 items-center gap-3">
            <Text className="text-[15px] font-geist text-text3">No budgets for {monthLabel}</Text>
            <Pressable
              onPress={() => router.push('/(modals)/budget/add' as never)}
              className="px-5 py-3 bg-text rounded-2xl"
            >
              <Text className="text-[14px] font-geist-semibold text-bg">Create a budget</Text>
            </Pressable>
          </View>
        ) : (
          <View className="bg-surface rounded-[20px] border border-border overflow-hidden">
            {budgetsWithSpend.map((b, i) => {
              const statusColor = b.isOverBudget ? tk.neg : b.isWarning ? tk.warn : tk.accent;
              return (
                <Pressable
                  key={b.id}
                  onPress={() => { haptics.tap(); router.push(`/(modals)/budget/${b.id}` as never); }}
                  className={`px-[14px] py-[14px] active:bg-surface2 ${i < budgetsWithSpend.length - 1 ? 'border-b border-border' : ''}`}
                >
                  <View className="flex-row items-center gap-[10px] mb-3">
                    <CatChip
                      icon={b.categoryIcon ?? 'MoreHorizontal'}
                      color={b.categoryColor ?? '#999'}
                      softColor={b.categorySoftColor ?? 'rgba(128,128,128,0.1)'}
                      size={36}
                      radius={10}
                    />
                    <View className="flex-1">
                      <Text className="text-[14px] font-geist-semibold text-text">{b.categoryName}</Text>
                      <Text className="text-[12px] font-geist text-text3">
                        {formatAmountShort(b.spent)} of {formatAmountShort(b.amount)}
                      </Text>
                    </View>
                    <Text
                      className="text-[13px] font-geist-mono-semibold"
                      style={{ color: b.isOverBudget ? tk.neg : tk.text2 }}
                    >
                      {b.isOverBudget ? 'Over' : `${Math.round(b.pct * 100)}%`}
                    </Text>
                  </View>
                  <Progress value={b.pct} color={statusColor} height={5} />
                </Pressable>
              );
            })}
          </View>
        )}
      </View>
    </Screen>
  );
}
