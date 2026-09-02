import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { CatChip } from '@/components/ui';
import { formatDate, formatTime, TransactionType } from '@/lib';
import { Link } from 'expo-router';
import { Money } from '@/components/ui';

type Props = {
  icon: string;
  color: string;
  softColor: string;
  merchant: string;
  amount: number;
  type: string;
  date: string;
  time?: string | null;
  categoryId: string;
};

export function TransactionHero({
  icon,
  color,
  softColor,
  merchant,
  amount,
  type,
  date,
  time,
  categoryId,
}: Props) {
  const isIncome = type === TransactionType.Income;
  const amountClass = isIncome ? 'text-pos' : 'text-text';
  const prefix = isIncome ? '+' : '-';

  return (
    <View className="items-center py-6 gap-[10px]">
      <Link href={`/categories/${categoryId}` as never}>
        <CatChip icon={icon} color={color} softColor={softColor} size={64} radius={20} />
      </Link>
      <Text className="text-[22px] font-geist-bold text-text tracking-[-0.5px]">{merchant}</Text>
      <Text className={`text-[52px] font-geist-mono-bold tracking-[-2.4px] ${amountClass}`}>
        {prefix}
        <Money value={amount} />
      </Text>
      <Text className="text-[14px] font-geist text-text3">
        {formatDate(date)} {time ? `at ${formatTime(time)}` : ''}
      </Text>
    </View>
  );
}
