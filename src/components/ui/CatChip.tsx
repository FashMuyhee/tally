import {
  BabyIcon as Baby,
  BookOpenIcon as BookOpen,
  BriefcaseIcon as Briefcase,
  CarIcon as Car,
  CoffeeIcon as Coffee,
  CreditCardIcon as CreditCard,
  DumbbellIcon as Dumbbell,
  GiftIcon as Gift,
  HeartIcon as Heart,
  HomeIcon as Home,
  LandmarkIcon as Landmark,
  MoreHorizontalIcon as MoreHorizontal,
  MusicIcon as Music,
  PiggyBankIcon as PiggyBank,
  PlaneIcon as Plane,
  PlayIcon as Play,
  ScissorsIcon as Scissors,
  ShoppingBagIcon as ShoppingBag,
  ShoppingCartIcon as ShoppingCart,
  SmartphoneIcon as Smartphone,
  TrendingUpIcon as TrendingUp,
  UtensilsIcon as Utensils,
  WalletIcon as Wallet,
  WineIcon as Wine,
  ZapIcon as Zap,
  ShirtIcon as Shirt,
  WifiIcon as Wifi,
  SchoolIcon as School,
  PodcastIcon as Podcast,
  HeartHandshakeIcon as HeartHandshake,
  CookingPotIcon as CookingPot,
  ReceiptIcon as Receipt,
} from 'lucide-nativewind';
import React from 'react';
import { View } from 'react-native';

/** Icon names are stored as strings in the DB — this map resolves them to Lucide components. */
export const ICON_MAP: Record<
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
  Utensils,
  Plane,
  Coffee,
  Briefcase,
  Gift,
  BookOpen,
  Music,
  Dumbbell,
  Baby,
  PiggyBank,
  Smartphone,
  Wine,
  Scissors,
  Wallet,
  Shirt,
  Landmark,
  Wifi,
  School,
  Podcast,
  HeartHandshake,
  CookingPot,
  Receipt,
};

/** Ordered list of icon names used by the icon picker. Excludes the legacy 'Bag' alias. */
export const ICON_NAMES = Object.keys(ICON_MAP).filter((k) => k !== 'Bag');

interface CatChipProps {
  icon: string;
  color: string;
  softColor: string;
  size?: number;
  radius?: number;
}

function CatChipBase({ icon, color, softColor, size = 40, radius = 12 }: CatChipProps) {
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

/** Memoised: rendered once per row/chip, and its props are all primitives. */
export const CatChip = React.memo(CatChipBase);
