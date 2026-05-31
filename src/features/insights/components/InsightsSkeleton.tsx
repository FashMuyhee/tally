import React from 'react';
import { View } from 'react-native';
import { Shimmer, ShimmerCard } from '@/components/ui';

export function InsightsSkeleton() {
  return (
    <View className="gap-4">
      <ShimmerCard />
      <View className="bg-surface rounded-2xl p-4 gap-3">
        <Shimmer height={16} width="50%" borderRadius={4} />
        <Shimmer height={200} borderRadius={8} />
        <View className="flex-row justify-between">
          <Shimmer height={12} width="25%" borderRadius={4} />
          <Shimmer height={12} width="25%" borderRadius={4} />
        </View>
      </View>
      <ShimmerCard />
      <ShimmerCard />
    </View>
  );
}
