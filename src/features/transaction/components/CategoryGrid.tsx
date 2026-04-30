import { ChevronDownIcon as ChevronDown, CheckIcon as Check } from 'lucide-nativewind';
import React, { useCallback, useEffect, useRef, useState } from 'react';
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
import { CatChip } from '@/components/ui';
import {  haptics, useTheme } from '@/lib';

const VISIBLE_COUNT = 7;
const SHEET_ANIM_MS = 260;

interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
  softColor: string;
}

interface CategoryGridProps {
  categories: Category[];
  selectedId: string;
  onSelect: (id: string) => void;
}

// ---------------------------------------------------------------------------
// Single tappable chip
// ---------------------------------------------------------------------------

function CategoryChip({
  cat,
  active,
  onPress,
  width,
}: {
  cat: Category;
  active: boolean;
  onPress: () => void;
  width: `${number}%`;
}) {
  const { tk } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      className="h-[68px] rounded-[16px] border-[1.5px] items-center justify-center gap-1 mb-2"
      style={{
        width,
        backgroundColor: active ? cat.softColor : tk.surface,
        borderColor: active ? cat.color + '80' : tk.border,
      }}
    >
      <CatChip icon={cat.icon} color={cat.color} softColor="transparent" size={28} radius={8} />
      <Text
        className="text-[10px] font-geist-medium text-center px-1"
        style={{ color: active ? cat.color : tk.text3 }}
        numberOfLines={1}
      >
        {cat.name.split(' ')[0]}
      </Text>
    </Pressable>
  );
}

// ---------------------------------------------------------------------------
// "More" chip — opens the bottom sheet
// ---------------------------------------------------------------------------

function MoreChip({
  count,
  onPress,
  width,
}: {
  count: number;
  onPress: () => void;
  width: `${number}%`;
}) {
  const { tk } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      className="h-[68px] rounded-[16px] border-[1.5px] items-center justify-center gap-1 mb-2 bg-surface2 border-border"
      style={{ width }}
    >
      <View className="w-7 bg-surface3 h-7 rounded-[8px] items-center justify-center">
        <ChevronDown size={14} strokeWidth={2.5} className="text-text2" />
      </View>
      <Text className="text-[10px] font-geist-medium text-text3">{count} more</Text>
    </Pressable>
  );
}

// ---------------------------------------------------------------------------
// Full-category bottom sheet
// ---------------------------------------------------------------------------

