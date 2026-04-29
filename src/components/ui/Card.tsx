import React from 'react';
import { View, ViewProps, ViewStyle } from 'react-native';
import { useTheme } from '@/lib';

interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  padding?: number;
  radius?: number;
  noBorder?: boolean;
  className?: ViewProps['className'];
}

export function Card({
  children,
  style,
  padding = 16,
  radius = 20,
  noBorder = false,
  className,
}: CardProps) {
  return (
    <View
      className={`bg-surface border-border ${className}`}
      style={[
        {
          borderRadius: radius,
          padding,
          borderWidth: 1,
          borderColor: noBorder ? 'transparent' : undefined,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}
