import { ChevronRightIcon as ChevronRight } from 'lucide-nativewind';
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Money, Progress } from '@/components/ui';
import { debtSettledOn, formatDate, haptics, useTheme, pushOnce } from '@/lib';
import type { DebtRow } from '../hooks/useDebtList';

type Props = {
  debt: DebtRow;
  symbol: string;
  showBorder: boolean;
};

/** Initials for the avatar disc — a person, not a category. */
function initials(name: string): string {
  const parts = name.trim().split(/\s+/).slice(0, 2);
  return parts.map((p) => p[0]?.toUpperCase() ?? '').join('') || '?';
}

function settledLabel(debt: DebtRow): string {
  const on = debtSettledOn(debt);
  return on ? `Settled ${formatDate(on)}` : 'Settled';
}

export function DebtRowItem({ debt, symbol, showBorder }: Props) {
  const { tk } = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${debt.personName}, ${debt.outstanding} outstanding`}
      onPress={() => {
        haptics.tap();
        pushOnce(`/debts/${debt.id}` as never);
      }}
      className={`px-4 py-3 active:bg-surface2 ${showBorder ? 'border-b border-border' : ''}`}
    >
      <View className="flex-row items-center">
        <View className="w-10 h-10 rounded-full bg-surface2 items-center justify-center">
          <Text className="text-[13px] font-geist-semibold text-text2">
            {initials(debt.personName)}
          </Text>
        </View>

        <View className="flex-1 ml-3">
          <Text className="text-[15px] font-geist-semibold text-text" numberOfLines={1}>
            {debt.personName}
          </Text>
          <Text
            className={`text-[12px] font-geist mt-[1px] ${debt.overdue ? 'text-neg' : 'text-text3'}`}
          >
            {debt.isSettled
              ? settledLabel(debt)
              : debt.dueDate
                ? `${debt.overdue ? 'Overdue · ' : 'Due '}${formatDate(debt.dueDate)}`
                : 'No date agreed'}
            {debt.paid > 0 && !debt.isSettled && (
              <>
                {' · '}
                <Money value={debt.paid} symbol={symbol} short /> back
              </>
            )}
          </Text>
        </View>

        <View className="flex-row items-center gap-1">
          <Text
            className={`text-[15px] font-geist-mono-semibold tracking-[-0.5px] ${
              debt.isSettled ? 'text-text3' : 'text-text'
            }`}
          >
            <Money value={debt.isSettled ? debt.amount : debt.outstanding} symbol={symbol} />
          </Text>
          <ChevronRight size={14} className="text-text3" strokeWidth={2} />
        </View>
      </View>

      {/* Only worth a bar once something has actually come back. */}
      {debt.paid > 0 && !debt.isSettled && (
        <View className="mt-[10px] ml-[52px]">
          <Progress value={debt.progress} color={tk.accent} height={4} radius={2} />
        </View>
      )}
    </Pressable>
  );
}
