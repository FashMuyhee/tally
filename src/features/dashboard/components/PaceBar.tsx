import { format } from 'date-fns';
import { router } from 'expo-router';
import { ChevronRightIcon as ChevronRight } from 'lucide-nativewind';
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, { FadeInRight } from 'react-native-reanimated';
import { Card, Money, Progress } from '@/components/ui';
import { haptics, useTheme } from '@/lib';

interface Props {
  totalSpent: number;
  totalBudget: number;
  budgetUsed: number;
  monthElapsed: number;
  daysLeft: number;
  symbol: string;
}

/**
 * Spend measured against how much of the month has actually gone.
 *
 * A bare progress bar cannot answer "am I okay?" — 60% used is fine on the 20th
 * and alarming on the 5th. The marker is where the month is, so being behind it
 * is the whole message.
 *
 * Also the dashboard's route into /budget, which for a long time was the only
 * one in the app.
 */
export function PaceBar({
  totalSpent,
  totalBudget,
  budgetUsed,
  monthElapsed,
  daysLeft,
  symbol,
}: Props) {
  const { tk } = useTheme();
  const monthLabel = format(new Date(), 'MMMM');
  const hasBudget = totalBudget > 0;
  const isOver = budgetUsed > 1;
  const isOverPace = budgetUsed > monthElapsed;

  function open() {
    haptics.tap();
    router.push('/budget' as never);
  }

  if (!hasBudget) {
    return (
      <Animated.View entering={FadeInRight.delay(150).duration(300)}>
        <Pressable onPress={open} accessibilityRole="button">
          <Card padding={18}>
            <View className="flex-row items-center justify-between">
              <View className="flex-1 pr-3">
                <Text className="text-[15px] font-geist-semibold text-text mb-[2px]">
                  No budget for {monthLabel}
                </Text>
                <Text className="text-[12px] font-geist text-text3">
                  Set one to see what&rsquo;s safe to spend each day.
                </Text>
              </View>
              <ChevronRight size={16} className="text-text3" strokeWidth={2} />
            </View>
          </Card>
        </Pressable>
      </Animated.View>
    );
  }

  const barColor = isOver ? tk.neg : isOverPace ? tk.warn : tk.accent;

  return (
    <Animated.View entering={FadeInRight.delay(150).duration(300)}>
      <Pressable
        onPress={open}
        accessibilityRole="button"
        accessibilityLabel={`${monthLabel} budget, ${Math.round(budgetUsed * 100)} percent used, ${daysLeft} days left`}
      >
        <Card padding={18}>
          <View className="flex-row items-center justify-between mb-[10px]">
            <Text className="text-[12px] font-geist-medium text-text2">
              <Money value={totalSpent} symbol={symbol} short /> of{' '}
              <Money value={totalBudget} symbol={symbol} short />
            </Text>
            <View className="flex-row items-center gap-1">
              <Text className="text-[12px] font-geist text-text3">{daysLeft}d left</Text>
              <ChevronRight size={12} className="text-text3" strokeWidth={2} />
            </View>
          </View>

          <View>
            <Progress value={budgetUsed} color={barColor} height={8} />
            {/* Where the month has got to. Clamped off the very edges so the
                marker stays visible on the 1st and the 31st. */}
            <View
              pointerEvents="none"
              className="absolute -top-[3px] w-[2px] h-[14px] rounded-full bg-text3"
              style={{ left: `${Math.min(Math.max(monthElapsed, 0.02), 0.98) * 100}%` }}
            />
          </View>

          <View className="flex-row items-center justify-between mt-[10px]">
            <Text className="text-[11px] font-geist text-text3">
              Today is {Math.round(monthElapsed * 100)}% through {monthLabel}
            </Text>
            <Text
              className={`text-[11px] font-geist-semibold ${
                isOver ? 'text-neg' : isOverPace ? 'text-warn' : 'text-pos'
              }`}
            >
              {isOver ? 'Over budget' : isOverPace ? 'Over pace' : 'On track'}
            </Text>
          </View>
        </Card>
      </Pressable>
    </Animated.View>
  );
}
