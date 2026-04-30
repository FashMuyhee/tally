import React from 'react';
import { Text, View } from 'react-native';
import { AppSwitch } from '@/components/ui';

interface Props {
  value: boolean;
  onChange: (v: boolean) => void;
}

/** Card row with a toggle to carry unspent budget to the next month. */
export function RollOverRow({ value, onChange }: Props) {
  return (
    <View className="bg-surface rounded-[18px] border border-border">
      <View className="flex-row items-center p-[14px]">
        <View className="flex-1">
          <Text className="text-[14px] font-geist-medium text-text">Roll over unused</Text>
          <Text className="text-[12px] font-geist text-text3 mt-[2px]">
            Carry unspent amount to next month
          </Text>
        </View>
        <AppSwitch value={value} onValueChange={onChange} />
      </View>
    </View>
  );
}
