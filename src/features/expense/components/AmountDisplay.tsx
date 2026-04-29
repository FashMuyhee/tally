import React from 'react';
import { Text, View } from 'react-native';

type Props = {
  expression: string;
  displayAmount: string;
};

export function AmountDisplay({ expression, displayAmount }: Props) {
  return (
    <View className="items-center py-5">
      <Text className="text-[11px] font-geist-semibold text-text3 uppercase tracking-[0.8px] mb-2">
        Amount
      </Text>
      {/* Show the live expression while the user is building a calculation */}
      {expression.length > 0 && (
        <Text className="text-[14px] font-geist-mono text-text3 mb-1">{expression}</Text>
      )}
      <View className="flex-row items-end">
        <Text className="text-[28px] font-geist-mono text-text2 leading-[66px] mb-2">₦</Text>
        <Text className="text-[60px] font-geist-mono-bold text-text tracking-[-3px] leading-[68px]">
          {displayAmount}
        </Text>
      </View>
    </View>
  );
}
