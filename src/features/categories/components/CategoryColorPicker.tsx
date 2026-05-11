import { CheckIcon as Check } from 'lucide-nativewind';
import React from 'react';
import { Pressable, View } from 'react-native';
import { haptics } from '@/lib';

/** Palette of available category colors with their matching soft backgrounds. */
export const COLOR_OPTIONS: { color: string; softColor: string }[] = [
  { color: '#E8A87C', softColor: 'rgba(232,168,124,0.18)' },
  { color: '#7BB8E8', softColor: 'rgba(123,184,232,0.18)' },
  { color: '#C4A8E8', softColor: 'rgba(196,168,232,0.18)' },
  { color: '#E8D07B', softColor: 'rgba(232,208,123,0.18)' },
  { color: '#E87B7B', softColor: 'rgba(232,123,123,0.18)' },
  { color: '#7BE8A8', softColor: 'rgba(123,232,168,0.18)' },
  { color: '#E8B07B', softColor: 'rgba(232,176,123,0.18)' },
  { color: '#7BE8E8', softColor: 'rgba(123,232,232,0.18)' },
  { color: '#E87BB8', softColor: 'rgba(232,123,184,0.18)' },
  { color: '#B8E87B', softColor: 'rgba(184,232,123,0.18)' },
  { color: '#7B9AE8', softColor: 'rgba(123,154,232,0.18)' },
  { color: '#E8C47B', softColor: 'rgba(232,196,123,0.18)' },
  { color: '#A87BE8', softColor: 'rgba(168,123,232,0.18)' },
  { color: '#7BE8C4', softColor: 'rgba(123,232,196,0.18)' },
];

interface CategoryColorPickerProps {
  selectedColor: string;
  onSelect: (color: string, softColor: string) => void;
}

/**
 * Renders a row of color swatches. Tapping a swatch selects both
 * the solid color and its matching soft background.
 */
export function CategoryColorPicker({ selectedColor, onSelect }: CategoryColorPickerProps) {
  return (
    <View className="flex-row flex-wrap gap-3">
      {COLOR_OPTIONS.map(({ color, softColor }) => {
        const isSelected = selectedColor === color;
        return (
          <Pressable
            key={color}
            onPress={() => {
              haptics.select();
              onSelect(color, softColor);
            }}
            className="w-9 h-9 rounded-full items-center justify-center"
            style={{ backgroundColor: color }}
          >
            {isSelected && <Check size={16} color="#fff" strokeWidth={3} />}
          </Pressable>
        );
      })}
    </View>
  );
}
