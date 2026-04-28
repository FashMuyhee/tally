import React from 'react';
import { View, Text, ViewStyle } from 'react-native';
import { useTheme } from '@/lib';
import { LucideIcon } from 'lucide-react-native';

interface BadgeProps {
  label: string;
  icon?: LucideIcon;
  style?: ViewStyle;
}

export function Badge({ label, icon: Icon, style }: BadgeProps) {
  const { tk } = useTheme();

  return (
    <View
      style={[
        {
          flexDirection: 'row',
          alignItems: 'center',
          alignSelf: 'flex-start',
          backgroundColor: tk.surface2,
          borderRadius: 20,
          paddingHorizontal: 12,
          paddingVertical: 6,
          gap: 6,
        },
        style,
      ]}
    >
      {Icon && <Icon size={12} color={tk.text3} strokeWidth={2.5} />}
      <Text
        style={{
          fontSize: 11,
          fontFamily: 'Geist-SemiBold',
          color: tk.text3,
          letterSpacing: 0.5,
          textTransform: 'uppercase',
        }}
      >
        {label}
      </Text>
    </View>
  );
}
