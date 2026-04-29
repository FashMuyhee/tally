import React from 'react';
import { Pressable, Text, StyleSheet, ViewStyle, TextStyle, ActivityIndicator, View } from 'react-native';
import { useTheme } from '@/lib';

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'normal' | 'large' | 'small';
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  icon?: React.ReactNode;
}

/** Full-width pressable button. Supports 4 variants, 3 sizes, loading spinner, and optional leading icon. */
export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'normal',
  disabled = false,
  loading = false,
  style,
  textStyle,
  icon,
}: ButtonProps) {
  const { tk } = useTheme();

  const variantClasses = {
    primary: 'bg-text disabled:bg-surface3',
    secondary: 'bg-surface border border-border2',
    ghost: 'bg-transparent',
    danger: 'bg-neg-soft',
  };

  const textClasses = {
    primary: 'text-bg disabled:text-text3',
    secondary: 'text-text2',
    ghost: 'text-text2',
    danger: 'text-neg',
  };

  const sizeClasses = {
    small: 'h-10 rounded-[20px]',
    normal: 'h-[52px] rounded-[26px]',
    large: 'h-14 rounded-[28px]',
  };

  const textSizeClasses = {
    small: 'text-sm',
    normal: 'text-[15px]',
    large: 'text-[15px]',
  };

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      className={`${variantClasses[variant]} ${sizeClasses[size]} flex-row items-center justify-center px-5`}
      style={({ pressed }) => [
        { opacity: pressed ? 0.85 : 1 },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'primary' ? tk.bg : tk.text} size="small" />
      ) : (
        <>
          {icon && <View className="mr-2">{icon}</View>}
          <Text
            className={`${textClasses[variant]} ${textSizeClasses[size]} font-geist-semibold`}
            style={textStyle}
          >
            {label}
          </Text>
        </>
      )}
    </Pressable>
  );
}
