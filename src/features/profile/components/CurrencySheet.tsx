import { CheckIcon as Check, CoinsIcon as Coins } from 'lucide-nativewind';
import React, { useCallback, useEffect, useState } from 'react';
import {
  BackHandler,
  Modal,
  Pressable,
  ScrollView,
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
import { haptics, useTheme } from '@/lib';
import { CURRENCIES } from '../constants';
import { Dimensions } from 'react-native';

const ANIM_MS = 240;

interface CurrencySheetProps {
  visible: boolean;
  /** Currently active currency code, e.g. "NGN". */
  currentCode: string;
  /** Called with the newly selected currency code + symbol after the user confirms. */
  onSelect: (code: string, symbol: string) => void;
  onClose: () => void;
}

const SCREEN_HEIGHT = Dimensions.get('screen').height;

/**
 * Bottom sheet for selecting the display currency.
 * No conversion is performed — this only updates the currency symbol shown in the UI.
 */
export function CurrencySheet({ visible, currentCode, onSelect, onClose }: CurrencySheetProps) {
  const translateY = useSharedValue(SCREEN_HEIGHT);
  const backdropOpacity = useSharedValue(0);
  const [mounted, setMounted] = useState(false);
  const [selected, setSelected] = useState(currentCode);

  const { tk } = useTheme();


  useEffect(() => {
    if (visible) {
      setSelected(currentCode);
      setMounted(true);
      translateY.value = withTiming(0, { duration: ANIM_MS });
      backdropOpacity.value = withTiming(1, { duration: ANIM_MS });
    }
  }, [visible]);

  const dismiss = useCallback(
    (cb: () => void) => {
      translateY.value = withTiming(SCREEN_HEIGHT, { duration: ANIM_MS });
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
      dismiss(onClose);
      return true;
    });
    return () => sub.remove();
  }, [visible, dismiss, onClose]);

  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: backdropOpacity.value,
  }));

  function handleApply() {
    const cur = CURRENCIES.find((c) => c.code === selected);
    if (!cur) return;
    haptics.success();
    // Call both onSelect and onClose so the parent resets its visible state,
    // allowing the sheet to be reopened without a remount.
    dismiss(() => {
      onSelect(cur.code, cur.symbol);
      onClose();
    });
  }

  if (!mounted) return null;

  const activeCur = CURRENCIES.find((c) => c.code === selected);

  return (
    <Modal transparent visible={visible} statusBarTranslucent animationType="none">
      {/* Backdrop */}
      <TouchableWithoutFeedback onPress={() => dismiss(onClose)}>
        <Animated.View
          className="absolute inset-0"
          style={[{ backgroundColor: 'rgba(0,0,0,0.45)' }, backdropStyle]}
        />
      </TouchableWithoutFeedback>

      {/* Sheet */}
      <Animated.View
        className="absolute bottom-0 left-0 right-0 bg-surface rounded-t-[28px] pb-10 pt-3"
        style={sheetStyle}
      >
        {/* Handle */}
        <View className="items-center mb-5">
          <View className="w-9 h-1 rounded-full bg-surface3" />
        </View>

        {/* Header */}
        <View className="flex-row items-center px-5 mb-5 gap-3">
          <View className="w-9 h-9 rounded-[12px] bg-accent-soft items-center justify-center">
            <Coins size={16} className="text-accent" strokeWidth={2} />
          </View>
          <View className="flex-1">
            <Text className="text-[17px] font-geist-bold text-text">Currency</Text>
            <Text className="text-[12px] font-geist text-text3">Symbol only — no conversion</Text>
          </View>
        </View>

        {/* Currency list */}
        <ScrollView
          showsVerticalScrollIndicator={false}
          bounces={false}
          contentContainerStyle={{ paddingHorizontal: 20, gap: 8, paddingBottom: 20 }}
        >
          {CURRENCIES.map((cur) => {
            const isActive = cur.code === selected;
            return (
              <Pressable
                key={cur.code}
                onPress={() => {
                  haptics.select();
                  setSelected(cur.code);
                }}
                className="flex-row items-center px-4 py-3.5 rounded-[16px]"
                style={({ pressed }) => ({
                  opacity: pressed ? 0.75 : 1,
                  backgroundColor: isActive ? tk.surface2 : tk.surface,
                  borderWidth: 1.5,
                  borderColor: isActive ? tk.border2 : tk.border,
                })}
              >
                {/* Symbol badge */}
                <View
                  className="w-12 h-12 rounded-[12px] items-center justify-center mr-3"
                  style={{ backgroundColor: isActive ? tk.accentSoft : tk.surface2 }}
                >
                  <Text
                    className="text-[20px] font-geist-mono-bold"
                    style={{ color: isActive ? tk.accent : tk.text2 }}
                  >
                    {cur.symbol}
                  </Text>
                </View>

                <View className="flex-1">
                  <Text className="text-[15px] font-geist-semibold text-text">{cur.code}</Text>
                  <Text className="text-[12px] font-geist text-text3">{cur.name}</Text>
                </View>

                {isActive && (
                  <View className="w-[22px] h-[22px] rounded-full bg-text items-center justify-center">
                    <Check size={11} className="text-bg" strokeWidth={3} />
                  </View>
                )}
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Apply button */}
        <View className="px-5 pt-2">
          <Pressable
            onPress={handleApply}
            className="h-14 rounded-[28px] bg-text items-center justify-center"
            style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}
          >
            <Text className="text-[15px] font-geist-semibold text-bg">
              Use {activeCur?.symbol} · {activeCur?.code}
            </Text>
          </Pressable>
        </View>
      </Animated.View>
    </Modal>
  );
}
