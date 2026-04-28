import { router } from 'expo-router';
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useTheme } from '../../lib/theme';
import { formatAmount, formatTime } from '../../lib/format';
import { CatChip } from './CatChip';

interface TxRowProps {
  id: string;
  merchant: string;
  categoryName: string;
  categoryIcon: string;
  categoryColor: string;
  categorySoftColor: string;
  amount: number;
  type: string;
  time?: string | null;
  isRecurring?: boolean | null;
  showBorder?: boolean;
}

export function TxRow({
  id,
  merchant,
  categoryName,
  categoryIcon,
  categoryColor,
  categorySoftColor,
  amount,
  type,
  time,
  isRecurring,
  showBorder = true,
}: TxRowProps) {
  const { tk } = useTheme();
  const isIncome = type === 'income';
  const amountColor = isIncome ? tk.pos : tk.text;
  const prefix = isIncome ? '+' : '-';

  return (
    <Pressable
      onPress={() => router.push(`/(modals)/transaction/${id}` as never)}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderBottomWidth: showBorder ? 1 : 0,
        borderBottomColor: tk.border,
        backgroundColor: pressed ? tk.surface2 : 'transparent',
      })}
    >
      <CatChip
        icon={categoryIcon}
        color={categoryColor}
        softColor={categorySoftColor}
        size={40}
        radius={12}
      />
      <View style={{ flex: 1, marginLeft: 12 }}>
        <Text style={{ fontSize: 15, fontFamily: 'Geist-SemiBold', color: tk.text }} numberOfLines={1}>
          {merchant}
        </Text>
        <Text style={{ fontSize: 12, fontFamily: 'Geist-Regular', color: tk.text3, marginTop: 1 }}>
          {categoryName}{time ? ` · ${formatTime(time)}` : ''}{isRecurring ? ' · Recurring' : ''}
        </Text>
      </View>
      <Text style={{ fontSize: 15, fontFamily: 'GeistMono-SemiBold', color: amountColor, letterSpacing: -0.5 }}>
        {prefix}{formatAmount(amount)}
      </Text>
    </Pressable>
  );
}
