import React from 'react';
import { Text, View } from 'react-native';
import { SparklesIcon as Sparkles } from 'lucide-nativewind';
import Animated, { FadeInDown } from 'react-native-reanimated';

type Props = {
  text: string;
};

export function InsightCard({ text }: Props) {
  return (
    <Animated.View entering={FadeInDown.delay(200).duration(300)}>
      <View className="rounded-[20px] bg-accent-soft border border-accent/20 p-[18px]">
        <View className="flex-row items-center gap-[10px] mb-[10px]">
          <View className="w-8 h-8 rounded-[10px] bg-accent items-center justify-center">
            <Sparkles size={16} className="text-accent-text" strokeWidth={2} />
          </View>
          <Text className="text-[11px] font-geist-semibold text-accent tracking-[0.8px] uppercase">
            Insight
          </Text>
        </View>
        <Text className="text-[14px] font-geist text-text leading-[21px]">{text}</Text>
      </View>
    </Animated.View>
  );
}
