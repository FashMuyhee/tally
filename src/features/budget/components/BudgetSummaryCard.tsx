import { Text, View } from 'react-native';
import { Money } from '@/components/ui';
import { TABULAR } from '@/lib';
import { useAppStore } from '@/stores';
import { BudgetSpendBar } from './BudgetSpendBar';

interface Props {
  totalBudget: number;
  totalSpent: number;
}
export function BudgetSummaryCard({ totalBudget, totalSpent }: Props) {
  const hidden = useAppStore((s) => s.hideBalances);
  const remaining = totalBudget - totalSpent;
  const over = remaining < 0;
  const used = totalBudget > 0 ? totalSpent / totalBudget : 0;
  return (
    <View className="mb-6 px-1">
      <View className="flex-row justify-between items-center mb-3 gap-3">
        <Text className="text-[13px] font-geist-semibold text-text2">Category budgets</Text>
        <Text
          className={`text-[13px] font-geist-semibold ${over ? 'text-neg' : 'text-text'}`}
          style={TABULAR}
        >
          {hidden ? '••••' : <Money value={Math.abs(remaining)} short />} {over ? 'over' : 'left'}
        </Text>
      </View>
      <BudgetSpendBar value={used} tone={over ? 'over' : used >= 1 ? 'warning' : 'normal'} />
      <View className="flex-row justify-between mt-2 gap-3">
        <Text className="text-[12px] font-geist text-text3" style={TABULAR}>
          {hidden ? '••••' : <Money value={totalSpent} short />} used of{' '}
          {hidden ? '••••' : <Money value={totalBudget} short />}
        </Text>
        <Text className="text-[12px] font-geist text-text3" style={TABULAR}>
          {hidden ? '••' : Math.round(used * 100)}%
        </Text>
      </View>
    </View>
  );
}
