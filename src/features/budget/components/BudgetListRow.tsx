import { router } from 'expo-router';
import { ChevronRightIcon } from 'lucide-nativewind';
import { Pressable, Text, View } from 'react-native';
import { CatChip, Money } from '@/components/ui';
import { haptics, TABULAR } from '@/lib';
import { useAppStore } from '@/stores';
import type { BudgetWithSpend } from '@/features/budget/hooks';
import { BudgetSpendBar } from './BudgetSpendBar';

interface Props {
  budget: BudgetWithSpend;
  showBorder: boolean;
}
export function BudgetListRow({ budget: b, showBorder }: Props) {
  const hidden = useAppStore((s) => s.hideBalances);
  const tone = b.isOverBudget ? 'over' : b.isWarning ? 'warning' : 'normal';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint="Opens this category budget"
      onPress={() => {
        haptics.tap();
        router.push(`/budget/${b.id}` as never);
      }}
      className={`px-4 py-4 active:bg-surface2 ${showBorder ? 'border-b border-border' : ''}`}
    >
      <View className="flex-row items-center gap-3 mb-3">
        <CatChip
          icon={b.categoryIcon ?? 'MoreHorizontal'}
          color={b.categoryColor ?? '#999'}
          softColor={b.categorySoftColor ?? 'rgba(128,128,128,0.1)'}
          size={38}
          radius={12}
        />
        <View className="flex-1">
          <Text className="text-[14px] font-geist-semibold text-text" numberOfLines={1}>
            {b.categoryName ?? 'Uncategorised'}
          </Text>
          <Text className="text-[12px] font-geist text-text3 mt-1" style={TABULAR}>
            {hidden ? '••••' : <Money value={b.spent} short />} of{' '}
            {hidden ? '••••' : <Money value={b.limit} short />}
          </Text>
        </View>
        <View className="items-end">
          <Text
            className={`text-[14px] font-geist-semibold ${b.isOverBudget ? 'text-neg' : 'text-text'}`}
            style={TABULAR}
          >
            {hidden ? '••••' : <Money value={Math.abs(b.remaining)} short />}
          </Text>
          <Text
            className={`text-[11px] font-geist mt-1 ${b.isOverBudget ? 'text-neg' : b.remaining === 0 ? 'text-warn' : 'text-text3'}`}
          >
            {b.isOverBudget ? 'over budget' : b.remaining === 0 ? 'fully used' : 'left to spend'}
          </Text>
        </View>
        <ChevronRightIcon size={14} className="text-text3" />
      </View>
      <BudgetSpendBar value={b.pct} tone={tone} />
      {b.rollover > 0 && (
        <Text className="text-[11px] font-geist text-text3 mt-2" style={TABULAR}>
          Includes {hidden ? '••••' : <Money value={b.rollover} short />} rolled over
        </Text>
      )}
    </Pressable>
  );
}
