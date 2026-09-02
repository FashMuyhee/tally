import { router } from 'expo-router';
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { CatChip, Money, Progress } from '@/components/ui';
import { haptics, useTheme } from '@/lib';
import type { BudgetWithSpend } from '@/features/budget/hooks/useBudgetList';

interface Props {
  budget: BudgetWithSpend;
  showBorder: boolean;
}

/** Single row in the budget list screen. */
export function BudgetListRow({ budget: b, showBorder }: Props) {
  const { tk } = useTheme();
  const statusColor = b.isOverBudget ? tk.neg : b.isWarning ? tk.warn : tk.accent;

  return (
    <Pressable
      onPress={() => {
        haptics.tap();
        router.push(`/budget/${b.id}` as never);
      }}
      className={`px-[14px] py-[14px] active:bg-surface2 ${showBorder ? 'border-b border-border' : ''}`}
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
            <Money value={b.spent} short /> of <Money value={b.limit} short />
            {b.rollover > 0 ? (
              <Text className="text-pos">
                {'  ·  +'}
                <Money value={b.rollover} short /> rolled over
              </Text>
            ) : null}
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
}
