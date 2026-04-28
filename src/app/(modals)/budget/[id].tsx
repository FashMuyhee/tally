import { router, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, Filter, Pencil } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { Screen } from '../../../components/layout/Screen';
import { Card } from '../../../components/ui/Card';
import { CatChip } from '../../../components/ui/CatChip';
import { SectionHeader } from '../../../components/ui/SectionHeader';
import { TxRow } from '../../../components/ui/TxRow';
import { getBudget, BudgetWithCategory } from '../../../db/queries/budgets';
import { getTransactions, TransactionWithCategory } from '../../../db/queries/transactions';
import { formatAmount, formatAmountShort } from '../../../lib/format';
import { useTheme } from '../../../lib/theme';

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
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 8, paddingBottom: 16 }}>
        <Pressable onPress={() => router.back()} style={{ width: 40, height: 40, alignItems: 'center', justifyContent: 'center' }}>
          <ArrowLeft size={20} color={tk.text} strokeWidth={2} />
        </Pressable>
        <View style={{ flex: 1 }} />
        <Pressable
          onPress={() => router.push(`/(modals)/budget/${id}/edit` as never)}
          style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: tk.surface2, alignItems: 'center', justifyContent: 'center' }}
        >
          <Pencil size={15} color={tk.text2} strokeWidth={2} />
        </Pressable>
      </View>

      <View style={{ paddingHorizontal: 20 }}>
        {/* Hero */}
        <View style={{ alignItems: 'center', paddingBottom: 8, gap: 8 }}>
          <CatChip
            icon={budget.categoryIcon ?? 'MoreHorizontal'}
            color={budget.categoryColor ?? '#999'}
            softColor={(budget.categoryColor ?? '#999') + '20'}
            size={64}
            radius={20}
          />
          <Text style={{ fontSize: 20, fontFamily: 'Geist-Bold', color: tk.text }}>{budget.categoryName}</Text>
          <Text style={{ fontSize: 13, fontFamily: 'Geist-Regular', color: tk.text3 }}>
            April · resets in {daysLeft} days
          </Text>
        </View>

        {/* Progress ring */}
        <View style={{ alignItems: 'center', marginVertical: 20 }}>
          <Svg width={SIZE} height={SIZE}>
            <Circle cx={cx} cy={cy} r={r} fill="none" stroke={tk.surface3} strokeWidth={STROKE} />
            <Circle
              cx={cx} cy={cy} r={r} fill="none"
              stroke={color}
              strokeWidth={STROKE}
              strokeDasharray={`${dash} ${circumference}`}
              strokeDashoffset={offset}
              strokeLinecap="round"
            />
          </Svg>
          <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ fontSize: 13, fontFamily: 'Geist-Regular', color: tk.text3, marginBottom: 4 }}>Spent</Text>
            <Text style={{ fontSize: 32, fontFamily: 'GeistMono-Bold', color: tk.text, letterSpacing: -1.5 }}>
              {formatAmountShort(spent)}
            </Text>
            <Text style={{ fontSize: 13, fontFamily: 'Geist-Regular', color: tk.text3, marginTop: 2 }}>
              of {formatAmountShort(budget.amount)}
            </Text>
          </View>
        </View>

        {/* Stats row */}
        <Card padding={0} style={{ marginBottom: 24 }}>
          <View style={{ flexDirection: 'row' }}>
            {[
              { label: 'Daily avg', value: formatAmountShort(dailyAvg) },
              { label: 'Left', value: formatAmountShort(remaining), color: remaining > 0 ? tk.pos : tk.neg },
              { label: 'Forecast', value: formatAmountShort(forecast) },
            ].map((stat, i, arr) => (
              <View
                key={stat.label}
                style={{
                  flex: 1,
                  alignItems: 'center',
                  paddingVertical: 14,
                  borderRightWidth: i < arr.length - 1 ? 1 : 0,
                  borderRightColor: tk.border,
                }}
              >
                <Text style={{ fontSize: 13, fontFamily: 'Geist-Regular', color: tk.text3, marginBottom: 3 }}>{stat.label}</Text>
                <Text style={{ fontSize: 15, fontFamily: 'GeistMono-SemiBold', color: stat.color ?? tk.text }}>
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
            <Text style={{ fontSize: 14, fontFamily: 'Geist-Regular', color: tk.text3, textAlign: 'center' }}>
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
