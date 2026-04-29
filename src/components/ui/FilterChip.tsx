import React from 'react';
import { Pressable, Text } from 'react-native';
import { useTheme } from '@/lib';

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
      className={`px-[14px] py-[7px] rounded-full border ${active ? 'bg-text border-text' : 'bg-surface2 border-border'}`}
    >
      <Text
        className={`text-[13px] font-geist-medium ${active ? 'text-bg' : 'text-text2'}`}
      >
        {label}
      </Text>
    </Pressable>
  );
}
