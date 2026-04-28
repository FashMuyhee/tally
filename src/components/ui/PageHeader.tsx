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
      style={[
        {
          flexDirection: 'row',
          alignItems: 'center',
          paddingHorizontal: 20,
          paddingTop: 8,
          paddingBottom: 16,
        },
        style,
      ]}
    >
      {leftAction && (
        <Pressable
          onPress={leftAction.onPress}
          style={{
            width: 40,
            height: 40,
            borderRadius: 20,
            borderWidth: 1,
            borderColor: tk.border,
            alignItems: 'center',
            justifyContent: 'center',
            marginRight: 12,
          }}
        >
          <leftAction.icon size={18} color={tk.text2} strokeWidth={2} />
        </Pressable>
      )}

      <View style={{ flex: 1 }}>
        {subtitle && (
          <Text style={{ fontSize: 12, fontFamily: 'Geist-Regular', color: tk.text3 }}>
            {subtitle}
          </Text>
        )}
        <Text
          style={{
            fontSize: large ? 32 : 16,
            fontFamily: large ? 'Geist-Bold' : 'Geist-SemiBold',
            color: tk.text,
            letterSpacing: large ? -1 : 0,
          }}
        >
          {title}
        </Text>
      </View>

      {rightAction && (
        <Pressable
          onPress={rightAction.onPress}
          style={{
            width: 40,
            height: 40,
            borderRadius: 20,
            borderWidth: 1,
            borderColor: tk.border,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <rightAction.icon size={18} color={tk.text2} strokeWidth={2} />
          {rightAction.badge && (
            <View
              style={{
                position: 'absolute',
                top: 8,
                right: 8,
                width: 7,
                height: 7,
                borderRadius: 4,
                backgroundColor: tk.accent,
              }}
            />
          )}
        </Pressable>
      )}
    </View>
  );
}
