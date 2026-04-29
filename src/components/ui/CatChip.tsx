import {
  CarIcon as Car,
  CreditCardIcon as CreditCard,
  HeartIcon as Heart,
  HomeIcon as Home,
  MoreHorizontalIcon as MoreHorizontal,
  PlayIcon as Play,
  ShoppingBagIcon as ShoppingBag,
  ShoppingCartIcon as ShoppingCart,
  TrendingUpIcon as TrendingUp,
  ZapIcon as Zap,
} from 'lucide-nativewind';
import React from 'react';
import { View } from 'react-native';

// Icon names are stored as strings in the DB — this map resolves them to Lucide components.
const ICON_MAP: Record<
  string,
  React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>
> = {
  ShoppingCart,
  Car,
  Home,
  Play,
  Bag: ShoppingBag,
  ShoppingBag,
  Heart,
  CreditCard,
  TrendingUp,
  MoreHorizontal,
  Zap,
};

interface CatChipProps {
  icon: string;
  color: string;
  softColor: string;
  size?: number;
  radius?: number;
}

export function CatChip({ icon, color, softColor, size = 40, radius = 12 }: CatChipProps) {
  const IconComp = ICON_MAP[icon] ?? MoreHorizontal;
  const iconSize = Math.round(size * 0.48);

  return (
    <View
      className="items-center justify-center"
      style={{
        width: size,
        height: size,
        borderRadius: radius,
        backgroundColor: softColor,
      }}
    >
      <IconComp size={iconSize} color={color} strokeWidth={2} />
    </View>
  );
}
