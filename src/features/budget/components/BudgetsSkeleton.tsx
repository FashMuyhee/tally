import React from 'react';
import { View } from 'react-native';
import { ShimmerRow } from '@/components/ui';

export function BudgetsSkeleton() {
  return (
    <View className="gap-3 px-4">
      {Array.from({ length: 6 }).map((_, i) => (
        <ShimmerRow key={i} />
      ))}
    </View>
  );
}
