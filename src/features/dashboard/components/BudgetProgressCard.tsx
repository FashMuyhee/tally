import { format } from 'date-fns';
import { router } from 'expo-router';
import { ChevronRightIcon as ChevronRight } from 'lucide-nativewind';
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, { FadeInRight } from 'react-native-reanimated';
import { Card, Money, Progress } from '@/components/ui';
import { haptics, useTheme } from '@/lib';

type Props = {
  budgetRemaining: number;
  totalBudget: number;
  budgetUsed: number;
  symbol: string;
};

export function BudgetProgressCard({ budgetRemaining, totalBudget, budgetUsed, symbol }: Props) {
  const { tk } = useTheme();
  const now = new Date();
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const daysLeft = daysInMonth - now.getDate();
  const monthLabel = format(now, 'MMMM');
  const isOnTrack = budgetUsed <= now.getDate() / daysInMonth + 0.05;
  const hasBudget = totalBudget > 0;

  return (
    <Animated.View entering={FadeInRight.delay(150).duration(300)}>
      <Pressable
        onPress={() => {
          haptics.tap();
          router.push('/budget' as never);
        }}
      >
        <Card padding={20}>
          <View className="flex-row justify-between items-center mb-3">
            <Text className="text-[11px] font-geist-semibold tracking-[0.8px] text-text3 uppercase">
              {monthLabel} Budget
            </Text>
            <View className="flex-row items-center gap-1">
              <Text className="text-[12px] font-geist text-text3">{daysLeft}d left</Text>
              <ChevronRight size={12} className="text-text3" strokeWidth={2} />
            </View>
          </View>
          {hasBudget ? (
            <>
              <Text className="text-[28px] font-geist-mono-bold text-text tracking-[-1.5px] mb-1">
                <Money value={budgetRemaining} symbol={symbol} short />
              </Text>
              <Text className="text-[13px] font-geist text-text3 mb-3">
                of <Money value={totalBudget} symbol={symbol} short /> remaining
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
                <Text
                  className={`text-[12px] font-geist-medium ${isOnTrack ? 'text-pos' : 'text-warn'}`}
                >
                  {isOnTrack ? '✓ On track' : '⚠ Over pace'}
                </Text>
              </View>
            </>
          ) : (
            <>
              <Text className="text-[17px] font-geist-semibold text-text mb-1">
                No budget set for {monthLabel}
              </Text>
              <Text className="text-[13px] font-geist text-text3">
                Set one to track what's left as you spend.
              </Text>
            </>
          )}
        </Card>
      </Pressable>
    </Animated.View>
  );
}
