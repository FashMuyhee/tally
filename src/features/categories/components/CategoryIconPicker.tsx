import React from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { ICON_MAP, ICON_NAMES } from '@/components/ui/CatChip';
import { haptics } from '@/lib';

interface CategoryIconPickerProps {
  selectedIcon: string;
  color: string;
  softColor: string;
  onSelect: (icon: string) => void;
}

/**
 * Horizontal scrolling grid of icon swatches.
 * Highlights the currently selected icon with a border ring.
 */
export function CategoryIconPicker({
  selectedIcon,
  color,
  softColor,
  onSelect,
}: CategoryIconPickerProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ gap: 8, paddingVertical: 4 }}
    >
      {ICON_NAMES.map((name) => {
        const IconComp = ICON_MAP[name];
        const isSelected = selectedIcon === name;
        return (
          <Pressable
            key={name}
            onPress={() => {
              haptics.select();
              onSelect(name);
            }}
            className="w-11 h-11 rounded-[12px] items-center justify-center"
            style={{
              backgroundColor: isSelected ? softColor : undefined,
              borderWidth: isSelected ? 2 : 1,
              borderColor: isSelected ? color : 'rgba(128,128,128,0.15)',
            }}
          >
            <IconComp size={20} color={isSelected ? color : '#888'} strokeWidth={2} />
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
