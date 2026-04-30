import { router } from 'expo-router';
import React from 'react';
import Animated, { FadeInRight } from 'react-native-reanimated';
import { Card, SectionHeader } from '@/components/ui';
import { haptics } from '@/lib';
import { CategoryRow } from './CategoryRow';

type Category = {
  id: string;
  icon: string;
  color: string;
  softColor: string;
  name: string;
  pct: number;
  spent: number;
};

type Props = {
  categories: Category[];
  symbol: string;
};

export function TopCategoriesCard({ categories, symbol }: Props) {
  return (
    <Animated.View entering={FadeInRight.delay(200).duration(300)}>
      <SectionHeader
        title="Top Categories"
        action="See all"
        onAction={() => {
          haptics.tap();
          router.push('/(modals)/categories' as never);
        }}
      />
      <Card padding={0}>
        {categories.map((cat, i) => (
          <CategoryRow
            key={cat.id}
            icon={cat.icon}
            color={cat.color}
            softColor={cat.softColor}
            name={cat.name}
            pct={cat.pct}
            spent={cat.spent}
            symbol={symbol}
            showBorder={i < categories.length - 1}
            onPress={() => {
              haptics.tap();
              router.push(`/(modals)/categories/${cat.id}` as never);
            }}
          />
        ))}
      </Card>
    </Animated.View>
  );
}
