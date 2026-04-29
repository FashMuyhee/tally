import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import {
  CalendarIcon as Calendar,
  RepeatIcon,
  StickyNoteIcon as StickyNote,
  XIcon as X,
} from 'lucide-nativewind';
import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, CategoryGrid, Numpad, Toggle } from '@/components/ui';
import { insertTransaction } from '@/db/queries';
import { useTheme, SAMPLE } from '@/lib';

const QUICK_CHIPS = ['+ Tip', 'Split', 'Tax'];

export default function AddExpense() {
  const { tk } = useTheme();
  const [amount, setAmount] = useState('');
  const [selectedCat, setSelectedCat] = useState('cat_food');
  const [note, setNote] = useState('');
  const [recurring, setRecurring] = useState(false);

  const categories = SAMPLE.categories.filter((c) => c.type === 'expense');
  const displayAmount = amount ? Number(amount).toLocaleString('en-NG') : '0';

  function handleDigit(d: string) {
    if (d === 'DEL') {
      setAmount((prev) => prev.slice(0, -1));
    } else if (d === '.' && amount.includes('.')) {
      return;
    } else {
      setAmount((prev) => prev + d);
    }
  }

  async function handleSave() {
    const num = parseFloat(amount);
    if (!num || num <= 0) return;
    await insertTransaction({
      id: `tx_${Date.now()}`,
      type: 'expense',
      amount: num,
      categoryId: selectedCat,
      merchant: 'New expense',
      date: new Date().toISOString().slice(0, 10),
      time: new Date().toTimeString().slice(0, 5),
      isRecurring: recurring,
    });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.back();
  }

  return (
    <SafeAreaView className="flex-1 bg-bg" edges={['top']}>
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

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}
      >
        {/* Amount area */}
        <View className="items-center py-6">
          <Text className="text-[11px] font-geist-semibold text-text3 uppercase tracking-[0.8px] mb-2">
            Amount
          </Text>
          <View className="flex-row items-end">
            <Text className="text-[28px] font-geist-mono text-text2 leading-[70px] mb-1">₦</Text>
            <Text className="text-[64px] font-geist-mono-bold text-text tracking-[-3px] leading-[72px]">
              {displayAmount}
            </Text>
          </View>
          <View className="flex-row gap-2 mt-3">
            {QUICK_CHIPS.map((chip) => (
              <View key={chip} className="px-[14px] py-[6px] bg-surface2 rounded-full">
                <Text className="text-[13px] font-geist-medium text-text2">{chip}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Category grid */}
        <CategoryGrid categories={categories} selectedId={selectedCat} onSelect={setSelectedCat} />

        {/* Fields card */}
        <View className="bg-surface rounded-[18px] border border-border mb-5 mt-5">
          <View className="flex-row items-center p-[14px] border-b border-border gap-[10px]">
            <StickyNote size={16} className="text-text3" strokeWidth={2} />
            <Text className={`flex-1 text-[15px] font-geist ${note ? 'text-text' : 'text-text3'}`}>
              {note || 'Add a note'}
            </Text>
          </View>
          <View className="flex-row items-center p-[14px] border-b border-border gap-[10px]">
            <Calendar size={16} className="text-text3" strokeWidth={2} />
            <Text className="flex-1 text-[15px] font-geist text-text">
              Today,{' '}
              {new Date().toLocaleTimeString('en-NG', { hour: '2-digit', minute: '2-digit' })}
            </Text>
          </View>
          <View className="flex-row items-center p-[14px] gap-[10px]">
            <RepeatIcon size={16} className="text-text3" strokeWidth={2} />
            <Text className="flex-1 text-[15px] font-geist text-text">Repeat monthly</Text>
            <Toggle value={recurring} onValueChange={setRecurring} />
          </View>
        </View>

        {/* Numpad */}
        <Numpad onPress={handleDigit} />

        {/* CTA */}
        <Button label="Add expense →" onPress={handleSave} size="large" />
      </ScrollView>
    </SafeAreaView>
  );
}
