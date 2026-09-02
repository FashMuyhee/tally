import { XIcon as X } from 'lucide-nativewind';
import React, { useEffect, useRef, useState } from 'react';
import { Image, Modal, Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { haptics } from '@/lib';

type Props = {
  /** Image URIs in display order. */
  sources: string[];
  /** Index to open on; `null` keeps the viewer closed. */
  index: number | null;
  onClose: () => void;
};

/** Full-screen receipt viewer with horizontal paging. */
export function ReceiptViewer({ sources, index, onClose }: Props) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const scrollRef = useRef<ScrollView>(null);
  const [page, setPage] = useState(0);

  // This component stays mounted between openings, so the counter has to be
  // re-seeded each time rather than initialised once.
  useEffect(() => {
    if (index !== null) setPage(index);
  }, [index]);

  if (index === null || sources.length === 0) return null;

  return (
    <Modal visible statusBarTranslucent animationType="fade" onRequestClose={onClose}>
      <View className="flex-1 bg-black">
        <ScrollView
          ref={scrollRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          // `contentOffset` is iOS-only on ScrollView, so the opening page is
          // set here instead — this fires on both platforms.
          onLayout={() => scrollRef.current?.scrollTo({ x: index * width, animated: false })}
          onMomentumScrollEnd={(e) =>
            setPage(Math.round(e.nativeEvent.contentOffset.x / Math.max(width, 1)))
          }
        >
          {sources.map((uri, i) => (
            <Image
              key={`${uri}-${i}`}
              source={{ uri }}
              style={{ width, height }}
              resizeMode="contain"
            />
          ))}
        </ScrollView>

        <Pressable
          onPress={() => {
            haptics.tap();
            onClose();
          }}
          accessibilityLabel="Close receipt"
          className="absolute right-5 w-10 h-10 rounded-full items-center justify-center"
          style={{ top: insets.top + 12, backgroundColor: 'rgba(255,255,255,0.16)' }}
        >
          <X size={18} color="#FFFFFF" strokeWidth={2.2} />
        </Pressable>

        {sources.length > 1 && (
          <View
            className="absolute left-0 right-0 items-center"
            style={{ bottom: insets.bottom + 24 }}
          >
            <Text
              className="text-[13px] font-geist-mono"
              style={{ color: 'rgba(255,255,255,0.7)' }}
            >
              {page + 1} / {sources.length}
            </Text>
          </View>
        )}
      </View>
    </Modal>
  );
}
