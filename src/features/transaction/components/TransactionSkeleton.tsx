import React from 'react';
import { View } from 'react-native';
import { Shimmer, ShimmerCard } from '@/components/ui';

export function TransactionDetailSkeleton() {
  return (
    <View className="px-5">
      <View className="bg-surface rounded-2xl p-6 gap-4 mb-4">
        <View className="items-center gap-3">
          <Shimmer width={56} height={56} borderRadius={12} />
          <View className="items-center gap-2">
            <Shimmer height={20} width="60%" borderRadius={4} />
            <Shimmer height={28} width="50%" borderRadius={4} />
          </View>
          <Shimmer height={12} width="40%" borderRadius={4} />
        </View>
      </View>

      <ShimmerCard />
      <ShimmerCard />

      <View className="flex-row gap-2.5 justify-center mt-4">
        <Shimmer width="48%" height={48} borderRadius={16} />
      </View>
    </View>
  );
}

export function TransactionEditSkeleton() {
  return (
    <View className="px-5 gap-4">
      <View className="gap-3">
        <Shimmer height={12} width="30%" borderRadius={4} />
        <Shimmer height={52} borderRadius={16} />
      </View>
      <View className="gap-3">
        <Shimmer height={12} width="30%" borderRadius={4} />
        <Shimmer height={52} borderRadius={16} />
      </View>
      <View className="gap-3">
        <Shimmer height={12} width="30%" borderRadius={4} />
        <Shimmer height={52} borderRadius={16} />
      </View>
      <View className="gap-3">
        <Shimmer height={12} width="30%" borderRadius={4} />
        <Shimmer height={100} borderRadius={16} />
      </View>
    </View>
  );
}
