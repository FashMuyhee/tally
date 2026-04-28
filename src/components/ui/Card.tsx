import React from 'react';
import { View, ViewStyle } from 'react-native';
import { useTheme } from '../../lib/theme';

interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  padding?: number;
  radius?: number;
  noBorder?: boolean;
}

export function Card({ children, style, padding = 16, radius = 20, noBorder = false }: CardProps) {
  const { tk } = useTheme();

  return (
    <View
      style={[
        {
          backgroundColor: tk.surface,
          borderRadius: radius,
          padding,
          borderWidth: 1,
          borderColor: noBorder ? 'transparent' : tk.border,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}
