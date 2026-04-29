import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useTheme } from '@/lib';

interface SectionHeaderProps {
  title: string;
  action?: string;
  onAction?: () => void;
}

export function SectionHeader({ title, action, onAction }: SectionHeaderProps) {
  return (
    <View className="flex-row justify-between items-center mb-3">
      <Text className="text-[11px] font-geist-medium tracking-[0.8px] text-text3 uppercase">
        {title}
      </Text>
      {action && (
        <Pressable onPress={onAction}>
          <Text className="text-[13px] font-geist-medium text-accent">
            {action}
          </Text>
        </Pressable>
      )}
    </View>
  );
}
