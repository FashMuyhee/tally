import React from 'react';
import { Text, View } from 'react-native';
import { useTheme } from '../../lib/theme';

interface AmountDisplayProps {
  amount: number;
  symbol?: string;
  size?: number;
  symbolSize?: number;
  color?: string;
}

export function AmountDisplay({ amount, symbol = '₦', size = 44, symbolSize, color }: AmountDisplayProps) {
  const { tk } = useTheme();
  const symSize = symbolSize ?? Math.round(size * 0.5);
  const textColor = color ?? tk.text;

  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end' }}>
      <Text
        style={{
          fontSize: symSize,
          fontFamily: 'GeistMono-Regular',
          color: tk.text2,
          lineHeight: size * 1.1,
          marginBottom: 2,
        }}
      >
        {symbol}
      </Text>
      <Text
        style={{
          fontSize: size,
          fontFamily: 'GeistMono-Bold',
          color: textColor,
          letterSpacing: -2,
          lineHeight: size * 1.1,
        }}
      >
        {amount.toLocaleString('en-NG')}
      </Text>
    </View>
  );
}
