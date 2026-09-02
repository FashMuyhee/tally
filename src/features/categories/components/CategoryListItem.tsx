import { PencilIcon as Pencil, Trash2Icon as Trash2 } from 'lucide-nativewind';
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { CatChip, Money } from '@/components/ui';
import { cn, haptics } from '@/lib';

type Props = {
  icon: string;
  color: string;
  softColor: string;
  name: string;
  budget?: number | null;
  txCount: number;
  isDefault: boolean;
  showBorder: boolean;
  enterDelay: number;
  onPress?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
};

/**
 * Single row in the categories list.
 * Shows edit and delete actions — delete is hidden for default categories.
 */
export function CategoryListItem({
  icon,
  color,
  softColor,
  name,
  budget,
  txCount,
  isDefault,
  showBorder,
  enterDelay,
  onPress,
  onEdit,
  onDelete,
}: Props) {
  return (
    <Animated.View entering={FadeInDown.delay(enterDelay).duration(200)}>
      <Pressable
        onPress={() => {
          haptics.tap();
          onPress?.();
        }}
        className={cn(
          'flex-row items-center py-[14px] px-[14px] gap-[10px] active:bg-surface2',
          showBorder && 'border-b border-border',
        )}
      >
        <CatChip icon={icon} color={color} softColor={softColor} size={36} radius={10} />
        <View className="flex-1 gap-y-[2px]">
          <Text className="text-[14px] font-geist-semibold text-text" numberOfLines={1}>
            {name}
          </Text>
          <Text className="text-[12px] font-geist text-text3">
            {budget ? <Money value={budget} short /> : 'No budget'}
            {budget ? '/mo' : ''} · {txCount} txn
            {txCount !== 1 ? 's' : ''}
            {isDefault ? ' · Default' : ''}
          </Text>
        </View>
        <View className="flex-row gap-2">
          {/* Defaults are deletable too, as long as nothing references them —
              the transaction-count guard in the caller enforces that. */}
          <Pressable
            onPress={() => {
              haptics.tap();
              onDelete?.();
            }}
            accessibilityRole="button"
            accessibilityLabel={`Delete ${name} category`}
            className="w-[30px] h-[30px] rounded-lg bg-neg-soft items-center justify-center"
          >
            <Trash2 size={13} className="text-neg" strokeWidth={2} />
          </Pressable>
          <Pressable
            onPress={() => {
              haptics.tap();
              onEdit?.();
            }}
            className="w-[30px] h-[30px] rounded-lg bg-surface2 items-center justify-center"
          >
            <Pencil size={13} className="text-text3" strokeWidth={2} />
          </Pressable>
        </View>
      </Pressable>
    </Animated.View>
  );
}
