import React from 'react';
import { Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Card } from '@/components/ui';

type Stat = { label: string; value: string };

type Props = {
  name: string;
  syncLabel?: string | null;
  stats: Stat[];
};

export function UserCard({ name, stats, syncLabel }: Props) {
  const initial = name.charAt(0).toUpperCase();

  return (
    <Animated.View entering={FadeInDown.delay(50).duration(250)}>
      <Card padding={20}>
        <View className="flex-row items-center gap-[14px] mb-4">
          <View className="w-14 h-14 rounded-[18px] bg-surface3 items-center justify-center">
            <Text className="text-[22px] font-geist-bold text-text">{initial}</Text>
          </View>
          <View className="flex-1">
            <Text className="text-[17px] font-geist-bold text-text">Hi, {name}</Text>
            {syncLabel && (
              <View className="flex-row items-center gap-[6px] mt-[2px]">
                <View className="w-[7px] h-[7px] rounded-full bg-pos" />
                <Text className="text-[12px] font-geist text-text3">{`Synced to ${syncLabel}`}</Text>
              </View>
            )}
          </View>
        </View>

        <View className="flex-row border-t border-border pt-[14px]">
          {stats.map((stat) => (
            <View key={stat.label} className="flex-1 items-center">
              <Text className="text-[15px] font-geist-mono-bold text-text tracking-[-0.5px]">
                {stat.value}
              </Text>
              <Text className="text-[11px] font-geist text-text3 mt-[2px]">{stat.label}</Text>
            </View>
          ))}
        </View>
      </Card>
    </Animated.View>
  );
}
