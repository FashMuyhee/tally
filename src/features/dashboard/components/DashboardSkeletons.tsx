import React from 'react';
import { View } from 'react-native';
import { Shimmer, ShimmerRow } from '@/components/ui';

/** Same slots as a carousel page, so nothing jumps when the real card lands. */
export function BalanceCarouselSkeleton() {
  return (
    <View className="bg-surface rounded-[28px] px-6 pt-5 pb-6">
      <Shimmer height={11} width="38%" borderRadius={4} />
      <View className="mt-4">
        <Shimmer height={40} width="68%" borderRadius={8} />
      </View>
      <View className="mt-4">
        <Shimmer height={26} width="55%" borderRadius={13} />
      </View>
      <View className="mt-5 pt-4 flex-row gap-6">
        <View className="flex-1 gap-2">
          <Shimmer height={10} width="50%" borderRadius={4} />
          <Shimmer height={16} width="70%" borderRadius={4} />
        </View>
        <View className="flex-1 gap-2">
          <Shimmer height={10} width="50%" borderRadius={4} />
          <Shimmer height={16} width="70%" borderRadius={4} />
        </View>
      </View>
    </View>
  );
}

export function BudgetProgressCardSkeleton() {
  return (
    <View className="bg-surface rounded-[24px] p-[18px] gap-3">
      <View className="flex-row justify-between">
        <Shimmer height={12} width="38%" borderRadius={4} />
        <Shimmer height={12} width="18%" borderRadius={4} />
      </View>
      <Shimmer height={26} width="45%" borderRadius={6} />
      <Shimmer height={12} width="55%" borderRadius={4} />
      <View className="mt-4">
        <Shimmer height={10} borderRadius={5} />
      </View>
    </View>
  );
}

export function TransactionListSkeleton() {
  return (
    <View className="bg-surface rounded-[24px] p-4 gap-3">
      <Shimmer height={11} width="25%" borderRadius={4} />
      {Array.from({ length: 3 }).map((_, i) => (
        <ShimmerRow key={i} />
      ))}
    </View>
  );
}

export function DashboardSkeleton() {
  return (
    <View className="px-4 gap-3">
      <BalanceCarouselSkeleton />
      <BudgetProgressCardSkeleton />
      <View className="mt-4">
        <TransactionListSkeleton />
      </View>
    </View>
  );
}
