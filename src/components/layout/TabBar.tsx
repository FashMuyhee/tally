import { router, usePathname } from 'expo-router';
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
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { haptics, useTheme } from '@/lib';
import { WalkthroughTarget } from '@/components/walkthrough';

const TABS = [
  { name: '/(tabs)', label: 'Home', Icon: Home },
  { name: '/(tabs)/activity', label: 'Activity', Icon: ReceiptText },
  { name: '/(tabs)/insights', label: 'Insights', Icon: BarChart2 },
  { name: '/(tabs)/profile', label: 'Profile', Icon: User },
];

/** Height of the pills themselves, border included. */
const BAR_HEIGHT = 66;
/** How far above the bar content starts to fade out. */
const FADE = 36;

const PRESS = { damping: 40, stiffness: 700, mass: 0.6 };
const RELEASE = { damping: 14, stiffness: 300, mass: 0.7 };

/**
 * Distance from the screen's bottom edge to the bar. With a home indicator the
 * bar sits just above it, as the system's own floating tab bar does, instead
 * of a full inset plus margin clear of it — that left the bar floating high
 * with a band of dead space underneath.
 */
function barBottom(inset: number) {
  return inset > 0 ? inset - 8 : 12;
}

/** Space a scrolling tab screen must leave at its end so the last row clears the bar. */
export function useTabBarInset() {
  const insets = useSafeAreaInsets();
  return barBottom(insets.bottom) + BAR_HEIGHT + 20;
}

/**
 * Custom bottom tab bar with a floating action button (FAB).
 * Handles navigation, active state highlights, and haptic feedback.
 */
export function TabBar() {
  const { tk } = useTheme();
  const insets = useSafeAreaInsets();
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();
  const fabScale = useSharedValue(1);
  const fabTurn = useSharedValue(0);

  const fabStyle = useAnimatedStyle(() => ({
    transform: [{ scale: fabScale.value }],
  }));
  // A plus turned a quarter is still a plus, so the spin reads as life, not
  // as the icon changing meaning.
  const iconStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${fabTurn.value * 90}deg` }],
  }));

  function isActive(name: string) {
    if (name === '/(tabs)') return pathname === '/' || pathname === '/(tabs)';
    return pathname.includes(name.replace('/(tabs)', ''));
  }

  function handleFabPressIn() {
    if (reduceMotion) return;
    fabScale.value = withSpring(0.88, PRESS);
    fabTurn.value = withSpring(1, RELEASE);
  }

  function handleFabPressOut() {
    fabScale.value = withSpring(1, RELEASE);
    fabTurn.value = withSpring(0, RELEASE);
  }

  function handleFabPress() {
    haptics.select();
    router.push('/(modals)/add-transaction' as never);
  }

  function handleTabPress(name: string) {
    router.push(name as never);
  }

  const bottom = barBottom(insets.bottom);

  return (
    <View
      className="absolute left-0 right-0 bottom-0"
      style={{ height: bottom + BAR_HEIGHT + FADE }}
      pointerEvents="box-none"
    >
      {/* Content scrolls under the bar and fades out rather than running into
          the pills' edges. Purely visual: touches pass straight through. */}
      <View pointerEvents="none" className="absolute inset-0">
        <Svg width="100%" height="100%">
          <Defs>
            <LinearGradient id="tabFade" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={tk.bg} stopOpacity={0} />
              <Stop offset="0.5" stopColor={tk.bg} stopOpacity={0.88} />
              <Stop offset="1" stopColor={tk.bg} stopOpacity={1} />
            </LinearGradient>
          </Defs>
          <Rect x="0" y="0" width="100%" height="100%" fill="url(#tabFade)" />
        </Svg>
      </View>

      <View
        className="absolute left-4 right-4 flex-row items-center"
        style={{ bottom }}
        pointerEvents="box-none"
      >
        {/* Left two tabs */}
        <View className="flex-1 flex-row bg-surface rounded-[28px] p-2 border border-border2 shadow-sm shadow-black/10 mr-[10px] elevation-4">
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
              onPressIn={handleFabPressIn}
              onPressOut={handleFabPressOut}
              hitSlop={6}
              accessibilityRole="button"
              accessibilityLabel="Add transaction"
              accessibilityHint="Opens the new expense or income form"
              className="w-14 h-14 rounded-full bg-accent items-center justify-center shadow-md shadow-black/20"
            >
              <Animated.View style={iconStyle}>
                <Plus size={24} className="text-accent-text" strokeWidth={2.5} />
              </Animated.View>
            </Pressable>
          </Animated.View>
        </WalkthroughTarget>

        {/* Right two tabs */}
        <View className="flex-1 flex-row bg-surface rounded-[28px] p-2 border border-border2 shadow-sm shadow-black/10 ml-[10px] elevation-4">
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
    </View>
  );
}
