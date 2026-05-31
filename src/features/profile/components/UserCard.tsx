import React, { useCallback } from 'react';
import { Text, View, Image, Pressable } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Card } from '@/components/ui';
import { useAvatar } from '@/features/profile/hooks';
import { haptics } from '@/lib';

type Props = {
  name: string;
  email: string;
  emailVerified: boolean;
  avatarSeed?: string | null;
  onPressAvatar?: () => void;
};

export function UserCard({ name, email, emailVerified, avatarSeed, onPressAvatar }: Props) {
  const avatarUrl = useAvatar(name, avatarSeed);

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
            <View className="flex-row items-center gap-[6px] mt-[2px]">
              <Text className="text-[12px] font-geist text-text3" numberOfLines={1}>
                {email}
              </Text>
              {emailVerified && (
                <View className="bg-pos-soft rounded-full px-[6px] py-[1px]">
                  <Text className="text-[10px] font-geist-semibold text-pos">Verified</Text>
                </View>
              )}
            </View>
          </View>
        </View>
      </Card>
    </Animated.View>
  );
}
