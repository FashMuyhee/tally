import React from 'react';
import { View, Text, Pressable } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { haptics, useTheme } from '@/lib';
import { EyeIcon as Eye, EyeOffIcon as EyeOff } from 'lucide-nativewind';
import { useAppStore } from '@/stores';
import { Money } from '@/components/ui';

interface BalanceCardProps {
  balance: number;
  income: number;
  spent: number;
  saved: number;
  currencySymbol?: string;
}

export function BalanceCard({
  balance,
  income,
  spent,
  saved,
  currencySymbol = '₦',
}: BalanceCardProps) {
  const hideBalances = useAppStore((s) => s.hideBalances);
  const setHideBalances = useAppStore((s) => s.setHideBalances);
  const { isDark } = useTheme();

  const mask = '••••••';
  // The card inverts against the app (dark surface in light mode, white in dark),
  // and the dark: class variant does not reach the icon's colour, so the toggle
  // was drawn white-on-white in dark mode and all but disappeared.
  const eyeColor = isDark ? 'rgba(20,20,19,0.45)' : 'rgba(255,255,255,0.5)';

  function toggleHide() {
    haptics.tap();
    setHideBalances(!hideBalances);
  }

  return (
    <Animated.View entering={FadeInDown.delay(100).duration(300)}>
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

        <Pressable className="flex-row items-center mb-[6px]" onPress={toggleHide}>
          <Text className="text-[11px] font-geist-semibold tracking-[1px] text-white/50 dark:text-gray-800 uppercase">
            Total Balance
          </Text>
          {hideBalances ? (
            <EyeOff size={15} color={eyeColor} strokeWidth={2.25} style={{ marginLeft: 6 }} />
          ) : (
            <Eye size={15} color={eyeColor} strokeWidth={2.25} style={{ marginLeft: 6 }} />
          )}
        </Pressable>
        <Text className="text-[44px] font-geist-mono-bold text-white dark:text-black tracking-[-2px] mb-5">
          {hideBalances ? mask : <Money value={balance} symbol={currencySymbol} />}
        </Text>
        <View className="flex-row gap-5">
          {[
            { label: 'Income', amount: income, color: 'text-pos' },
            { label: 'Spent', amount: spent, color: 'text-neg' },
            { label: 'Saved', amount: saved, color: 'text-white/70 dark:text-black' },
          ].map((item) => (
            <View key={item.label}>
              <Text className="text-[10px] font-geist-medium text-white/40 dark:text-gray-800 uppercase tracking-[0.5px] mb-[2px]">
                {item.label}
              </Text>
              <Text
                className={`text-[14px] font-geist-mono-semibold ${item.color} tracking-[-0.5px]`}
              >
                {hideBalances ? mask : <Money value={item.amount} symbol={currencySymbol} short />}
              </Text>
            </View>
          ))}
        </View>
      </View>
    </Animated.View>
  );
}
