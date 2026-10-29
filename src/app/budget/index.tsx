import { format, parseISO } from 'date-fns';
import { router } from 'expo-router';
import { PlusIcon as Plus } from 'lucide-nativewind';
import { Pressable, Text, View } from 'react-native';
import { Screen } from '@/components/layout';
import { ModalHeader, MonthSelector } from '@/components/ui';
import {
  BudgetEmptyState,
  BudgetMoneyCard,
  BudgetRowList,
  BudgetSummaryCard,
  BudgetsSkeleton,
} from '@/features/budget/components';
import { useBudgetList } from '@/features/budget/hooks';
import { haptics } from '@/lib';

export default function BudgetList() {
  const {
    budgetsWithSpend,
    totalBudget,
    totalSpent,
    loading,
    currentMonth,
    setCurrentMonth,
    assignedIncome,
    assignedSpent,
    earlyIncome,
    earlySpent,
  } = useBudgetList();
  const todayMonth = format(new Date(), 'yyyy-MM');
  const monthDate = parseISO(`${currentMonth}-01`);
  const monthLabel = format(monthDate, 'MMMM');
  const future = currentMonth > todayMonth;
  const past = currentMonth < todayMonth;
  const unbudgeted = Math.max(0, assignedSpent - totalSpent);
  function addBudget() {
    haptics.tap();
    router.push(`/budget/add?month=${currentMonth}` as never);
  }
  return (
    <Screen scroll padBottom={40}>
      <ModalHeader right={{ label: 'New budget', icon: Plus, onPress: addBudget }} />
      <View className="px-5">
        <Text className="text-[28px] font-geist-bold text-text tracking-[-0.8px]">Budgets</Text>
        <Text className="text-[13px] font-geist text-text3 mt-1 mb-5">
          Give each month its own plan.
        </Text>
        <MonthSelector value={currentMonth} onChange={setCurrentMonth} />
        <View className="flex-row items-center justify-between mb-5 min-h-9">
          <View
            className={`px-3 py-[6px] rounded-full ${future ? 'bg-accent-soft' : 'bg-surface2'}`}
          >
            <Text
              className={`text-[11px] font-geist-semibold ${future ? 'text-accent' : 'text-text2'}`}
            >
              {future ? 'Planning ahead' : past ? 'Month in review' : 'This month'}
            </Text>
          </View>
          {currentMonth !== todayMonth && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Return to this month"
              onPress={() => {
                haptics.select();
                setCurrentMonth(todayMonth);
              }}
              className="min-h-9 justify-center px-2 active:opacity-70"
            >
              <Text className="text-[12px] font-geist-medium text-text2">
                Back to {format(new Date(), 'MMMM')}
              </Text>
            </Pressable>
          )}
        </View>
        {loading ? (
          <BudgetsSkeleton />
        ) : (
          <>
            <BudgetMoneyCard
              monthLabel={monthLabel}
              income={assignedIncome}
              spent={assignedSpent}
              earlyIncome={earlyIncome}
              earlySpent={earlySpent}
            />
            {totalBudget > 0 && (
              <BudgetSummaryCard
                key={`summary-${currentMonth}`}
                totalBudget={totalBudget}
                totalSpent={totalSpent}
              />
            )}
            <View className="flex-row items-center justify-between mb-3 px-1">
              <Text className="text-[11px] font-geist-semibold uppercase tracking-[0.8px] text-text3">
                Your categories
              </Text>
              <Text className="text-[12px] font-geist text-text3">
                {budgetsWithSpend.length} {budgetsWithSpend.length === 1 ? 'budget' : 'budgets'}
              </Text>
            </View>
            {budgetsWithSpend.length === 0 ? (
              <BudgetEmptyState monthLabel={format(monthDate, 'MMMM yyyy')} month={currentMonth} />
            ) : (
              <BudgetRowList key={`categories-${currentMonth}`} budgets={budgetsWithSpend} />
            )}
            {unbudgeted > 0 && (
              <Text className="text-[12px] font-geist text-text3 leading-[18px] mt-3 px-1">
                Some spending is in categories without a budget. It is included in the money above,
                but not in category-budget progress.
              </Text>
            )}
            <Text className="text-[12px] font-geist text-text3 leading-[18px] mt-5 px-1">
              {future
                ? `Ready to start ${monthLabel} early? Choose ${monthLabel} as the budget month when you add income or an expense.`
                : 'Totals follow each transaction’s budget month. Activity keeps the actual date.'}
            </Text>
          </>
        )}
      </View>
    </Screen>
  );
}
