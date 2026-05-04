import React, { useEffect, useRef } from 'react';
import { ActivityIndicator, Pressable, Text, View, Platform } from 'react-native';
import Animated, {
  SlideInUp,
  SlideOutUp,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DownloadIcon, RefreshCwIcon, CheckCircleIcon } from 'lucide-nativewind';
import { useTheme } from '@/lib/theme';
import { useAppUpdates } from '@/lib/updates';

function PulsingDot({ color }: { color: string }) {
  const opacity = useSharedValue(1);

  useEffect(() => {
    opacity.value = withRepeat(
      withSequence(withTiming(0.3, { duration: 600 }), withTiming(1, { duration: 600 })),
      -1,
      false
    );
  }, []);

  const style = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <Animated.View
      style={[{ width: 7, height: 7, borderRadius: 4, backgroundColor: color }, style]}
    />
  );
}

export function UpdateBanner() {
  const { tk } = useTheme();
  const insets = useSafeAreaInsets();
  const { isUpdateAvailable, isUpdatePending, isDownloading, download, apply } =
    useAppUpdates();

  const visible = isUpdateAvailable || isDownloading || isUpdatePending;

  if (!visible) return null;

  const top = insets.top + 12;

  function getContent() {
    if (isDownloading) {
      return {
        icon: <PulsingDot color={tk.accent} />,
        label: 'Downloading update…',
        action: null,
      };
    }
    if (isUpdatePending) {
      return {
        icon: <CheckCircleIcon size={15} color={tk.pos} />,
        label: 'Update ready',
        action: { label: 'Restart', onPress: apply },
      };
    }
    return {
      icon: <DownloadIcon size={15} color={tk.accent} />,
      label: 'Update available',
      action: { label: 'Install', onPress: download },
    };
  }

  const { icon, label, action } = getContent();

  return (
    <Animated.View
      entering={SlideInUp.springify().damping(20).stiffness(260)}
      exiting={SlideOutUp.duration(220)}
      style={{
        position: 'absolute',
        top,
        left: 16,
        right: 16,
        zIndex: 8888,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        backgroundColor: tk.surface,
        borderRadius: 100,
        paddingVertical: 10,
        paddingHorizontal: 16,
        borderWidth: 1,
        borderColor: tk.border2,
        ...Platform.select({
          ios: {
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.12,
            shadowRadius: 16,
          },
          android: { elevation: 8 },
        }),
      }}
    >
      {icon}

      <Text
        className="font-geist-medium text-text flex-1"
        style={{ fontSize: 13 }}
      >
        {label}
      </Text>

      {action && (
        <Pressable
          onPress={action.onPress}
          style={{
            backgroundColor: tk.accent,
            paddingHorizontal: 14,
            paddingVertical: 6,
            borderRadius: 100,
          }}
        >
          <Text
            className="font-geist-semibold"
            style={{ fontSize: 12, color: tk.accentText }}
          >
            {action.label}
          </Text>
        </Pressable>
      )}

      {isDownloading && (
        <ActivityIndicator size="small" color={tk.accent} />
      )}
    </Animated.View>
  );
}
