import { View, Text, Pressable, Platform, Keyboard } from 'react-native';
import React, { useState } from 'react';
import DateTimePicker, { DateTimePickerChangeEvent } from '@expo/ui/datetimepicker';
import { useTheme } from '@/lib';
import { Calendar1Icon } from 'lucide-nativewind';

interface AddExpenseDateTimePicker {
  date: Date;
  onDateChange: (date: Date) => void;
}

export const AddExpenseDateTimePicker = (props: AddExpenseDateTimePicker) => {
  const { tk } = useTheme();
  const { date, onDateChange } = props;

  // state
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

  // date on change
  const _onChangeDate = (event: DateTimePickerChangeEvent, selected?: Date) => {
    setShowDatePicker(false);
    if (selected) {
      // Preserve time when changing date
      const next = new Date(selected);
      next.setHours(date.getHours(), date.getMinutes());
      onDateChange(next);
    }
  };

  const _onTimeChange = (_: DateTimePickerChangeEvent, selected?: Date) => {
    setShowTimePicker(false);
    if (selected) onDateChange(selected);
  };

  // formatting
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

  // render date picker
  const renderDatePicker = () => {
    if (Platform.OS == 'android') {
      return (
        <Pressable
          onPress={() => {
            Keyboard.dismiss();
            setShowDatePicker(true);
          }}
        >
          <Text className="flex-1 text-[15px] font-geist text-text">{formattedDate}</Text>
        </Pressable>
      );
    }
    return (
      <View className="w-[45%]">
        <DateTimePicker
          value={date}
          mode="date"
          display="calendar"
          onValueChange={_onChangeDate}
          maximumDate={new Date()}
          accentColor={tk.accent}
        />
      </View>
    );
  };

  // render time picker
  const renderTimePicker = () => {
    if (Platform.OS == 'android') {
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
      <View className="w-[30%]">
        <DateTimePicker
          value={date}
          mode="time"
          display="clock"
          onValueChange={_onTimeChange}
          maximumDate={new Date()}
          accentColor={tk.accent}
        />
      </View>
    );
  };
  return (
    <>
      <View className="flex-row items-center p-[14px] border-b border-border gap-[10px]">
        <Calendar1Icon size={16} className="text-text3" strokeWidth={2} />
        <View className="flex-1 flex-row justify-between items-center">
          {renderDatePicker()}
          {renderTimePicker()}
        </View>
        {showTimePicker && (
          <DateTimePicker
            value={date}
            mode="time"
            display="clock"
            onValueChange={_onTimeChange}
            maximumDate={new Date()}
            accentColor={tk.accent}
          />
        )}
        {showDatePicker && (
          <DateTimePicker
            value={date}
            mode="date"
            display="calendar"
            onValueChange={_onChangeDate}
            maximumDate={new Date()}
            accentColor={tk.accent}
          />
        )}
      </View>
    </>
  );
};
