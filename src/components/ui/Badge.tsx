import React from 'react';
import { View, Text, ViewStyle } from 'react-native';
import { useTheme } from '@/lib';
import { LucideIcon } from 'lucide-react-native';

interface BadgeProps {
  label: string;
  icon?: LucideIcon;
  style?: ViewStyle;
}

export function Badge({
  label,
  icon: Icon,
  className,
  style,
}: BadgeProps & { className?: string }) {
  return (
    <View
      className={`flex-row items-center self-start bg-surface2 rounded-full px-3 py-[6px] gap-[6px] ${className}`}
      style={style}
    >
      {Icon && <Icon size={12} className="text-text3" strokeWidth={2.5} />}
      <Text className="text-[11px] font-geist-semibold text-text3 uppercase tracking-[0.5px]">
        {label}
      </Text>
    </View>
  );
}
