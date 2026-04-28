import React from 'react';
import { View, Text } from 'react-native';
import { useTheme, formatDate, formatAmount } from '@/lib';
import { Card } from './Card';
import { TxRow } from './TxRow';
import { TransactionWithCategory } from '@/db/queries';

interface TransactionGroupProps {
  date: string;
  transactions: TransactionWithCategory[];
  currencySymbol?: string;
}

export function TransactionGroup({
  date,
  transactions,
  currencySymbol = '₦',
}: TransactionGroupProps) {
  const { tk } = useTheme();

  const dayTotal = transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + (t.amount || 0), 0);

  return (
    <View style={{ marginBottom: 20 }}>
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 8,
          paddingHorizontal: 4,
        }}
      >
        <Text
          style={{
            fontSize: 11,
            fontFamily: 'Geist-SemiBold',
            color: tk.text3,
            textTransform: 'uppercase',
            letterSpacing: 0.8,
          }}
        >
          {formatDate(date)}
        </Text>
        {dayTotal > 0 && (
          <Text style={{ fontSize: 13, fontFamily: 'GeistMono-SemiBold', color: tk.text3 }}>
            -{currencySymbol}{dayTotal.toLocaleString('en-NG')}
          </Text>
        )}
      </View>
      <Card padding={0}>
        {transactions.map((tx, i) => (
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
            isRecurring={tx.isRecurring}
            showBorder={i < transactions.length - 1}
          />
        ))}
      </Card>
    </View>
  );
}
