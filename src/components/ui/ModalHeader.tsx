import { router } from 'expo-router';
import { ArrowLeftIcon as ArrowLeft, XIcon as X } from 'lucide-nativewind';
import React from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { haptics } from '@/lib';

type ActionVariant = 'icon' | 'label';

interface HeaderAction {
  /** Icon component (from lucide-nativewind) or a label string */
  icon?: React.ComponentType<{ size?: number; strokeWidth?: number; className?: string }>;
  label?: string;
  onPress: () => void;
  loading?: boolean;
  destructive?: boolean;
  disabled?: boolean;
  /** Required for icon-only actions, which otherwise expose no accessible name. */
  accessibilityLabel?: string;
}

interface ModalHeaderProps {
  /** 'back' renders an arrow, 'close' renders an X */
  dismissVariant?: 'back' | 'close';
  title?: string;
  right?: HeaderAction;
  /** Extra class applied to the outer row */
  className?: string;
}

/** Reusable modal / screen header with dismiss button, centred title and optional right action. */
export function ModalHeader({
  dismissVariant = 'back',
  title,
  right,
  className = '',
}: ModalHeaderProps) {
  const DismissIcon = dismissVariant === 'close' ? X : ArrowLeft;
  const dismissSize = dismissVariant === 'close' ? 16 : 20;
  const dismissShape =
    dismissVariant === 'close'
      ? 'w-9 h-9 rounded-full bg-surface3'
      : 'w-10 h-10 rounded-[10px] bg-surface2';

  return (
    <View className={`flex-row items-center px-5 pt-2 pb-4 ${className}`}>
      <Pressable
        onPress={() => {
          haptics.tap();
          router.back();
        }}
        accessibilityRole="button"
        accessibilityLabel={dismissVariant === 'close' ? 'Close' : 'Go back'}
        className={`${dismissShape} items-center justify-center`}
      >
        <DismissIcon size={dismissSize} className="text-text" strokeWidth={2} />
      </Pressable>

      {title ? (
        <Text className="flex-1 text-center text-[16px] font-geist-semibold text-text">
          {title}
        </Text>
      ) : (
        <View className="flex-1" />
      )}

      {right ? (
        <Pressable
          onPress={right.onPress}
          disabled={right.disabled || right.loading}
          accessibilityRole="button"
          accessibilityLabel={right.accessibilityLabel ?? right.label}
          accessibilityState={{
            disabled: !!(right.disabled || right.loading),
            busy: !!right.loading,
          }}
          className={`items-center justify-center ${
            right.label
              ? 'flex-row gap-[6px] px-[14px] py-[7px] bg-surface2 rounded-[10px]'
              : right.destructive
                ? 'w-9 h-9 rounded-full bg-neg-soft'
                : 'w-10 h-10 rounded-[10px] bg-surface2'
          }`}
        >
          {right.loading ? (
            <ActivityIndicator size="small" />
          ) : right.label ? (
            <>
              {right.icon && <right.icon size={14} className="text-text" strokeWidth={2.5} />}
              <Text className="text-[13px] font-geist-semibold text-text">{right.label}</Text>
            </>
          ) : right.icon ? (
            <right.icon
              size={15}
              className={right.destructive ? 'text-neg' : 'text-text2'}
              strokeWidth={2}
            />
          ) : null}
        </Pressable>
      ) : /* Spacer to keep title centred when no right action */
      dismissVariant === 'close' ? (
        <View className="w-9" />
      ) : (
        <View className="w-10" />
      )}
    </View>
  );
}
