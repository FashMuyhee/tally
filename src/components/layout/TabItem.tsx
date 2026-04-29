import React from 'react';
import { Pressable, Text } from 'react-native';
import { LucideIcon } from 'lucide-nativewind';
import { cn } from '@/lib';

interface TabItemProps {
  label: string;
  Icon: LucideIcon;
  active: boolean;
  onPress: () => void;
}

/**
 * A single tab item used in the TabBar.
 */
export function TabItem({ label, Icon, active, onPress }: TabItemProps) {
  return (
    <Pressable
      onPress={onPress}
      className={cn(
        'flex-1 items-center py-[6px] rounded-[20px] will-change-variable',
        active ? 'bg-accent-soft' : 'bg-transparent',
      )}
    >
      <Icon
        size={20}
        className={cn(
          'will-change-variable',
          active ? 'text-accent' : 'text-text3 dark:text-white',
        )}
        strokeWidth={2}
      />
      <Text
        className={cn(
          'text-[10px] font-geist-medium mt-[2px] will-change-variable',
          active ? 'text-accent' : 'text-text3 dark:text-white',
        )}
      >
        {label}
      </Text>
    </Pressable>
  );
}
