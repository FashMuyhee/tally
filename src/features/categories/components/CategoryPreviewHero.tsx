import React from 'react';
import { Text, View } from 'react-native';
import { CatChip } from '@/components/ui';

interface Props {
  name: string;
  icon: string;
  color: string;
  softColor: string;
  /** Optional badge text shown below the name (e.g. "Default — name & icon only") */
  badge?: string;
}

/** Live-preview hero shown at the top of add / edit category screens. */
export function CategoryPreviewHero({ name, icon, color, softColor, badge }: Props) {
  return (
    <View className="items-center py-6 gap-3">
      <CatChip icon={icon} color={color} softColor={softColor} size={64} radius={20} />
      <Text className="text-[17px] font-geist-semibold text-text">
        {name.trim() || 'Category name'}
      </Text>
      {badge ? (
        <View className="px-3 py-1 bg-surface2 rounded-full">
          <Text className="text-[11px] font-geist-medium text-text3">{badge}</Text>
        </View>
      ) : null}
    </View>
  );
}
