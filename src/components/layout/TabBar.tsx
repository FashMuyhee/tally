import { router, usePathname } from 'expo-router';
import * as Haptics from 'expo-haptics';
import {
  BarChart2,
  Home,
  Plus,
  User,
  Wallet,
} from 'lucide-react-native';
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../lib/theme';

const TABS = [
  { name: '/(tabs)/', label: 'Home', Icon: Home },
  { name: '/(tabs)/wallet', label: 'Wallet', Icon: Wallet },
  { name: '/(tabs)/insights', label: 'Insights', Icon: BarChart2 },
  { name: '/(tabs)/profile', label: 'Profile', Icon: User },
];

export function TabBar() {
  const { tk } = useTheme();
  const insets = useSafeAreaInsets();
  const pathname = usePathname();
  const fabScale = useSharedValue(1);
  const [fabRotated, setFabRotated] = useState(false);

  const fabStyle = useAnimatedStyle(() => ({
    transform: [{ scale: fabScale.value }],
  }));

  function isActive(name: string) {
    if (name === '/(tabs)/') return pathname === '/' || pathname === '/(tabs)';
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
      style={{
        position: 'absolute',
        bottom,
        left: 16,
        right: 16,
        flexDirection: 'row',
        alignItems: 'center',
      }}
      pointerEvents="box-none"
    >
      {/* Left two tabs */}
      <View
        style={{
          flex: 1,
          flexDirection: 'row',
          backgroundColor: tk.surface,
          borderRadius: 28,
          paddingVertical: 8,
          paddingHorizontal: 8,
          borderWidth: 1,
          borderColor: tk.border2,
          shadowColor: '#000',
          shadowOpacity: 0.08,
          shadowRadius: 16,
          shadowOffset: { width: 0, height: 4 },
          elevation: 8,
          marginRight: 10,
        }}
      >
        {TABS.slice(0, 2).map(({ name, label, Icon }) => {
          const active = isActive(name);
          return (
            <Pressable
              key={name}
              onPress={() => handleTabPress(name)}
              style={{
                flex: 1,
                alignItems: 'center',
                paddingVertical: 6,
                borderRadius: 20,
                backgroundColor: active ? tk.accentSoft : 'transparent',
              }}
            >
              <Icon size={20} color={active ? tk.accent : tk.text3} strokeWidth={2} />
              <Text
                style={{
                  fontSize: 10,
                  fontFamily: 'Geist-Medium',
                  color: active ? tk.accent : tk.text3,
                  marginTop: 2,
                }}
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
          style={{
            width: 56,
            height: 56,
            borderRadius: 28,
            backgroundColor: tk.accent,
            alignItems: 'center',
            justifyContent: 'center',
            shadowColor: tk.accent,
            shadowOpacity: 0.4,
            shadowRadius: 12,
            shadowOffset: { width: 0, height: 4 },
            elevation: 8,
          }}
        >
          <Plus size={24} color={tk.accentText} strokeWidth={2.5} />
        </Pressable>
      </Animated.View>

      {/* Right two tabs */}
      <View
        style={{
          flex: 1,
          flexDirection: 'row',
          backgroundColor: tk.surface,
          borderRadius: 28,
          paddingVertical: 8,
          paddingHorizontal: 8,
          borderWidth: 1,
          borderColor: tk.border2,
          shadowColor: '#000',
          shadowOpacity: 0.08,
          shadowRadius: 16,
          shadowOffset: { width: 0, height: 4 },
          elevation: 8,
          marginLeft: 10,
        }}
      >
        {TABS.slice(2).map(({ name, label, Icon }) => {
          const active = isActive(name);
          return (
            <Pressable
              key={name}
              onPress={() => handleTabPress(name)}
              style={{
                flex: 1,
                alignItems: 'center',
                paddingVertical: 6,
                borderRadius: 20,
                backgroundColor: active ? tk.accentSoft : 'transparent',
              }}
            >
              <Icon size={20} color={active ? tk.accent : tk.text3} strokeWidth={2} />
              <Text
                style={{
                  fontSize: 10,
                  fontFamily: 'Geist-Medium',
                  color: active ? tk.accent : tk.text3,
                  marginTop: 2,
                }}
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
