import React from 'react';
import { Text, View } from 'react-native';
import { useTheme } from '@/lib';

interface AmountDisplayProps {
  amount: number;
  symbol?: string;
  size?: number;
  symbolSize?: number;
  color?: string;
}

/**
 * Displays a formatted currency amount with a smaller currency symbol.
 * Uses the project's mono-space font for precise alignment of digits.
 */
export function AmountDisplay({
  amount,
  symbol = '₦',
  size = 44,
  symbolSize,
  color,
}: AmountDisplayProps) {
  const { tk } = useTheme();
  const symSize = symbolSize ?? Math.round(size * 0.5);
  const textColor = color ?? tk.text;

  return (
    <View className="flex-row items-end">
      <Text
        className="font-geist-mono text-text2 mb-[2px]"
        style={{
          fontSize: symSize,
          lineHeight: size * 1.1,
        }}
      >
        {symbol}
      </Text>
      <Text
        className="font-geist-mono-bold tracking-[-2px]"
        style={{
          fontSize: size,
          color: textColor,
          lineHeight: size * 1.1,
        }}
      >
        {amount.toLocaleString('en-NG')}
      </Text>
    </View>
  );
}
