import { PencilIcon as Pencil, PlusIcon as Plus } from 'lucide-nativewind';
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Card, Money, Progress } from '@/components/ui';
import { useTheme } from '@/lib';

interface Props {
  monthLabel: string;
  hasBudget: boolean;
  /** Effective limit for the month, or null when none is set. */
  limit: number | null;
  spent: number;
  rollover: number;
  pct: number;
  /** The figure came from the category's own `budgetAmount`, not a budget doc. */
  isFallback: boolean;
  color: string;
  onEdit: () => void;
}

/**
 * This month's budget for the category, edited in place.
 *
 * Three states: tracked (a budget document exists), untracked (the category
 * carries an amount but nothing is measuring it this month), and unset.
 */
export function CategoryBudgetCard({
  monthLabel,
  hasBudget,
  limit,
  spent,
  rollover,
  pct,
  isFallback,
  color,
  onEdit,
}: Props) {
  const { tk } = useTheme();

  if (!hasBudget) {
    return (
      <Card padding={20}>
        <Text className="text-[11px] font-geist-semibold text-text3 uppercase tracking-[0.8px] mb-2">
          {monthLabel} Budget
        </Text>
        <Text className="text-[15px] font-geist-semibold text-text mb-1">
          {isFallback ? 'Not tracked this month' : 'No budget set'}
        </Text>
        <Text className="text-[13px] font-geist text-text3 mb-4">
          {isFallback ? (
            <>
              This category is set up for <Money value={limit ?? 0} short />, but nothing is
              measuring it yet.
            </>
          ) : (
            'Set one to see what’s left as you spend.'
          )}
        </Text>
        <Pressable
          accessibilityRole="button"
          onPress={onEdit}
          className="h-11 rounded-[14px] bg-text items-center justify-center flex-row gap-1.5 active:opacity-80"
        >
          <Plus size={15} color={tk.bg} strokeWidth={2.5} />
          <Text className="text-[14px] font-geist-semibold text-bg">Set a budget</Text>
        </Pressable>
      </Card>
    );
  }

  const remaining = (limit ?? 0) - spent;
  const isOver = remaining < 0;

  return (
    <Card padding={20}>
      <View className="flex-row justify-between items-center mb-3">
        <Text className="text-[11px] font-geist-semibold text-text3 uppercase tracking-[0.8px]">
          {monthLabel} Budget
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Adjust budget"
          onPress={onEdit}
          className="flex-row items-center gap-1 px-2 py-1 -mr-2 rounded-lg active:bg-surface2"
        >
          <Pencil size={12} className="text-text2" strokeWidth={2} />
          <Text className="text-[12px] font-geist-medium text-text2">Adjust</Text>
        </Pressable>
      </View>

      <Text className="text-[28px] font-geist-mono-bold text-text tracking-[-1.5px] mb-1">
        <Money value={Math.abs(remaining)} short />
      </Text>
      <Text className="text-[13px] font-geist text-text3 mb-3">
        {isOver ? 'over ' : 'left of '}
        <Money value={limit ?? 0} short />
        {rollover > 0 && (
          <>
            {' · incl. '}
            <Money value={rollover} short /> rolled over
          </>
        )}
      </Text>

      <Progress value={pct} color={isOver ? tk.neg : color} height={8} />

      <View className="flex-row justify-between mt-2">
        <Text className="text-[12px] font-geist text-text3">
          <Money value={spent} short /> spent
        </Text>
        <Text className={`text-[12px] font-geist-medium ${isOver ? 'text-neg' : 'text-text3'}`}>
          {Math.round(pct * 100)}% used
        </Text>
      </View>
    </Card>
  );
}
