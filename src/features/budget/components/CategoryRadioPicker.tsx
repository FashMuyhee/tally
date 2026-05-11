import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { CatChip } from '@/components/ui';
import { haptics } from '@/lib';
import { Category } from '@/db/schema';

interface Props {
  categories: Pick<Category, 'id' | 'name' | 'icon' | 'color' | 'softColor'>[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

/** Scrollable list of categories rendered as radio-button rows. */
export function CategoryRadioPicker({ categories, selectedId, onSelect }: Props) {
  return (
    <View>
      <Text className="text-[11px] font-geist-semibold text-text3 uppercase tracking-[0.8px] mb-3">
        Category
      </Text>
      <View className="bg-surface rounded-[18px] border border-border overflow-hidden">
        {categories.map((cat, i) => (
          <Pressable
            key={cat.id}
            onPress={() => {
              haptics.select();
              onSelect(cat.id);
            }}
            className={`flex-row items-center gap-3 px-[14px] py-3 active:bg-surface2 ${
              i < categories.length - 1 ? 'border-b border-border' : ''
            }`}
          >
            <CatChip
              icon={cat.icon}
              color={cat.color}
              softColor={cat.softColor}
              size={32}
              radius={9}
            />
            <Text className="flex-1 text-[14px] font-geist-medium text-text">{cat.name}</Text>
            <View
              className={`w-5 h-5 rounded-full border-2 items-center justify-center ${
                selectedId === cat.id ? 'border-text bg-text' : 'border-border2'
              }`}
            >
              {selectedId === cat.id && <View className="w-2 h-2 rounded-full bg-bg" />}
            </View>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
