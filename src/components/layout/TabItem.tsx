import React from 'react';
import { Text } from 'react-native';
import { LucideIcon } from 'lucide-nativewind';
import { cn } from '@/lib';
import { PressableScale } from '@/components/ui';

interface TabItemProps {
  label: string;
  Icon: LucideIcon;
  active: boolean;
  onPress: () => void;
}

/**
 * A single tab item used in the TabBar. At least 48pt tall, so the whole pill
 * segment is the target and not just the icon.
 */
export function TabItem({ label, Icon, active, onPress }: TabItemProps) {
  return (
    <PressableScale
      scaleTo={0.92}
      style={{ flex: 1 }}
      onPress={onPress}
      accessibilityRole="tab"
      accessibilityLabel={label}
      accessibilityState={{ selected: active }}
      className={cn(
        'min-h-[48px] items-center justify-center rounded-[20px]',
        active ? 'bg-accent-soft' : 'bg-transparent',
      )}
    >
      <Icon size={20} className={cn('', active ? 'text-accent' : 'text-text3')} strokeWidth={2} />
      <Text
        className={cn(
          'text-[10px] font-geist-medium mt-[2px] ',
          active ? 'text-accent' : 'text-text3',
        )}
      >
        {label}
      </Text>
    </PressableScale>
  );
}
