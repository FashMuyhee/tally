import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { router } from 'expo-router';
import {
  CalendarIcon as Calendar,
  RepeatIcon,
  StickyNoteIcon as StickyNote,
  XIcon as X,
} from 'lucide-nativewind';
import React, { useCallback, useRef, useState } from 'react';
import { Keyboard, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { AppSwitch, Button, CategoryGrid, Numpad } from '@/components/ui';
import { insertTransaction } from '@/db/queries';
import { haptics, useTheme, SAMPLE } from '@/lib';
import { StyledSafeAreaView } from '@/components';

export default function AddExpense() {
  const { tk } = useTheme();
  const scrollRef = useRef<ScrollView>(null);

  // Calculator state — expression is what the user is building, amount is the resolved value
  const [expression, setExpression] = useState('');
  const [amount, setAmount] = useState('0');

  const [selectedCat, setSelectedCat] = useState('cat_food');
  const [note, setNote] = useState('');
  const [noteActive, setNoteActive] = useState(false);
  const [recurring, setRecurring] = useState(false);

  // Date / time state
  const [date, setDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

  const categories = SAMPLE.categories.filter((c) => c.type === 'expense');

  const displayAmount = (() => {
    const num = parseFloat(amount);
    if (!amount || isNaN(num)) return '0';
    return num.toLocaleString('en-NG', { maximumFractionDigits: 2 });
  })();

  const formattedDate = date.toLocaleDateString('en-NG', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
  const formattedTime = date.toLocaleTimeString('en-NG', {
    hour: '2-digit',
    minute: '2-digit',
  });

  function handleDateChange(_: DateTimePickerEvent, selected?: Date) {
    setShowDatePicker(false);
    if (selected) {
      // Preserve time when changing date
      const next = new Date(selected);
      next.setHours(date.getHours(), date.getMinutes());
      setDate(next);
    }
  }

  function handleTimeChange(_: DateTimePickerEvent, selected?: Date) {
    setShowTimePicker(false);
    if (selected) setDate(selected);
  }

  const handleCategorySelect = useCallback((id: string) => {
    haptics.select();
    setSelectedCat(id);
  }, []);

  async function handleSave() {
    const num = parseFloat(amount);
    if (!num || num <= 0) {
      haptics.error();
      return;
    }
    await insertTransaction({
      id: `tx_${Date.now()}`,
      type: 'expense',
      amount: num,
      categoryId: selectedCat,
      merchant: note.trim() || 'New expense',
      note: note.trim() || undefined,
      date: date.toISOString().slice(0, 10),
      time: `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`,
      isRecurring: recurring,
    });
    haptics.success();
    router.back();
  }

  return (
    <StyledSafeAreaView className="flex-1 bg-bg" edges={['top']}>
      {/* Header */}
      <View className="flex-row items-center px-5 py-[14px]">
        <Pressable
          onPress={() => router.back()}
          className="w-9 h-9 rounded-full bg-surface2 items-center justify-center"
        >
          <X size={16} className="text-text2" strokeWidth={2} />
        </Pressable>
        <Text className="flex-1 text-center text-[16px] font-geist-semibold text-text">
          New expense
        </Text>
        <View className="w-9" />
      </View>
      <View className="px-5 pb-safe flex-1">
        <ScrollView
          ref={scrollRef}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingBottom: 40 }}
        >
          {/* Amount display */}
          <View className="items-center py-5">
            <Text className="text-[11px] font-geist-semibold text-text3 uppercase tracking-[0.8px] mb-2">
              Amount
            </Text>
            {/* Show the live expression while building, resolved amount otherwise */}
            {expression.length > 0 && (
              <Text className="text-[14px] font-geist-mono text-text3 mb-1">{expression}</Text>
            )}
            <View className="flex-row items-end">
              <Text className="text-[28px] font-geist-mono text-text2 leading-[66px] mb-1">₦</Text>
              <Text className="text-[60px] font-geist-mono-bold text-text tracking-[-3px] leading-[68px]">
                {displayAmount}
              </Text>
            </View>
          </View>

          {/* Category picker */}
          <CategoryGrid
            categories={categories}
            selectedId={selectedCat}
            onSelect={handleCategorySelect}
          />

          {/* Calculator numpad */}
          <Numpad expression={expression} onExpressionChange={setExpression} onValue={setAmount} />

          {/* Fields card */}
          <View className="bg-surface rounded-[18px] border border-border mb-5 mt-5">
            {/* Note input */}
            <Pressable
              onPress={() => {
                setNoteActive(true);
                // Scroll down so keyboard doesn't obscure the field
                setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 150);
              }}
              className="flex-row items-center p-[14px] border-b border-border gap-[10px]"
            >
              <StickyNote size={16} className="text-text3" strokeWidth={2} />
              {noteActive ? (
                <TextInput
                  autoFocus
                  value={note}
                  onChangeText={setNote}
                  onBlur={() => setNoteActive(false)}
                  placeholder="Add a note…"
                  placeholderTextColor={tk.text3}
                  returnKeyType="done"
                  onSubmitEditing={() => {
                    Keyboard.dismiss();
                    setNoteActive(false);
                  }}
                  className="flex-1 text-[15px] font-geist text-text p-0"
                  style={{ color: tk.text }}
                />
              ) : (
                <Text
                  className={`flex-1 text-[15px] font-geist ${note ? 'text-text' : 'text-text3'}`}
                >
                  {note || 'Add a note…'}
                </Text>
              )}
            </Pressable>

            {/* Date / time row */}
            <Pressable
              onPress={() => {
                Keyboard.dismiss();
                // On Android show date picker immediately; iOS uses inline sheet
                setShowDatePicker(true);
              }}
              className="flex-row items-center p-[14px] border-b border-border gap-[10px]"
            >
              <Calendar size={16} className="text-text3" strokeWidth={2} />
              <Text className="flex-1 text-[15px] font-geist text-text">{formattedDate}</Text>
              {/* Tapping the time separately */}
              <Pressable
                onPress={(e) => {
                  e.stopPropagation();
                  Keyboard.dismiss();
                  setShowTimePicker(true);
                }}
              >
                <Text className="text-[15px] font-geist-medium text-accent">{formattedTime}</Text>
              </Pressable>
            </Pressable>

            {/* Recurring toggle */}
            <View className="flex-row items-center p-[14px] gap-[10px]">
              <RepeatIcon size={16} className="text-text3" strokeWidth={2} />
              <Text className="flex-1 text-[15px] font-geist text-text">Repeat monthly</Text>
              <AppSwitch value={recurring} onValueChange={setRecurring} />
            </View>
          </View>
        </ScrollView>
        <Button label="Add expense →" onPress={handleSave} size="large" />
      </View>
      {/* Date pickers — rendered outside ScrollView to avoid layout issues */}
      {showDatePicker && (
        <DateTimePicker
          value={date}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={handleDateChange}
          maximumDate={new Date()}
        />
      )}
      {showTimePicker && (
        <DateTimePicker
          value={date}
          mode="time"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={handleTimeChange}
        />
      )}
    </StyledSafeAreaView>
  );
}
