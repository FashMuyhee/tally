import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  Pressable,
  ScrollView,
  Image,
  Modal,
  TouchableWithoutFeedback,
  BackHandler,
  Dimensions,
} from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { runOnJS } from 'react-native-worklets';
import { useAvatar } from '@/features/profile/hooks';
import { useAppStore } from '@/stores';
import { updateUser } from '@/db/queries';
import { haptics } from '@/lib';
import { toast } from 'react-native-pretty-toast';

const PREDEFINED_SEEDS = [
  'Felix',
  'Jasper',
  'Aneka',
  'Mittens',
  'Buster',
  'Salem',
  'Oliver',
  'Luna',
  'Cleo',
  'Loki',
  'Charlie',
  'Milo',
  'Leo',
  'Simba',
  'Bella',
];

type Props = {
  visible: boolean;
  onClose: () => void;
};

const SHEET_ANIM_MS = 250;
const SCREEN_HEIGHT = Dimensions.get('screen').height;

export function AvatarSheet({ visible, onClose }: Props) {
  const user = useAppStore((s) => s.user);
  const setUser = useAppStore((s) => s.setUser);

  const translateY = useSharedValue(SCREEN_HEIGHT);
  const backdropOpacity = useSharedValue(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (visible) {
      setMounted(true);
      translateY.value = withTiming(0, { duration: SHEET_ANIM_MS });
      backdropOpacity.value = withTiming(1, { duration: SHEET_ANIM_MS });
    }
  }, [visible]);

  const dismiss = useCallback(() => {
    translateY.value = withTiming(SCREEN_HEIGHT, { duration: SHEET_ANIM_MS });
    backdropOpacity.value = withTiming(0, { duration: SHEET_ANIM_MS }, () => {
      runOnJS(setMounted)(false);
      runOnJS(onClose)();
    });
  }, [onClose]);

  useEffect(() => {
    if (!visible) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      dismiss();
      return true;
    });
    return () => sub.remove();
  }, [visible, dismiss]);

  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));
  const backdropStyle = useAnimatedStyle(() => ({
    opacity: backdropOpacity.value,
  }));

  async function handleSelect(seed: string) {
    haptics.select();
    try {
      await updateUser({ avatarSeed: seed });
      if (user) {
        setUser({ ...user, avatarSeed: seed });
      }
      dismiss();
    } catch {
      haptics.error();
      toast.error('Failed to update avatar');
    }
  }

  if (!mounted) return null;

  return (
    <Modal transparent visible={visible} statusBarTranslucent animationType="none">
      {/* Backdrop */}
      <TouchableWithoutFeedback onPress={dismiss}>
        <Animated.View
          className="absolute inset-0"
          style={[{ backgroundColor: 'rgba(0,0,0,0.45)' }, backdropStyle]}
        />
      </TouchableWithoutFeedback>

      {/* Sheet */}
      <Animated.View
        className="absolute bottom-0 left-0 right-0 rounded-t-[28px] overflow-hidden bg-surface pb-10"
        style={[sheetStyle]}
      >
        {/* Handle */}
        <View className="items-center pt-3 pb-2">
          <View className="w-9 h-1 rounded-full bg-surface3" />
        </View>

        {/* Title row */}
        <View className="flex-row items-center justify-between px-5 pb-4">
          <Text className="text-[17px] font-geist-bold text-text">Choose Avatar</Text>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}
        >
          <View className="flex-row flex-wrap justify-center gap-4">
            {PREDEFINED_SEEDS.map((seed) => {
              const isSelected = (user?.avatarSeed || user?.name) === seed;
              return (
                <AvatarOption
                  key={seed}
                  seed={seed}
                  isSelected={isSelected}
                  onSelect={() => handleSelect(seed)}
                />
              );
            })}
          </View>
        </ScrollView>
      </Animated.View>
    </Modal>
  );
}

function AvatarOption({
  seed,
  isSelected,
  onSelect,
}: {
  seed: string;
  isSelected: boolean;
  onSelect: () => void;
}) {
  const avatarUrl = useAvatar(seed, seed);

  const _onPress = useCallback(() => {
    haptics.select();
    onSelect();
  }, [onSelect]);

  return (
    <Pressable
      onPress={_onPress}
      className={`w-[72px] h-[72px] rounded-full overflow-hidden items-center justify-center border-4 bg-surface3 ${isSelected ? 'border-primary' : 'border-transparent'}`}
      style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
    >
      <Image source={{ uri: avatarUrl }} className="w-full h-full" />
    </Pressable>
  );
}
