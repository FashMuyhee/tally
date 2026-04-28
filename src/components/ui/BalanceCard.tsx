import React from 'react';
import { View, Text } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useTheme, formatAmountShort } from '@/lib';
import { Eye } from 'lucide-react-native';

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
      <View
        style={{
          borderRadius: 28,
          backgroundColor: tk.text,
          padding: 24,
          overflow: 'hidden',
        }}
      >
        {/* Decorative rings */}
        {[200, 160, 120].map((size, i) => (
          <View
            key={i}
            style={{
              position: 'absolute',
              right: -size / 3,
              top: -size / 3,
              width: size,
              height: size,
              borderRadius: size / 2,
              borderWidth: 1,
              borderColor: 'rgba(255,255,255,0.08)',
            }}
          />
        ))}

        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
          <Text style={{ fontSize: 11, fontFamily: 'Geist-SemiBold', letterSpacing: 1, color: 'rgba(245,244,239,0.5)', textTransform: 'uppercase' }}>
            Total Balance
          </Text>
          <Eye size={14} color="rgba(245,244,239,0.4)" strokeWidth={2} style={{ marginLeft: 6 }} />
        </View>
        <Text style={{ fontSize: 44, fontFamily: 'GeistMono-Bold', color: tk.bg, letterSpacing: -2, marginBottom: 20 }}>
          {currencySymbol}{balance.toLocaleString('en-NG')}
        </Text>
        <View style={{ flexDirection: 'row', gap: 20 }}>
          {[
            { label: 'Income', amount: income, color: tk.pos },
            { label: 'Spent', amount: spent, color: tk.neg },
            { label: 'Saved', amount: saved, color: 'rgba(245,244,239,0.7)' },
          ].map((item) => (
            <View key={item.label}>
              <Text style={{ fontSize: 10, fontFamily: 'Geist-Medium', color: 'rgba(245,244,239,0.4)', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 2 }}>
                {item.label}
              </Text>
              <Text style={{ fontSize: 14, fontFamily: 'GeistMono-SemiBold', color: item.color, letterSpacing: -0.5 }}>
                {formatAmountShort(item.amount, currencySymbol)}
              </Text>
            </View>
          ))}
        </View>
      </View>
    </Animated.View>
  );
}
