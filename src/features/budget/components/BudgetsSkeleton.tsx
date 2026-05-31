import React from 'react';
import { View } from 'react-native';
import { ShimmerRow } from '@/components/ui';

export function BudgetsSkeleton() {
  return (
    <View className="gap-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <ShimmerRow key={i} />
      ))}
    </View>
  );
}
