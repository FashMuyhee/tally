import React from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { haptics } from '@/lib';

type IconComponent = React.ComponentType<{
  size?: number;
  strokeWidth?: number;
  className?: string;
}>;

interface EmptyStateAction {
  label: string;
  onPress: () => void;
}

interface EmptyStateProps {
  icon: IconComponent;
  title: string;
  description: string;
  action?: EmptyStateAction;
  secondaryAction?: EmptyStateAction;
  /** Space above the badge. Screens where this is the only content want more. */
  inset?: number;
}

/**
 * The shape every list falls back to when it has nothing to show: a badge, a
 * plain statement of what is missing, why, and the one action that fixes it.
 * A zero-value row is not an empty state.
 */
export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  secondaryAction,
  inset = 56,
}: EmptyStateProps) {
  return (
    <Animated.View
      entering={FadeInDown.duration(320)}
      className="items-center px-8"
      style={{ paddingTop: inset }}
    >
      <View className="w-[60px] h-[60px] rounded-[20px] bg-accent-soft items-center justify-center mb-5">
        <Icon size={26} strokeWidth={1.6} className="text-accent" />
      </View>

      <Text className="text-[17px] font-geist-semibold text-text text-center mb-2">{title}</Text>
      <Text className="text-[13px] font-geist text-text3 text-center leading-[20px] max-w-[288px]">
        {description}
      </Text>

      {action && (
        <Pressable
          onPress={() => {
            haptics.tap();
            action.onPress();
          }}
          accessibilityRole="button"
          className="mt-6 h-11 px-6 rounded-[22px] bg-accent items-center justify-center"
          style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
        >
          <Text className="text-[14px] font-geist-semibold text-accent-text">{action.label}</Text>
        </Pressable>
      )}

      {secondaryAction && (
        <Pressable
          onPress={() => {
            haptics.tap();
            secondaryAction.onPress();
          }}
          accessibilityRole="button"
          className="mt-3 py-2 px-3"
          style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
        >
          <Text className="text-[13px] font-geist-medium text-text3">{secondaryAction.label}</Text>
        </Pressable>
      )}
    </Animated.View>
  );
}
