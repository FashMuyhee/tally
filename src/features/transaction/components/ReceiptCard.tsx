import { CameraIcon as Camera } from 'lucide-nativewind';
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { haptics } from '@/lib';

export function ReceiptCard() {
  return (
    <View className="bg-surface rounded-[20px] border border-border p-4 mb-6">
      <Text className="text-[11px] font-geist-semibold text-text3 uppercase tracking-[0.8px] mb-3">
        Receipt
      </Text>
      <Pressable
        onPress={() => haptics.tap()}
        className="h-[100px] rounded-xl border-[1.5px] border-border2 border-dashed items-center justify-center gap-1.5"
      >
        <Camera size={20} className="text-text3" strokeWidth={2} />
        <Text className="text-[13px] font-geist-medium text-text3">+ Attach photo</Text>
      </Pressable>
    </View>
  );
}
