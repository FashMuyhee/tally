import { router } from 'expo-router';
import { SearchIcon as Search, ZapIcon as Zap } from 'lucide-nativewind';
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { haptics } from '@/lib';

export function SearchBar() {
  return (
    <Pressable
      onPress={() => {
        haptics.tap();
        router.push('/(modals)/search' as never);
      }}
      className="flex-row items-center mx-4 mb-3 px-3.5 py-3 rounded-2xl bg-surface2 gap-[10px]"
    >
      <Search size={16} className="text-text3" strokeWidth={2} />
      <View className="flex-1">
        <Text className="text-[15px] font-geist text-text3">Search transactions</Text>
      </View>
      <Zap size={16} className="text-accent" strokeWidth={2} />
    </Pressable>
  );
}
