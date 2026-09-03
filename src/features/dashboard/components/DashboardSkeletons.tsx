import React from 'react';
import { View } from 'react-native';
import { Shimmer, ShimmerRow } from '@/components/ui';

export function SpendHeroSkeleton() {
  return (
    <View className="bg-surface rounded-[28px] p-6 gap-3">
      <Shimmer height={12} width="45%" borderRadius={4} />
      <Shimmer height={40} width="65%" borderRadius={6} />
      <Shimmer height={12} width="35%" borderRadius={4} />
    </View>
  );
}

export function PaceBarSkeleton() {
  return (
    <View className="bg-surface rounded-2xl p-[18px] gap-[10px]">
      <View className="flex-row justify-between">
        <Shimmer height={12} width="40%" borderRadius={4} />
        <Shimmer height={12} width="18%" borderRadius={4} />
      </View>
      <Shimmer height={8} borderRadius={4} />
      <View className="flex-row justify-between">
        <Shimmer height={11} width="45%" borderRadius={4} />
        <Shimmer height={11} width="20%" borderRadius={4} />
      </View>
    </View>
  );
}

export function RecentActivityCardSkeleton() {
  return (
    <View className="bg-surface rounded-2xl p-4 gap-3">
      <Shimmer height={16} width="50%" borderRadius={4} />
      {Array.from({ length: 3 }).map((_, i) => (
        <ShimmerRow key={i} />
      ))}
    </View>
  );
}

export function DashboardSkeleton() {
  return (
    <View className="px-4 gap-4">
      <SpendHeroSkeleton />
      <PaceBarSkeleton />
      <RecentActivityCardSkeleton />
    </View>
  );
}
