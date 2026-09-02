import React from 'react';
import { Text, View } from 'react-native';
import { AppSwitch } from '@/components/ui';

interface Props {
  title: string;
  subtitle: string;
  value: boolean;
  onChange: (v: boolean) => void;
}

/** Card row with a title, an explanation of what the toggle does, and a switch. */
export function BudgetSwitchRow({ title, subtitle, value, onChange }: Props) {
  return (
    <View className="bg-surface rounded-[18px] border border-border">
      <View className="flex-row items-center p-[14px] gap-3">
        <View className="flex-1">
          <Text className="text-[14px] font-geist-medium text-text">{title}</Text>
          <Text className="text-[12px] font-geist text-text3 mt-[2px]">{subtitle}</Text>
        </View>
        <AppSwitch value={value} onValueChange={onChange} />
      </View>
    </View>
  );
}
