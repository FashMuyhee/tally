import React from 'react';
import { View } from 'react-native';
import { Shimmer, ShimmerCard, ShimmerRow } from '@/components/ui';

export function BudgetDetailSkeleton() {
  return (
    <View className="px-5">
      <View className="rounded-2xl p-4 mb-4 items-center">
        <Shimmer width={120} height={120} borderRadius={60} />
      </View>

      <ShimmerCard />
      <ShimmerCard />

      <View className="gap-3 mt-4">
        <Shimmer height={14} width="30%" borderRadius={4} />
        {Array.from({ length: 5 }).map((_, i) => (
          <ShimmerRow key={i} />
        ))}
      </View>
    </View>
  );
}
