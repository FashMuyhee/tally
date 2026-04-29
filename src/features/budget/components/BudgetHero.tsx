import React from 'react';
import { Text, View } from 'react-native';
import { CatChip } from '@/components/ui';

type Props = {
  icon: string;
  color: string;
  name: string;
  daysLeft: number;
};

export function BudgetHero({ icon, color, name, daysLeft }: Props) {
  return (
    <View className="items-center pb-2 gap-2">
      <CatChip
        icon={icon}
        color={color}
        softColor={color + '20'}
        size={64}
        radius={20}
      />
      <Text className="text-[20px] font-geist-bold text-text">{name}</Text>
      <Text className="text-[13px] font-geist text-text3">
        April · resets in {daysLeft} days
      </Text>
    </View>
  );
}
