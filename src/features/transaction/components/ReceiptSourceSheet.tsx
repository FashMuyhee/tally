import { CameraIcon as Camera, ImagesIcon as Images } from 'lucide-nativewind';
import React from 'react';
import { Modal, Pressable, Text, TouchableWithoutFeedback, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useBottomSheet } from '@/hooks';
import { haptics } from '@/lib';

const ANIM_MS = 240;

type Props = {
  visible: boolean;
  onClose: () => void;
  onCamera: () => void;
  onLibrary: () => void;
};

/** Asks where a receipt photo should come from — camera or photo library. */
export function ReceiptSourceSheet({ visible, onClose, onCamera, onLibrary }: Props) {
  const { mounted, dismiss, sheetStyle, backdropStyle } = useBottomSheet(
    visible,
    onClose,
    ANIM_MS,
    300,
  );

  if (!mounted) return null;

  const options = [
    { icon: Camera, label: 'Take a photo', hint: 'Snap the receipt now', onPress: onCamera },
    {
      icon: Images,
      label: 'Choose from library',
      hint: 'Pick existing photos',
      onPress: onLibrary,
    },
  ];

  return (
    <Modal transparent visible={visible} statusBarTranslucent animationType="none">
      <TouchableWithoutFeedback onPress={() => dismiss(onClose)}>
        <Animated.View
          className="absolute inset-0"
          style={[{ backgroundColor: 'rgba(0,0,0,0.45)' }, backdropStyle]}
        />
      </TouchableWithoutFeedback>

      <Animated.View
        className="absolute bottom-0 left-0 right-0 bg-surface rounded-t-[28px] px-5 pb-10 pt-3"
        style={sheetStyle}
      >
        <View className="items-center mb-5">
          <View className="w-9 h-1 rounded-full bg-surface3" />
        </View>

        <Text className="text-[20px] font-geist-bold text-text text-center mb-1">
          Attach a photo
        </Text>
        <Text className="text-[14px] font-geist text-text2 text-center mb-6">
          Keep the receipt or the item with the transaction.
        </Text>

        <View className="gap-3">
          {options.map(({ icon: Icon, label, hint, onPress }) => (
            <Pressable
              key={label}
              onPress={() => {
                haptics.tap();
                dismiss(onPress);
              }}
              className="flex-row items-center gap-3 h-16 rounded-[20px] bg-surface2 px-4"
              style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
            >
              <View className="w-10 h-10 rounded-[14px] bg-surface items-center justify-center">
                <Icon size={18} className="text-text" strokeWidth={2} />
              </View>
              <View className="flex-1">
                <Text className="text-[15px] font-geist-semibold text-text">{label}</Text>
                <Text className="text-[12px] font-geist text-text3">{hint}</Text>
              </View>
            </Pressable>
          ))}

          <Pressable
            onPress={() => dismiss(onClose)}
            className="h-14 rounded-[28px] items-center justify-center bg-surface2 mt-1"
            style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
          >
            <Text className="text-[15px] font-geist-semibold text-text2">Cancel</Text>
          </Pressable>
        </View>
      </Animated.View>
    </Modal>
  );
}
