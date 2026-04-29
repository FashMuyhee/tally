import React from 'react';
import { View, Text } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useTheme, formatAmountShort } from '@/lib';
import { EyeIcon as Eye } from 'lucide-nativewind';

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
  const { tk } = useTheme();

  return (
    <Animated.View entering={FadeInDown.delay(100).duration(300)}>
      <View className="rounded-[28px] bg-text dark:bg-white p-6 overflow-hidden">
        {/* Decorative rings */}
        {[200, 160, 120].map((size, i) => (
          <View
            key={i}
            className="absolute border border-white/10 dark:border-gray-300"
            style={{
              right: -size / 3,
              top: -size / 3,
              width: size,
              height: size,
              borderRadius: size / 2,
            }}
          />
        ))}

        <View className="flex-row items-center mb-[6px]">
          <Text className="text-[11px] font-geist-semibold tracking-[1px] text-white/50 dark:text-gray-800 uppercase">
            Total Balance
          </Text>
          <Eye size={14} className="text-white/40 ml-[6px] dark:text-gray-800" strokeWidth={2} />
        </View>
        <Text className="text-[44px] font-geist-mono-bold text-white dark:text-black tracking-[-2px] mb-5">
          {currencySymbol}
          {balance.toLocaleString('en-NG')}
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
                {formatAmountShort(item.amount, currencySymbol)}
              </Text>
            </View>
          ))}
        </View>
      </View>
    </Animated.View>
  );
}
