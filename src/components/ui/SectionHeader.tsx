import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useTheme } from '../../lib/theme';

interface SectionHeaderProps {
  title: string;
  action?: string;
  onAction?: () => void;
}

export function SectionHeader({ title, action, onAction }: SectionHeaderProps) {
  const { tk } = useTheme();

  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
      <Text style={{ fontSize: 11, fontFamily: 'Geist-Medium', letterSpacing: 0.8, color: tk.text3, textTransform: 'uppercase' }}>
        {title}
      </Text>
      {action && (
        <Pressable onPress={onAction}>
          <Text style={{ fontSize: 13, fontFamily: 'Geist-Medium', color: tk.accent }}>
            {action}
          </Text>
        </Pressable>
      )}
    </View>
  );
}
