import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { ChevronRightIcon as ChevronRight } from 'lucide-nativewind';
import { AppSwitch } from '@/components/ui';
import { haptics } from '@/lib';

interface SettingsRowProps {
  icon: React.ReactNode;
  label: string;
  value?: string;
  isToggle?: boolean;
  toggleValue?: boolean;
  onToggleChange?: (v: boolean) => void;
  onPress?: () => void;
  danger?: boolean;
  showChevron?: boolean;
  last?: boolean;
}

export function SettingsRow({
  icon,
  label,
  value,
  isToggle,
  toggleValue,
  onToggleChange,
  onPress,
  danger,
  showChevron = true,
  last = false,
}: SettingsRowProps) {
  const _onPress = () => {
    haptics.tap();
    if (onPress) {
      onPress();
    }
  };

  return (
    <Pressable
      onPress={_onPress}
      disabled={isToggle}
      className={`flex-row items-center py-[13px] px-4 active:bg-surface2 ${last ? '' : 'border-b border-border'}`}
    >
      <View className="w-8 h-8 rounded-lg bg-surface2 items-center justify-center mr-3">
        {icon}
      </View>
      <Text className={`flex-1 text-[15px] font-geist ${danger ? 'text-neg' : 'text-text'}`}>
        {label}
      </Text>
      {isToggle ? (
        <AppSwitch value={!!toggleValue} onValueChange={onToggleChange ?? (() => {})} />
      ) : (
        <View className="flex-row items-center gap-1">
          {value && (
            <Text numberOfLines={1} className="text-[13px] font-geist text-text3">
              {value}
            </Text>
          )}
          {showChevron && !danger && (
            <ChevronRight size={16} className="text-text3" strokeWidth={2} />
          )}
        </View>
      )}
    </Pressable>
  );
}
