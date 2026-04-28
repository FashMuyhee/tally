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

export function CategoryGrid({
  categories,
  selectedId,
  onSelect,
  columns = 4,
}: CategoryGridProps) {
  const { tk } = useTheme();

  return (
    <View style={styles.grid}>
      {categories.map((cat) => {
        const active = selectedId === cat.id;
        return (
          <Pressable
            key={cat.id}
            onPress={() => onSelect(cat.id)}
            style={[
              styles.item,
              {
                width: `${100 / columns - 2}%`,
                backgroundColor: active ? cat.softColor : tk.surface,
                borderColor: active ? cat.color + '60' : tk.border,
              },
            ]}
          >
            <CatChip icon={cat.icon} color={cat.color} softColor="transparent" size={28} radius={8} />
            <Text
              style={[
                styles.label,
                { color: active ? cat.color : tk.text3 },
              ]}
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

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'space-between',
  },
  item: {
    aspectRatio: 1,
    borderRadius: 16,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    marginBottom: 8,
  },
  label: {
    fontSize: 10,
    fontFamily: 'Geist-Medium',
    textAlign: 'center',
  },
});
