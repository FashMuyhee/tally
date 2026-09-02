import { router, usePathname } from 'expo-router';
import * as Haptics from 'expo-haptics';
import {
  BarChart2Icon as BarChart2,
  HomeIcon as Home,
  PlusIcon as Plus,
  UserIcon as User,
  ReceiptTextIcon as ReceiptText,
} from 'lucide-nativewind';
import React from 'react';
import { Pressable, View } from 'react-native';
import { TabItem } from './TabItem';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/lib';
import { WalkthroughTarget } from '@/components/walkthrough';

const TABS = [
  { name: '/(tabs)', label: 'Home', Icon: Home },
  { name: '/(tabs)/activity', label: 'Activity', Icon: ReceiptText },
  { name: '/(tabs)/insights', label: 'Insights', Icon: BarChart2 },
  { name: '/(tabs)/profile', label: 'Profile', Icon: User },
];

/**
 * Custom bottom tab bar with a floating action button (FAB).
 * Handles navigation, active state highlights, and haptic feedback.
 */
export function TabBar() {
  const { tk } = useTheme();
  const insets = useSafeAreaInsets();
  const pathname = usePathname();
  const fabScale = useSharedValue(1);

  const fabStyle = useAnimatedStyle(() => ({
    transform: [{ scale: fabScale.value }],
  }));

  function isActive(name: string) {
    if (name === '/(tabs)') return pathname === '/' || pathname === '/(tabs)';
    return pathname.includes(name.replace('/(tabs)', ''));
  }

  function handleFabPress() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    fabScale.value = withSpring(0.92, { damping: 20, stiffness: 400 }, () => {
      fabScale.value = withSpring(1);
    });
    router.push('/(modals)/add-transaction' as never);
  }

  function handleTabPress(name: string) {
    router.push(name as never);
  }

  const bottom = insets.bottom + 16;

  return (
    <View
      className="absolute left-4 right-4 flex-row items-center"
      style={{ bottom }}
      pointerEvents="box-none"
    >
      {/* Left two tabs */}
      <View className="flex-1 flex-row bg-surface rounded-[28px] py-2 px-2 border border-border2 shadow-sm shadow-black/10 mr-[10px] elevation-4">
        {TABS.slice(0, 2).map(({ name, label, Icon }) => (
          <TabItem
            key={name}
            label={label}
            // @ts-ignore
            Icon={Icon}
            active={isActive(name)}
            onPress={() => handleTabPress(name)}
          />
        ))}
      </View>

      {/* FAB */}
      <WalkthroughTarget id="tab-fab">
        <Animated.View style={fabStyle}>
          <Pressable
            onPress={handleFabPress}
            accessibilityRole="button"
            accessibilityLabel="Add transaction"
            accessibilityHint="Opens the new expense or income form"
            className="w-14 h-14 rounded-full bg-accent items-center justify-center"
          >
            <Plus size={24} className="text-accent-text" strokeWidth={2.5} />
          </Pressable>
        </Animated.View>
      </WalkthroughTarget>

      {/* Right two tabs */}
      <View className="flex-1 flex-row bg-surface rounded-[28px] py-2 px-2 border border-border2 shadow-sm shadow-black/10 ml-[10px] elevation-4">
        {TABS.slice(2).map(({ name, label, Icon }) => (
          <TabItem
            key={name}
            label={label}
            // @ts-ignore
            Icon={Icon}
            active={isActive(name)}
            onPress={() => handleTabPress(name)}
          />
        ))}
      </View>
    </View>
  );
}
