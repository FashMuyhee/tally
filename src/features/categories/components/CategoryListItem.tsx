import { GripVerticalIcon as GripVertical, PencilIcon as Pencil } from 'lucide-nativewind';
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { CatChip } from '@/components/ui';
import { formatAmountShort, haptics } from '@/lib';

type Props = {
  icon: string;
  color: string;
  softColor: string;
  name: string;
  budget?: number | null;
  txCount: number;
  showBorder: boolean;
  enterDelay: number;
  onEdit?: () => void;
};

export function CategoryListItem({ icon, color, softColor, name, budget, txCount, showBorder, enterDelay, onEdit }: Props) {
  return (
    <Animated.View entering={FadeInDown.delay(enterDelay).duration(200)}>
      <View className={`flex-row items-center py-3 px-[14px] gap-[10px] ${showBorder ? 'border-b border-border' : ''}`}>
        <GripVertical size={16} className="text-text3" strokeWidth={2} />
        <CatChip icon={icon} color={color} softColor={softColor} size={36} radius={10} />
        <View className="flex-1">
          <Text className="text-[14px] font-geist-semibold text-text">{name}</Text>
          <Text className="text-[12px] font-geist text-text3">
            {budget ? `${formatAmountShort(budget)}/mo` : 'No budget'} · {txCount} txns
          </Text>
        </View>
        <Pressable
          onPress={() => { haptics.tap(); onEdit?.(); }}
          className="w-[30px] h-[30px] rounded-lg bg-surface2 items-center justify-center"
        >
          <Pencil size={13} className="text-text3" strokeWidth={2} />
        </Pressable>
      </View>
    </Animated.View>
  );
}
