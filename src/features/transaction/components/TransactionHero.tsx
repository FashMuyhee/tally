import React from 'react';
import { Text, View } from 'react-native';
import { CatChip } from '@/components/ui';
import { formatAmount, formatDate, formatTime, TransactionType } from '@/lib';

type Props = {
  icon: string;
  color: string;
  softColor: string;
  merchant: string;
  amount: number;
  type: string;
  date: string;
  time?: string | null;
};

export function TransactionHero({ icon, color, softColor, merchant, amount, type, date, time }: Props) {
  const isIncome = type === TransactionType.Income;
  const amountClass = isIncome ? 'text-pos' : 'text-text';
  const prefix = isIncome ? '+' : '-';

  return (
    <View className="items-center py-6 gap-[10px]">
      <CatChip icon={icon} color={color} softColor={softColor} size={64} radius={20} />
      <Text className="text-[22px] font-geist-bold text-text tracking-[-0.5px]">{merchant}</Text>
      <Text className={`text-[52px] font-geist-mono-bold tracking-[-2.4px] ${amountClass}`}>
        {prefix}{formatAmount(amount)}
      </Text>
      <Text className="text-[14px] font-geist text-text3">
        {formatDate(date)} {time ? `at ${formatTime(time)}` : ''}
      </Text>
    </View>
  );
}
