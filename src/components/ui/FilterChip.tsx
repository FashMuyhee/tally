import React from 'react';
import { Pressable, Text } from 'react-native';
import { useTheme } from '../../lib/theme';

interface FilterChipProps {
  label: string;
  active?: boolean;
  onPress?: () => void;
}

export function FilterChip({ label, active = false, onPress }: FilterChipProps) {
  const { tk } = useTheme();

  return (
    <Pressable
      onPress={onPress}
      style={{
        paddingHorizontal: 14,
        paddingVertical: 7,
        borderRadius: 20,
        backgroundColor: active ? tk.text : tk.surface2,
        borderWidth: 1,
        borderColor: active ? tk.text : tk.border,
        marginRight: 8,
      }}
    >
      <Text
        style={{
          fontSize: 13,
          fontFamily: 'Geist-Medium',
          color: active ? tk.bg : tk.text2,
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
}
