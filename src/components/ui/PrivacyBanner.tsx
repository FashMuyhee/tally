import React from 'react';
import { Text } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppStore } from '@/stores';
import { useTheme } from '@/lib/theme';

/**
 * A discreet pill shown in the top-right corner when Privacy Mode is active.
 * Small enough not to catch the eye of whoever you're showing the app to,
 * but visible enough for the owner to know it's on.
 */
export function PrivacyBanner() {
  const privacyMode = useAppStore((s) => s.privacyMode);
  const { tk } = useTheme();
  const insets = useSafeAreaInsets();

  if (!privacyMode) return null;

  return (
    <Animated.View
      entering={FadeIn.duration(300)}
      exiting={FadeOut.duration(200)}
      style={{
        position: 'absolute',
        top: insets.top + 10,
        right: 14,
        zIndex: 8000,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        backgroundColor: tk.surface3,
        borderRadius: 100,
        paddingVertical: 5,
        paddingHorizontal: 10,
        borderWidth: 1,
        borderColor: tk.border,
      }}
    >
      <Text style={{ fontSize: 10 }}>🛡️</Text>
      <Text
        style={{
          fontFamily: 'Geist-Medium',
          fontSize: 10,
          color: tk.text3,
          letterSpacing: 0.4,
        }}
      >
        DEMO
      </Text>
    </Animated.View>
  );
}
