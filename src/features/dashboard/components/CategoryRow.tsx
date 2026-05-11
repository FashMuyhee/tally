import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { CatChip } from '@/components/ui';
import { cn, formatAmountShort } from '@/lib';

type Props = {
  icon: string;
  color: string;
  softColor: string;
  name: string;
  pct: number;
  spent: number;
  symbol: string;
  showBorder: boolean;
  onPress: () => void;
};

export function CategoryRow({
  onPress,
  icon,
  color,
  softColor,
  name,
  pct,
  spent,
  symbol,
  showBorder,
}: Props) {
  return (
    <Pressable
      onPress={onPress}
      className={cn('flex-row items-center p-[14px] ', showBorder && 'border-b border-border')}
    >
      <CatChip icon={icon} color={color} softColor={softColor} size={36} radius={10} />
      <View className="flex-1 ml-[10px]">
        <Text className="text-[14px] font-geist-semibold text-text mb-1">{name}</Text>
        <View className="h-1 bg-surface3 rounded-[2px]">
          {/* Width driven by DB value — must be inline style */}
          <View
            className="h-1 rounded-[2px]"
            style={{ width: `${Math.round(pct * 100)}%`, backgroundColor: color }}
          />
        </View>
      </View>
      <Text className="text-[13px] font-geist-mono-semibold text-text ml-3">
        {formatAmountShort(spent, symbol)}
      </Text>
    </Pressable>
  );
}
