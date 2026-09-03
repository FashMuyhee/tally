import { EyeIcon as Eye, EyeOffIcon as EyeOff } from 'lucide-nativewind';
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Money } from '@/components/ui';
import { haptics, useTheme } from '@/lib';
import { useAppStore } from '@/stores';

/**
 * Which figure the hero is showing. Only one is on screen at a time — the
 * card used to carry a balance, an income, a spend and a savings figure at
 * once, and nothing told the eye which of them to act on.
 */
type Mode = 'daily' | 'month' | 'spent' | 'balance';

interface Props {
  safeToSpend: number;
  budgetRemaining: number;
  totalSpent: number;
  totalBalance: number;
  totalBudget: number;
  daysLeft: number;
  currencySymbol?: string;
}

const MASK = '••••••';

export function SpendHero({
  safeToSpend,
  budgetRemaining,
  totalSpent,
  totalBalance,
  totalBudget,
  daysLeft,
  currencySymbol = '₦',
}: Props) {
  const hideBalances = useAppStore((s) => s.hideBalances);
  const setHideBalances = useAppStore((s) => s.setHideBalances);
  const { isDark } = useTheme();

  const hasBudget = totalBudget > 0;
  const isOverspent = hasBudget && budgetRemaining < 0;

  // Without a budget there is no allowance to divide up, so the honest lead is
  // what has gone out. Offering "safe to spend" against nothing would be a
  // number the app invented.
  const modes: Mode[] = hasBudget ? ['daily', 'month', 'balance'] : ['spent', 'balance'];
  const [index, setIndex] = useState(0);
  const mode = modes[index % modes.length];

  // The card inverts against the app — dark surface in light mode, white in
  // dark — so anything drawn on it takes its colour from the theme rather than
  // a `dark:` class, which does not reach an icon's colour and does not survive
  // the opacity shorthand on a bare black/white background.
  const dimColor = isDark ? 'rgba(20,20,19,0.45)' : 'rgba(255,255,255,0.5)';
  const dotColor = isDark
    ? { active: 'rgba(20,20,19,0.5)', inactive: 'rgba(20,20,19,0.16)' }
    : { active: 'rgba(255,255,255,0.75)', inactive: 'rgba(255,255,255,0.25)' };

  const view = {
    daily: {
      label: isOverspent ? 'Over budget' : 'Safe to spend today',
      value: isOverspent ? Math.abs(budgetRemaining) : safeToSpend,
      caption: isOverspent
        ? `${daysLeft} ${daysLeft === 1 ? 'day' : 'days'} still to go`
        : `${daysLeft} ${daysLeft === 1 ? 'day' : 'days'} left this month`,
    },
    month: {
      label: isOverspent ? 'Over this month' : 'Left this month',
      value: Math.abs(budgetRemaining),
      caption: 'of ',
    },
    spent: { label: 'Spent this month', value: totalSpent, caption: 'No budget set yet' },
    balance: { label: 'Total balance', value: totalBalance, caption: 'Income minus spending' },
  }[mode];

  function cycle() {
    haptics.tap();
    setIndex((i) => i + 1);
  }

  return (
    <Animated.View entering={FadeInDown.delay(100).duration(300)}>
      <Pressable onPress={cycle} accessibilityRole="button" accessibilityLabel={view.label}>
        <View className="rounded-[28px] bg-text dark:bg-white p-6 overflow-hidden">
          {[200, 160, 120].map((size, i) => (
            <View
              key={i}
              className="absolute border border-accent-soft"
              style={{
                right: -size / 3,
                top: -size / 3,
                width: size,
                height: size,
                borderRadius: size / 2,
              }}
            />
          ))}

          <View className="flex-row items-center justify-between mb-[6px]">
            <View className="flex-row items-center">
              <Text className="text-[11px] font-geist-semibold tracking-[1px] text-white/50 dark:text-gray-800 uppercase">
                {view.label}
              </Text>
              <Pressable
                hitSlop={10}
                accessibilityRole="button"
                accessibilityLabel={hideBalances ? 'Show amounts' : 'Hide amounts'}
                onPress={() => {
                  haptics.tap();
                  setHideBalances(!hideBalances);
                }}
              >
                {hideBalances ? (
                  <EyeOff size={15} color={dimColor} strokeWidth={2.25} style={{ marginLeft: 6 }} />
                ) : (
                  <Eye size={15} color={dimColor} strokeWidth={2.25} style={{ marginLeft: 6 }} />
                )}
              </Pressable>
            </View>

            {/* The other figures are stacked, not gone. The dots sit with the
                label because the label is what a tap changes. */}
            <View className="flex-row gap-[5px]">
              {modes.map((m, i) => (
                <View
                  key={m}
                  className="w-[6px] h-[6px] rounded-full"
                  style={{
                    backgroundColor:
                      i === index % modes.length ? dotColor.active : dotColor.inactive,
                  }}
                />
              ))}
            </View>
          </View>

          <Text
            className={`text-[44px] font-geist-mono-bold tracking-[-2px] mb-2 ${
              isOverspent && mode !== 'balance' ? 'text-neg' : 'text-white dark:text-black'
            }`}
          >
            {hideBalances ? MASK : <Money value={view.value} symbol={currencySymbol} />}
          </Text>

          <Text className="text-[12px] font-geist text-white/45 dark:text-gray-700">
            {mode === 'month' ? (
              <>
                of <Money value={totalBudget} symbol={currencySymbol} short /> budgeted
              </>
            ) : (
              view.caption
            )}
          </Text>
        </View>
      </Pressable>
    </Animated.View>
  );
}
