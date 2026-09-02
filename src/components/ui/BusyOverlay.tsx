import React, { useEffect } from 'react';
import { ActivityIndicator, BackHandler, Modal, Text, View } from 'react-native';
import { useTheme } from '@/lib';

interface BusyOverlayProps {
  visible: boolean;
  title: string;
  message?: string;
}

/**
 * Full-screen, non-dismissable cover for work the user must not interrupt or
 * navigate away from. There is no cancel and no backdrop press, and it
 * swallows the Android back button for as long as it is up.
 */
export function BusyOverlay({ visible, title, message }: BusyOverlayProps) {
  const { tk } = useTheme();

  useEffect(() => {
    if (!visible) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => true);
    return () => sub.remove();
  }, [visible]);

  if (!visible) return null;

  return (
    <Modal transparent visible statusBarTranslucent animationType="fade">
      <View
        className="flex-1 items-center justify-center px-10"
        style={{ backgroundColor: 'rgba(0,0,0,0.55)' }}
      >
        <View className="w-full max-w-[300px] rounded-[24px] bg-surface border border-border2 px-6 py-8 items-center">
          <ActivityIndicator color={tk.accent} size="large" />
          <Text className="mt-5 text-[16px] font-geist-semibold text-text text-center">
            {title}
          </Text>
          {message && (
            <Text className="mt-2 text-[13px] font-geist text-text3 text-center leading-[20px]">
              {message}
            </Text>
          )}
        </View>
      </View>
    </Modal>
  );
}
