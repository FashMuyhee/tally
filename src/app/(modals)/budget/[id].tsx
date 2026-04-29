import { router, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, Filter, Pencil } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { Screen } from '@/components/layout';
import { Card, CatChip, SectionHeader, TxRow } from '@/components/ui';
import {
  getBudget,
  BudgetWithCategory,
  getTransactions,
  TransactionWithCategory,
} from '@/db/queries';
import { formatAmount, formatAmountShort, useTheme } from '@/lib';

export default function BudgetDetail() {
  const { tk } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [budget, setBudget] = useState<BudgetWithCategory | null>(null);
  const [transactions, setTransactions] = useState<TransactionWithCategory[]>([]);

  useEffect(() => {
    if (id) {
      getBudget(id).then(setBudget);
      getTransactions().then(setTransactions);
    }
  }, [id]);

  if (!budget) return null;

  const catTxs = transactions.filter((t) => t.categoryId === budget.categoryId);
  const spent = catTxs.reduce((s, t) => s + t.amount, 0);
  const remaining = budget.amount - spent;
  const pct = Math.min(spent / budget.amount, 1);

  // SVG ring
  const SIZE = 200;
  const STROKE = 12;
  const r = (SIZE - STROKE) / 2;
  const cx = SIZE / 2;
  const cy = SIZE / 2;
  const circumference = 2 * Math.PI * r;
  const dash = pct * circumference;
  const offset = -circumference / 4;

  const color = budget.categoryColor ?? tk.accent;
  const daysLeft = 3;
  const dailyAvg = spent / (30 - daysLeft);
  const forecast = dailyAvg * 30;

  return (
    <Screen scroll padBottom={40}>
      {/* Header */}
      <View className="flex-row items-center px-5 pt-2 pb-4">
        <Pressable onPress={() => router.back()} className="w-10 h-10 items-center justify-center">
          <ArrowLeft size={20} className="text-text" strokeWidth={2} />
        </Pressable>
        <View className="flex-1" />
        <Pressable
          onPress={() => router.push(`/(modals)/budget/${id}/edit` as never)}
          className="w-9 h-9 rounded-[10px] bg-surface2 items-center justify-center"
        >
          <Pencil size={15} className="text-text2" strokeWidth={2} />
        </Pressable>
      </View>

      <View className="px-5">
        {/* Hero */}
        <View className="items-center pb-2 gap-2">
          <CatChip
            icon={budget.categoryIcon ?? 'MoreHorizontal'}
            color={budget.categoryColor ?? '#999'}
            softColor={(budget.categoryColor ?? '#999') + '20'}
            size={64}
            radius={20}
          />
          <Text className="text-[20px] font-geist-bold text-text">{budget.categoryName}</Text>
          <Text className="text-[13px] font-geist text-text3">
            April · resets in {daysLeft} days
          </Text>
        </View>

        {/* Progress ring */}
        <View className="items-center my-5">
          <Svg width={SIZE} height={SIZE}>
            <Circle
              cx={cx}
              cy={cy}
              r={r}
              fill="none"
              stroke="var(--color-surface3)"
              strokeWidth={STROKE}
            />
            <Circle
              cx={cx}
              cy={cy}
              r={r}
              fill="none"
              stroke={color}
              strokeWidth={STROKE}
              strokeDasharray={`${dash} ${circumference}`}
              strokeDashoffset={offset}
              strokeLinecap="round"
            />
          </Svg>
          <View className="absolute inset-0 items-center justify-center">
            <Text className="text-[13px] font-geist text-text3 mb-1">Spent</Text>
            <Text className="text-[32px] font-geist-mono-bold text-text tracking-[-1.5px]">
              {formatAmountShort(spent)}
            </Text>
            <Text className="text-[13px] font-geist text-text3 mt-[2px]">
              of {formatAmountShort(budget.amount)}
            </Text>
          </View>
        </View>

        {/* Stats row */}
        <Card padding={0} className="mb-6">
          <View className="flex-row">
            {[
              { label: 'Daily avg', value: formatAmountShort(dailyAvg) },
              {
                label: 'Left',
                value: formatAmountShort(remaining),
                color: remaining > 0 ? 'text-pos' : 'text-neg',
              },
              { label: 'Forecast', value: formatAmountShort(forecast) },
            ].map((stat, i, arr) => (
              <View
                key={stat.label}
                className={`flex-1 items-center py-[14px] ${i < arr.length - 1 ? 'border-r border-border' : ''}`}
              >
                <Text className="text-[13px] font-geist text-text3 mb-[3px]">{stat.label}</Text>
                <Text
                  className={`text-[15px] font-geist-mono-semibold ${stat.color ?? 'text-text'}`}
                >
                  {stat.value}
                </Text>
              </View>
            ))}
          </View>
        </Card>

        {/* Transactions */}
        <SectionHeader title={`${catTxs.length} Transactions`} action="Filter" />
        {catTxs.length === 0 ? (
          <Card padding={20}>
            <Text className="text-[14px] font-geist text-text3 text-center">
              No transactions this month
            </Text>
          </Card>
        ) : (
          <Card padding={0}>
            {catTxs.map((tx, i) => (
              <TxRow
                key={tx.id}
                id={tx.id}
                merchant={tx.merchant}
                categoryName={tx.categoryName ?? 'Other'}
                categoryIcon={tx.categoryIcon ?? 'MoreHorizontal'}
                categoryColor={tx.categoryColor ?? '#999'}
                categorySoftColor={tx.categorySoftColor ?? 'rgba(128,128,128,0.1)'}
                amount={tx.amount}
                type={tx.type}
                time={tx.time}
                showBorder={i < catTxs.length - 1}
              />
            ))}
          </Card>
        )}
      </View>
    </Screen>
  );
}
