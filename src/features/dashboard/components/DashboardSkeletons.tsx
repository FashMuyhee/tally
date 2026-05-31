import React from 'react';
import { View } from 'react-native';
import { Shimmer, ShimmerRow } from '@/components/ui';

export function BalanceCardSkeleton() {
  return (
    <View className="bg-surface rounded-2xl p-4 gap-4">
      <View className="gap-2">
        <Shimmer height={12} width="40%" borderRadius={4} />
        <Shimmer height={28} width="70%" borderRadius={4} />
      </View>
      <View className="flex-row gap-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <View key={i} className="flex-1 gap-2">
            <Shimmer height={12} width="60%" borderRadius={4} />
            <Shimmer height={20} borderRadius={4} />
          </View>
        ))}
      </View>
    </View>
  );
}

export function BudgetProgressCardSkeleton() {
  return (
    <View className="bg-surface rounded-2xl p-4 gap-3">
      <View className="gap-2">
        <Shimmer height={12} width="40%" borderRadius={4} />
        <Shimmer height={24} width="50%" borderRadius={4} />
      </View>
      <Shimmer height={8} borderRadius={4} />
      <View className="flex-row justify-between">
        <Shimmer height={12} width="30%" borderRadius={4} />
        <Shimmer height={12} width="30%" borderRadius={4} />
      </View>
    </View>
  );
}

export function TopCategoriesCardSkeleton() {
  return (
    <View className="bg-surface rounded-2xl p-4 gap-4">
      <Shimmer height={16} width="50%" borderRadius={4} />
      {Array.from({ length: 3 }).map((_, i) => (
        <View key={i} className="flex-row items-center justify-between">
          <View className="flex-row items-center gap-3 flex-1">
            <Shimmer width={32} height={32} borderRadius={8} />
            <View className="gap-1 flex-1">
              <Shimmer height={12} width="60%" borderRadius={4} />
              <Shimmer height={10} width="40%" borderRadius={3} />
            </View>
          </View>
          <Shimmer height={16} width="50%" borderRadius={4} />
        </View>
      ))}
    </View>
  );
}

export function RecentActivityCardSkeleton() {
  return (
    <View className="bg-surface rounded-2xl p-4 gap-3">
      <Shimmer height={16} width="50%" borderRadius={4} />
      {Array.from({ length: 4 }).map((_, i) => (
        <ShimmerRow key={i} />
      ))}
    </View>
  );
}

export function DashboardSkeleton() {
  return (
    <View className="px-4 gap-4">
      <View className="gap-2 mb-2">
        <Shimmer height={24} width="50%" borderRadius={4} />
        <Shimmer height={12} width="40%" borderRadius={4} />
      </View>
      <BalanceCardSkeleton />
      <BudgetProgressCardSkeleton />
      <TopCategoriesCardSkeleton />
      <RecentActivityCardSkeleton />
    </View>
  );
}
