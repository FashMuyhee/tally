import React from 'react';
import { View, Text, Pressable, ViewStyle } from 'react-native';
import { useTheme } from '@/lib';
import { LucideIcon } from 'lucide-react-native';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  rightAction?: {
    icon: any;
    onPress: () => void;
    badge?: boolean;
  };
  leftAction?: {
    icon: any;
    onPress: () => void;
  };
  style?: ViewStyle;
  large?: boolean;
}

/**
 * Top header bar used by tab screens and modals.
 * `large` renders a 32px bold title (tab screens); default is 16px semibold (modal sheets).
 * `badge` on rightAction renders an accent dot for notification indicators.
 */
export function PageHeader({
  title,
  subtitle,
  rightAction,
  leftAction,
  style,
  large = false,
}: PageHeaderProps) {
  const { tk } = useTheme();

  return (
    <View
      className="flex-row items-center px-5 pt-2 pb-4"
      style={style}
    >
      {leftAction && (
        <Pressable
          onPress={leftAction.onPress}
          className="w-10 h-10 rounded-full border border-border items-center justify-center mr-3"
        >
          <leftAction.icon size={18} className="text-text2" strokeWidth={2} />
        </Pressable>
      )}

      <View className="flex-1">
        {subtitle && (
          <Text className="text-[12px] font-geist text-text3">
            {subtitle}
          </Text>
        )}
        <Text
          className={`${large ? 'text-[32px] font-geist-bold -tracking-[1px]' : 'text-[16px] font-geist-semibold'} text-text`}
        >
          {title}
        </Text>
      </View>

      {rightAction && (
        <Pressable
          onPress={rightAction.onPress}
          className="w-10 h-10 rounded-full border border-border items-center justify-center"
        >
          <rightAction.icon size={18} className="text-text2" strokeWidth={2} />
          {rightAction.badge && (
            <View className="absolute top-2 right-2 w-[7px] h-[7px] rounded-full bg-accent" />
          )}
        </Pressable>
      )}
    </View>
  );
}
