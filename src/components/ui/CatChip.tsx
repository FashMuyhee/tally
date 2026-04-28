import {
  Car,
  CreditCard,
  Heart,
  Home,
  MoreHorizontal,
  Play,
  ShoppingBag,
  ShoppingCart,
  TrendingUp,
  Zap,
} from 'lucide-react-native';
import React from 'react';
import { View } from 'react-native';

const ICON_MAP: Record<string, React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>> = {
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
      style={{
        width: size,
        height: size,
        borderRadius: radius,
        backgroundColor: softColor,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <IconComp size={iconSize} color={color} strokeWidth={2} />
    </View>
  );
}
