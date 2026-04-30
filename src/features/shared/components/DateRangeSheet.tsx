import React, { useCallback, useEffect, useState } from 'react';
import {
  BackHandler,
  Modal,
  Platform,
  Pressable,
  Text,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import DateTimePicker, { DateTimePickerChangeEvent } from '@expo/ui/datetimepicker';
import { CalendarIcon as Calendar } from 'lucide-nativewind';
import { format } from 'date-fns';
import { haptics, useTheme } from '@/lib';
import { CustomDateRange } from '../hooks/useTransactionFilter';

const ANIM_MS = 260;

interface DateRangeSheetProps {
  visible: boolean;
  /** Pre-populate pickers with an existing range (or today on first open). */
  initial?: CustomDateRange;
  /** Called with the confirmed range. */
  onApply: (range: CustomDateRange) => void;
  onClose: () => void;
}

/**
 * Bottom sheet with two date pickers (Start / End).
 * Confirms the selection via an "Apply" button and dismisses on backdrop tap
 * or the Android back button.
 */
export function DateRangeSheet({ visible, initial, onApply, onClose }: DateRangeSheetProps) {
  const { tk } = useTheme();
  const translateY = useSharedValue(400);
  const backdropOpacity = useSharedValue(0);
  const [mounted, setMounted] = useState(false);

  const today = new Date();
  const [startDate, setStartDate] = useState<Date>(initial?.start ?? today);
  const [endDate, setEndDate] = useState<Date>(initial?.end ?? today);

  // Sync pickers when sheet re-opens with a different initial range.
  useEffect(() => {
    if (visible) {
      setStartDate(initial?.start ?? today);
      setEndDate(initial?.end ?? today);
      setMounted(true);
      translateY.value = withTiming(0, { duration: ANIM_MS });
      backdropOpacity.value = withTiming(1, { duration: ANIM_MS });
    }
  }, [visible]);

  const dismiss = useCallback((cb: () => void) => {
    translateY.value = withTiming(400, { duration: ANIM_MS });
    backdropOpacity.value = withTiming(0, { duration: ANIM_MS }, () => {
      runOnJS(setMounted)(false);
      runOnJS(cb)();
    });
  }, []);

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

  function handleStartChange(_: DateTimePickerChangeEvent, date?: Date) {
    if (!date) return;
    setStartDate(date);
    // Auto-advance end if it's before the new start.
    if (date > endDate) setEndDate(date);
  }

  function handleEndChange(_: DateTimePickerChangeEvent, date?: Date) {
    if (!date) return;
    setEndDate(date);
  }

  function handleApply() {
    haptics.success();
    // Normalise: start = 00:00, end = 23:59:59 for inclusive day coverage.
    const start = new Date(startDate);
    start.setHours(0, 0, 0, 0);
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999);
    dismiss(() => onApply({ start, end }));
  }

  if (!mounted) return null;

  const fmt = (d: Date) => format(d, 'd MMM yyyy');

  return (
    <Modal transparent visible={visible} statusBarTranslucent animationType="none">
      <TouchableWithoutFeedback onPress={() => dismiss(onClose)}>
        <Animated.View
          className="absolute inset-0"
          style={[{ backgroundColor: 'rgba(0,0,0,0.45)' }, backdropStyle]}
        />
      </TouchableWithoutFeedback>

      <Animated.View
        className="absolute bottom-0 left-0 right-0 bg-surface rounded-t-[28px] pb-10 pt-3"
        style={sheetStyle}
      >
        {/* Handle */}
        <View className="items-center mb-4">
          <View className="w-9 h-1 rounded-full bg-surface3" />
        </View>

        <View className="flex-row items-center px-5 mb-5 gap-3">
          <View className="w-9 h-9 rounded-[12px] bg-accent-soft items-center justify-center">
            <Calendar size={16} className="text-accent" strokeWidth={2} />
          </View>
          <Text className="text-[17px] font-geist-bold text-text">Date range</Text>
        </View>

        {/* Pickers */}
        <View className="px-5 gap-4 mb-6">
          <DatePickerRow
            label="From"
            date={startDate}
            maxDate={endDate}
            onChange={handleStartChange}
            accentColor={tk.accent}
            fmt={fmt}
          />
          <DatePickerRow
            label="To"
            date={endDate}
            minDate={startDate}
            maxDate={today}
            onChange={handleEndChange}
            accentColor={tk.accent}
            fmt={fmt}
          />
        </View>

        {/* Apply */}
        <View className="px-5">
          <Pressable
            onPress={handleApply}
            className="h-14 rounded-[28px] bg-text items-center justify-center"
            style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}
          >
            <Text className="text-[15px] font-geist-semibold text-bg">
              Apply · {fmt(startDate)} – {fmt(endDate)}
            </Text>
          </Pressable>
        </View>
      </Animated.View>
    </Modal>
  );
}

// ---------------------------------------------------------------------------
// Internal row with label + native date picker (iOS inline / Android pressable)
// ---------------------------------------------------------------------------

interface DatePickerRowProps {
  label: string;
  date: Date;
  minDate?: Date;
  maxDate?: Date;
  accentColor: string;
  fmt: (d: Date) => string;
  onChange: (e: DateTimePickerChangeEvent, date?: Date) => void;
}

function DatePickerRow({
  label,
  date,
  minDate,
  maxDate,
  accentColor,
  fmt,
  onChange,
}: DatePickerRowProps) {
  const [showAndroid, setShowAndroid] = useState(false);

  return (
    <View className="bg-surface2 rounded-[16px] px-4 py-3 flex-row items-center justify-between border-2 border-surface3">
      <Text className="text-[13px] font-geist-semibold text-text3 w-12">{label}</Text>

      {Platform.OS === 'ios' ? (
        <View className="w-[40%] h-full">
          <DateTimePicker
            value={date}
            mode="date"
            display="calendar"
            onValueChange={onChange}
            accentColor={accentColor}
          />
        </View>
      ) : (
        <>
          <Pressable onPress={() => setShowAndroid(true)} className="flex-1">
            <Text className="text-[15px] font-geist text-text">{fmt(date)}</Text>
          </Pressable>
          {showAndroid && (
            <DateTimePicker
              value={date}
              mode="date"
              display="calendar"
              onValueChange={(e, d) => {
                setShowAndroid(false);
                onChange(e, d);
              }}
              accentColor={accentColor}
              onDismiss={() => setShowAndroid(false)}
            />
          )}
        </>
      )}
    </View>
  );
}
