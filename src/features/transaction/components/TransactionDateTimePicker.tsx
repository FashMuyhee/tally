import { View, Text, Pressable, Platform, Keyboard } from 'react-native';
import React, { useState } from 'react';
import DateTimePicker, { DateTimePickerChangeEvent } from '@expo/ui/datetimepicker';
import { useTheme } from '@/lib';
import { Calendar1Icon } from 'lucide-nativewind';

interface TransactionDateTimePickerProps {
  date: Date;
  onDateChange: (date: Date) => void;
  /** A due date has no time of day. */
  hideTime?: boolean;
  /**
   * Transactions cannot be logged in the future, but a due date is nothing but
   * the future, so the cap is lifted for those.
   */
  allowFuture?: boolean;
}

/**
 * Inline date + time picker row used inside the transaction form.
 * Renders a native iOS inline picker or a pressable trigger for Android.
 */
export function TransactionDateTimePicker({
  date,
  onDateChange,
  hideTime = false,
  allowFuture = false,
}: TransactionDateTimePickerProps) {
  const { tk } = useTheme();
  const maximumDate = allowFuture ? undefined : new Date();

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

  const onChangeDate = (event: DateTimePickerChangeEvent, selected?: Date) => {
    setShowDatePicker(false);
    if (selected) {
      const next = new Date(selected);
      next.setHours(date.getHours(), date.getMinutes());
      onDateChange(next);
    }
  };

  const onTimeChange = (_: DateTimePickerChangeEvent, selected?: Date) => {
    setShowTimePicker(false);
    if (selected) onDateChange(selected);
  };

  const formattedDate = date.toLocaleDateString('en-NG', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  const formattedTime = date.toLocaleTimeString('en-NG', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });

  const renderDatePicker = () => {
    if (Platform.OS === 'android') {
      return (
        <Pressable
          onPress={() => {
            Keyboard.dismiss();
            setShowDatePicker(true);
          }}
        >
          <Text className="flex-1 text-[15px] font-geist text-text">
            {allowFuture
              ? date.toLocaleDateString('en-NG', {
                  weekday: 'short',
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })
              : formattedDate}
          </Text>
        </Pressable>
      );
    }
    return (
      <View className={`${hideTime ? 'w-[60%]' : 'w-[45%]'} h-full`}>
        <DateTimePicker
          value={date}
          mode="date"
          display="calendar"
          onValueChange={onChangeDate}
          maximumDate={maximumDate}
          accentColor={tk.accent}
        />
      </View>
    );
  };

  const renderTimePicker = () => {
    if (Platform.OS === 'android') {
      return (
        <Pressable
          onPress={() => {
            Keyboard.dismiss();
            setShowTimePicker(true);
          }}
        >
          <Text className="flex-1 text-[15px] font-geist text-text">{formattedTime}</Text>
        </Pressable>
      );
    }
    return (
      <View className="w-[30%] h-full">
        <DateTimePicker
          value={date}
          mode="time"
          display="clock"
          onValueChange={onTimeChange}
          maximumDate={new Date()}
          accentColor={tk.accent}
          is24Hour={false}
        />
      </View>
    );
  };

  return (
    <>
      <View className="flex-row items-center p-[14px] border-b border-border">
        <Calendar1Icon size={16} className="text-text3" strokeWidth={2} />
        <View className="flex-1 ml-[10px] flex-row justify-between items-center">
          {renderDatePicker()}
          {!hideTime && renderTimePicker()}
        </View>
        {showTimePicker && (
          <DateTimePicker
            value={date}
            mode="time"
            display="clock"
            onValueChange={onTimeChange}
            maximumDate={new Date()}
            accentColor={tk.accent}
            onDismiss={() => setShowTimePicker(false)}
            is24Hour={false}
          />
        )}
        {showDatePicker && (
          <DateTimePicker
            value={date}
            mode="date"
            display="calendar"
            onValueChange={onChangeDate}
            maximumDate={maximumDate}
            accentColor={tk.accent}
            onDismiss={() => setShowDatePicker(false)}
          />
        )}
      </View>
    </>
  );
}
