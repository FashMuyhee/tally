import React from 'react';
import { View } from 'react-native';
import { ShimmerRow } from '@/components/ui';

export function ActivitySkeleton() {
  return (
    <View className="px-4 gap-3">
      {Array.from({ length: 8 }).map((_, i) => (
        <ShimmerRow key={i} />
      ))}
    </View>
  );
}
