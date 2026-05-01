import React from 'react';
import { Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Card } from '@/components/ui';

type Props = {
  name: string;
  localBackupLabel?: string | null;
  onlineBackupEnabled?: boolean;
};

export function UserCard({ name, localBackupLabel, onlineBackupEnabled }: Props) {
  const initial = name.charAt(0).toUpperCase();

  const statusLabel = onlineBackupEnabled
    ? 'Local + Online backup'
    : localBackupLabel
      ? `Backed up ${localBackupLabel}`
      : null;

  return (
    <Animated.View entering={FadeInDown.delay(50).duration(250)}>
      <Card padding={20}>
        <View className="flex-row items-center gap-[14px]">
          <View className="w-14 h-14 rounded-[18px] bg-surface3 items-center justify-center">
            <Text className="text-[22px] font-geist-bold text-text">{initial}</Text>
          </View>
          <View className="flex-1">
            <Text className="text-[17px] font-geist-bold text-text">Hi, {name}</Text>
            {statusLabel && (
              <View className="flex-row items-center gap-[6px] mt-[2px]">
                <View className="w-[7px] h-[7px] rounded-full bg-pos" />
                <Text className="text-[12px] font-geist text-text3">{statusLabel}</Text>
              </View>
            )}
          </View>
        </View>
      </Card>
    </Animated.View>
  );
}