function CategorySheet({
  visible,
  categories,
  selectedId,
  onSelect,
  onClose,
}: {
  visible: boolean;
  categories: Category[];
  selectedId: string;
  onSelect: (id: string) => void;
  onClose: () => void;
}) {
  const { tk } = useTheme();
  const translateY = useSharedValue(400);
  const backdropOpacity = useSharedValue(0);
  const [mounted, setMounted] = useState(false);

  // Animate in when visible flips to true
  useEffect(() => {
    if (visible) {
      setMounted(true);
      translateY.value = withTiming(0, { duration: SHEET_ANIM_MS });
      backdropOpacity.value = withTiming(1, { duration: SHEET_ANIM_MS });
    }
  }, [visible]);

  const dismiss = useCallback(() => {
    translateY.value = withTiming(400, { duration: SHEET_ANIM_MS });
    backdropOpacity.value = withTiming(0, { duration: SHEET_ANIM_MS }, () => {
      runOnJS(onClose)();
    });
  }, [onClose]);

  // Android back-button closes the sheet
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

  if (!mounted) return null;

  // Group into rows of 4
  const rows: Category[][] = [];
  for (let i = 0; i < categories.length; i += 4) {
    rows.push(categories.slice(i, i + 4));
  }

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
        className="absolute bottom-0 left-0 right-0 rounded-t-[28px] overflow-hidden bg-surface"
        style={[sheetStyle]}
      >
        {/* Handle */}
        <View className="items-center pt-3 pb-2">
          <View className="w-9 h-1 rounded-full bg-surface3" />
        </View>

        {/* Title row */}
        <View className="flex-row items-center justify-between px-5 pb-4">
          <Text className="text-[17px] font-geist-bold text-text">All categories</Text>
          <Text className="text-[13px] font-geist text-text3">{categories.length} total</Text>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 48 }}
          keyboardShouldPersistTaps="handled"
        >
          {rows.map((row, ri) => (
            <View key={ri} className="flex-row gap-2 mb-0">
              {row.map((cat) => {
                const active = selectedId === cat.id;
                return (
                  <Pressable
                    key={cat.id}
                    onPress={() => {
                      haptics.select();
                      onSelect(cat.id);
                      dismiss();
                    }}
                    className="flex-1 py-3 rounded-[16px] border-[1.5px] items-center gap-[6px] mb-2"
                    style={{
                      backgroundColor: active ? cat.softColor : tk.surface,
                      borderColor: active ? cat.color + '80' : tk.border,
                    }}
                  >
                    <CatChip
                      icon={cat.icon}
                      color={cat.color}
                      softColor="transparent"
                      size={28}
                      radius={8}
                    />
                    <Text
                      className="text-[10px] font-geist-medium text-center px-1"
                      style={{ color: active ? cat.color : tk.text3 }}
                      numberOfLines={1}
                    >
                      {cat.name.split(' ')[0]}
                    </Text>
                    {active && (
                      <View
                        className="absolute top-2 right-2 w-4 h-4 rounded-full items-center justify-center"
                        style={{ backgroundColor: cat.color }}
                      >
                        <Check size={9} strokeWidth={3} className="text-white" />
                      </View>
                    )}
                  </Pressable>
                );
              })}
              {/* Pad the last row so chips stay the same width */}
              {row.length < 4 &&
                Array.from({ length: 4 - row.length }).map((_, pi) => (
                  <View key={`pad-${pi}`} className="flex-1" />
                ))}
            </View>
          ))}
        </ScrollView>
      </Animated.View>
    </Modal>
  );
}

// ---------------------------------------------------------------------------
// Public component
// ---------------------------------------------------------------------------

/** Shows the first 8 categories inline; a "N more" chip opens a bottom sheet for the rest. */
export function CategoryGrid({ categories, selectedId, onSelect }: CategoryGridProps) {
  const [sheetOpen, setSheetOpen] = useState(false);

  const inline = categories.slice(0, VISIBLE_COUNT);
  const overflow = categories.length - VISIBLE_COUNT;
  const hasMore = overflow > 0;

  // If selected category is beyond the visible 8, show it in the inline row
  // by swapping out the last visible slot
  const selectedInOverflow = hasMore && !inline.find((c) => c.id === selectedId);
  const selectedCatObj = selectedInOverflow ? categories.find((c) => c.id === selectedId) : null;

  const displayRow = selectedCatObj
    ? [...inline.slice(0, VISIBLE_COUNT - 1), selectedCatObj]
    : inline;

  const CHIP_WIDTH = `${100 / 4 - 1.5}%` as `${number}%`;

  function handleSelect(id: string) {
    haptics.select();
    onSelect(id);
  }

  return (
    <>
      <View className="flex-row flex-wrap gap-[6px] mb-2">
        {displayRow.map((cat) => (
          <CategoryChip
            key={cat.id}
            cat={cat}
            active={selectedId === cat.id}
            onPress={() => handleSelect(cat.id)}
            width={CHIP_WIDTH}
          />
        ))}

        {hasMore && (
          <MoreChip
            count={overflow + (selectedCatObj ? 0 : 0)}
            onPress={() => {
              haptics.tap();
              setSheetOpen(true);
            }}
            width={CHIP_WIDTH}
          />
        )}
      </View>

      <CategorySheet
        visible={sheetOpen}
        categories={categories}
        selectedId={selectedId}
        onSelect={onSelect}
        onClose={() => setSheetOpen(false)}
      />
    </>
  );
}
