import { CheckIcon as Check } from 'lucide-nativewind';
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { haptics } from '@/lib';

type Props = {
  code: string;
  symbol: string;
  name: string;
  selected: boolean;
  onSelect: (code: string) => void;
};

export function CurrencyOption({ code, symbol, name, selected, onSelect }: Props) {
  return (
    <Pressable
      onPress={() => {
        haptics.select();
        onSelect(code);
      }}
      className={`flex-row items-center p-4 rounded-2xl border-[1.5px] ${selected ? 'border-text bg-surface' : 'border-border bg-surface2'}`}
    >
      <Text className="text-[20px] font-geist-mono-bold text-text w-[80px]">{symbol}</Text>
      <View className="flex-1">
        <Text className="text-[15px] font-geist-semibold text-text">{code}</Text>
        <Text className="text-[12px] font-geist text-text3">{name}</Text>
      </View>
      {selected && (
        <View className="w-[22px] h-[22px] rounded-full bg-text items-center justify-center">
          <Check size={12} className="text-bg" strokeWidth={3} />
        </View>
      )}
    </Pressable>
  );
}
