import React, { useCallback } from 'react';
import { Text, View, Image, TouchableOpacity, Pressable } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Card } from '@/components/ui';
import { useAvatar } from '@/features/profile/hooks';
import { haptics } from '@/lib';

type Props = {
  name: string;
  avatarSeed?: string | null;
  localBackupLabel?: string | null;
  onlineBackupEnabled?: boolean;
  onPressAvatar?: () => void;
};

export function UserCard({
  name,
  avatarSeed,
  localBackupLabel,
  onlineBackupEnabled,
  onPressAvatar,
}: Props) {
  const avatarUrl = useAvatar(name, avatarSeed);

  const statusLabel = onlineBackupEnabled
    ? 'Local + Online backup'
    : localBackupLabel
      ? `Backed up ${localBackupLabel}`
      : null;

  const _onPressAvatar = useCallback(() => {
    haptics.tap();
    onPressAvatar?.();
  }, [onPressAvatar]);

  return (
    <Animated.View entering={FadeInDown.delay(50).duration(250)}>
      <Card padding={20}>
        <View className="flex-row items-center gap-[14px]">
          <Pressable
            onPress={_onPressAvatar}
            className="w-14 h-14 rounded-[18px] bg-surface3 items-center justify-center overflow-hidden"
          >
            <Image source={{ uri: avatarUrl }} className="w-full h-full" />
          </Pressable>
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
