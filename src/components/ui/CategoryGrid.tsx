import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useTheme } from '@/lib';
import { CatChip } from './CatChip';

interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
  softColor: string;
}

interface CategoryGridProps {
  categories: Category[];
  selectedId: string;
  onSelect: (id: string) => void;
  columns?: number;
}

/** Responsive grid of tappable category chips used on the add-expense sheet. */
export function CategoryGrid({ categories, selectedId, onSelect, columns = 4 }: CategoryGridProps) {
  const { tk } = useTheme();

  return (
    <View className="flex-row flex-wrap gap-2 justify-between">
      {categories.map((cat) => {
        const active = selectedId === cat.id;
        return (
          <Pressable
            key={cat.id}
            onPress={() => onSelect(cat.id)}
            className="aspect-square rounded-[16px] border-[1.5px] items-center justify-center gap-1 mb-2"
            style={{
              width: `${100 / columns - 2}%`,
              backgroundColor: active ? cat.softColor : 'var(--color-surface)',
              borderColor: active ? cat.color + '60' : 'var(--color-border)',
            }}
          >
            <CatChip
              icon={cat.icon}
              color={cat.color}
              softColor="transparent"
              size={28}
              radius={8}
            />
            <Text
              className="text-[10px] font-geist-medium text-center"
              style={{ color: active ? cat.color : 'var(--color-text3)' }}
              numberOfLines={1}
            >
              {cat.name.split(' ')[0]}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
