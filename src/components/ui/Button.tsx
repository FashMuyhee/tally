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

  const getVariantStyle = () => {
    switch (variant) {
      case 'primary':
        return {
          backgroundColor: disabled ? tk.surface3 : tk.text,
          borderWidth: 0,
        };
      case 'secondary':
        return {
          backgroundColor: tk.surface,
          borderWidth: 1,
          borderColor: tk.border2,
        };
      case 'ghost':
        return {
          backgroundColor: 'transparent',
          borderWidth: 0,
        };
      case 'danger':
        return {
          backgroundColor: tk.negSoft,
          borderWidth: 0,
        };
      default:
        return {};
    }
  };

  const getTextStyle = () => {
    switch (variant) {
      case 'primary':
        return { color: disabled ? tk.text3 : tk.bg };
      case 'secondary':
        return { color: tk.text2 };
      case 'ghost':
        return { color: tk.text2 };
      case 'danger':
        return { color: tk.neg };
      default:
        return {};
    }
  };

  const height = size === 'large' ? 56 : size === 'small' ? 40 : 52;
  const borderRadius = size === 'large' ? 28 : 26;

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        {
          height,
          borderRadius,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          paddingHorizontal: 20,
          opacity: pressed ? 0.85 : 1,
        },
        getVariantStyle(),
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'primary' ? tk.bg : tk.text} size="small" />
      ) : (
        <>
          {icon && <View style={{ marginRight: 8 }}>{icon}</View>}
          <Text
            style={[
              {
                fontSize: size === 'small' ? 14 : 15,
                fontFamily: 'Geist-SemiBold',
              },
              getTextStyle(),
              textStyle,
            ]}
          >
            {label}
          </Text>
        </>
      )}
    </Pressable>
  );
}
