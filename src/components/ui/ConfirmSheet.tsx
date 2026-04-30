import React, { useCallback, useEffect, useState } from 'react';
import {
  BackHandler,
  Modal,
  Pressable,
  Text,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { runOnJS } from 'react-native-worklets';
import { haptics } from '@/lib';

const ANIM_MS = 240;

interface ConfirmSheetProps {
  /** Controls visibility. */
  visible: boolean;
  /** Bold heading text. */
  title: string;
  /** Supporting body text shown below the title. */
  message: string;
  /** Label for the confirm button. Defaults to "Confirm". */
  confirmLabel?: string;
  /** When true, confirm button renders in the danger (red) style. */
  danger?: boolean;
  /** Called after the sheet animates out following a confirm tap. */
  onConfirm: () => void;
  /** Called after the sheet animates out following a cancel tap or backdrop press. */
  onCancel: () => void;
}

/**
 * On-brand bottom-sheet replacement for `Alert.alert` confirmation dialogs.
 * Animates in/out smoothly and handles the Android hardware back button.
 */
export function ConfirmSheet({
  visible,
  title,
  message,
  confirmLabel = 'Confirm',
  danger = false,
  onConfirm,
  onCancel,
}: ConfirmSheetProps) {
  const translateY = useSharedValue(300);
  const backdropOpacity = useSharedValue(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (visible) {
      setMounted(true);
      translateY.value = withTiming(0, { duration: ANIM_MS });
      backdropOpacity.value = withTiming(1, { duration: ANIM_MS });
    }
  }, [visible]);

  const dismiss = useCallback(
    (cb: () => void) => {
      translateY.value = withTiming(300, { duration: ANIM_MS });
      backdropOpacity.value = withTiming(0, { duration: ANIM_MS }, () => {
        runOnJS(setMounted)(false);
        runOnJS(cb)();
      });
    },
    [],
  );

  useEffect(() => {
    if (!visible) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      dismiss(onCancel);
      return true;
    });
    return () => sub.remove();
  }, [visible, dismiss, onCancel]);

  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: backdropOpacity.value,
  }));

  if (!mounted) return null;

  return (
    <Modal transparent visible={visible} statusBarTranslucent animationType="none">
      {/* Backdrop */}
      <TouchableWithoutFeedback onPress={() => dismiss(onCancel)}>
        <Animated.View
          className="absolute inset-0"
          style={[{ backgroundColor: 'rgba(0,0,0,0.45)' }, backdropStyle]}
        />
      </TouchableWithoutFeedback>

      {/* Sheet */}
      <Animated.View
        className="absolute bottom-0 left-0 right-0 bg-surface rounded-t-[28px] px-5 pb-10 pt-3"
        style={sheetStyle}
      >
        {/* Handle */}
        <View className="items-center mb-5">
          <View className="w-9 h-1 rounded-full bg-surface3" />
        </View>

        {/* Icon badge */}
        <View
          className={`w-12 h-12 rounded-[16px] items-center justify-center mb-4 self-center ${danger ? 'bg-neg-soft' : 'bg-surface3'}`}
        >
          <Text className={`text-[22px] ${danger ? 'text-neg' : 'text-text'}`}>
            {danger ? '!' : '?'}
          </Text>
        </View>

        <Text className="text-[20px] font-geist-bold text-text text-center mb-2">{title}</Text>
        <Text className="text-[14px] font-geist text-text2 text-center leading-[21px] mb-7">
          {message}
        </Text>

        <View className="gap-3">
          {/* Confirm */}
          <Pressable
            onPress={() => {
              haptics.error();
              dismiss(onConfirm);
            }}
            className={`h-14 rounded-[28px] items-center justify-center ${danger ? 'bg-neg' : 'bg-text'}`}
            style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}
          >
            <Text className={`text-[15px] font-geist-semibold ${danger ? 'text-white' : 'text-bg'}`}>
              {confirmLabel}
            </Text>
          </Pressable>

          {/* Cancel */}
          <Pressable
            onPress={() => dismiss(onCancel)}
            className="h-14 rounded-[28px] items-center justify-center bg-surface2"
            style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
          >
            <Text className="text-[15px] font-geist-semibold text-text2">Cancel</Text>
          </Pressable>
        </View>
      </Animated.View>
    </Modal>
  );
}
