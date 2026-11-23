import type { Tabs } from 'expo-router';
import {
  BarChart2Icon as BarChart2,
  HomeIcon as Home,
  PlusIcon as Plus,
  UserIcon as User,
  ReceiptTextIcon as ReceiptText,
} from 'lucide-nativewind';
import React from 'react';
import { InteractionManager, Pressable, View } from 'react-native';
import { TabItem } from './TabItem';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { haptics, pushOnce, useTheme } from '@/lib';
import { WalkthroughTarget } from '@/components/walkthrough';

/** The props the tab navigator hands its `tabBar`, without importing its package directly. */
type TabBarProps = Parameters<NonNullable<React.ComponentProps<typeof Tabs>['tabBar']>>[0];

const TABS = [
  { name: 'index', label: 'Home', Icon: Home },
  { name: 'activity', label: 'Activity', Icon: ReceiptText },
  { name: 'insights', label: 'Insights', Icon: BarChart2 },
  { name: 'profile', label: 'Profile', Icon: User },
];

/** Height of the pills themselves, border included. */
const BAR_HEIGHT = 66;
/** How far above the bar content starts to fade out. */
const FADE = 36;

/** Most-visited first, so the likeliest next tap is ready soonest. */
const PRELOAD_ORDER = ['activity', 'insights', 'profile'];
/** Let launch, the splash and Home's count-up finish before building more. */
const PRELOAD_START_MS = 1500;
/** Room between builds for a scroll or tap to get the JS thread. */
const PRELOAD_GAP_MS = 400;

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
 *
 * Driven by the tab navigator's own state and `navigation`, not the URL. A
 * `router.push('/(tabs)/activity')` per tap resolved the href through linking
 * on every press and re-rendered the bar on every pathname change anywhere in
 * the app; `navigate` to a route name is a plain jump between mounted tabs.
 */
export function TabBar({ state, navigation }: TabBarProps) {
  const { tk } = useTheme();
  const insets = useSafeAreaInsets();
  const focusedName = state.routes[state.index]?.name;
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

  // The first visit to a lazy tab built its whole screen at the tap — 0.5–1.1s
  // of JS on a Pixel 8 against ~0.14s for every later visit. Build the others
  // in the background once launch has settled, one per idle window, so the
  // first switch is as quick as the rest. Lazy still keeps them off launch.
  const focusedRef = React.useRef(focusedName);
  focusedRef.current = focusedName;
  React.useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout>;
    const queue = PRELOAD_ORDER.slice();

    function next() {
      if (cancelled) return;
      const name = queue.shift();
      if (!name) return;
      InteractionManager.runAfterInteractions(() => {
        if (cancelled) return;
        if (focusedRef.current !== name) navigation.preload(name);
        timer = setTimeout(next, PRELOAD_GAP_MS);
      });
    }

    timer = setTimeout(next, PRELOAD_START_MS);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [navigation]);

  function isActive(name: string) {
    return focusedName === name;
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
    pushOnce('/(modals)/add-transaction' as never);
  }

  function handleTabPress(name: string) {
    const route = state.routes.find((r) => r.name === name);
    if (!route) return;
    const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
    if (focusedName === name || event.defaultPrevented) return;
    haptics.select();
    navigation.navigate(name);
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
