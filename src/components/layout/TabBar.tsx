import { router, usePathname } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { BarChart2, Home, Plus, User, Wallet } from 'lucide-react-native';
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/lib';

const TABS = [
  { name: '/(tabs)', label: 'Home', Icon: Home },
  { name: '/(tabs)/wallet', label: 'Wallet', Icon: Wallet },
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
    router.push('/(modals)/add-expense' as never);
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
        {TABS.slice(0, 2).map(({ name, label, Icon }) => {
          const active = isActive(name);
          return (
            <Pressable
              key={name}
              onPress={() => handleTabPress(name)}
              className={`flex-1 items-center py-[6px] rounded-[20px] will-change-variable ${active ? 'bg-accent-soft' : 'bg-transparent'}`}
            >
              <Icon size={20} className={active ? 'text-accent' : 'text-text3'} strokeWidth={2} />
              <Text
                className={`text-[10px] font-geist-medium will-change-variable ${active ? 'text-accent' : 'text-text3'} mt-[2px]`}
              >
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* FAB */}
      <Animated.View style={fabStyle}>
        <Pressable
          onPress={handleFabPress}
          className="w-14 h-14 rounded-full bg-accent items-center justify-center shadow-lg shadow-accent/40 elevation-8"
        >
          <Plus size={24} className="text-accent-text" strokeWidth={2.5} />
        </Pressable>
      </Animated.View>

      {/* Right two tabs */}
      <View className="flex-1 flex-row bg-surface rounded-[28px] py-2 px-2 border border-border2 shadow-sm shadow-black/10 ml-[10px] elevation-4">
        {TABS.slice(2).map(({ name, label, Icon }) => {
          const active = isActive(name);
          return (
            <Pressable
              key={name}
              onPress={() => handleTabPress(name)}
              className={`flex-1 items-center py-[6px] rounded-[20px] ${active ? 'bg-accent-soft' : 'bg-transparent'}`}
            >
              <Icon size={20} className={active ? 'text-accent' : 'text-text3'} strokeWidth={2} />
              <Text
                className={`text-[10px] font-geist-medium ${active ? 'text-accent' : 'text-text3'} mt-[2px]`}
              >
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
