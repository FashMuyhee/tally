import { router } from 'expo-router';
import { XIcon as X } from 'lucide-nativewind';
import React from 'react';
import { ActivityIndicator, Keyboard, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { Button, StyledSafeAreaView } from '@/components';
import { AppSwitch } from '@/components/ui';
import { CatChip } from '@/components/ui';
import { useCreateBudget } from '@/features/budget/hooks';
import { formatAmountShort, haptics, useTheme } from '@/lib';

const ALERT_PRESETS = [0.5, 0.7, 0.8, 0.9];
const AMOUNT_PRESETS = [20_000, 40_000, 60_000, 80_000, 100_000];

export default function AddBudget() {
  const { tk } = useTheme();
  const {
    availableCategories,
    selectedCatId,
    setSelectedCatId,
    amount,
    setAmount,
    alertThreshold,
    setAlertThreshold,
    rollOver,
    setRollOver,
    saving,
    loading,
    currentMonth,
    handleSave,
  } = useCreateBudget();

  const selectedCat = availableCategories.find((c) => c.id === selectedCatId);
  const [year, month] = currentMonth.split('-');
  const monthLabel = new Date(Number(year), Number(month) - 1).toLocaleString('en', { month: 'long', year: 'numeric' });

  if (loading) {
    return (
      <View className="flex-1 bg-bg items-center justify-center">
        <ActivityIndicator color={tk.accent} />
      </View>
    );
  }

  if (availableCategories.length === 0) {
    return (
      <StyledSafeAreaView noTopEdgeAndroid>
        <View className="flex-row items-center px-5 py-[14px]">
          <Pressable onPress={() => { haptics.tap(); router.back(); }} className="w-9 h-9 rounded-full bg-surface3 items-center justify-center">
            <X size={16} className="text-text2" strokeWidth={2} />
          </Pressable>
          <Text className="flex-1 text-center text-[16px] font-geist-semibold text-text">New budget</Text>
          <View className="w-9" />
        </View>
        <View className="flex-1 items-center justify-center px-5 gap-3">
          <Text className="text-[16px] font-geist-semibold text-text text-center">All categories budgeted</Text>
          <Text className="text-[14px] font-geist text-text3 text-center">Every expense category already has a budget for {monthLabel}.</Text>
          <Pressable onPress={() => router.back()} className="mt-2 px-5 py-3 bg-surface2 rounded-2xl">
            <Text className="text-[14px] font-geist-semibold text-text2">Go back</Text>
          </Pressable>
        </View>
      </StyledSafeAreaView>
    );
  }

  return (
    <StyledSafeAreaView noTopEdgeAndroid>
      {/* Header */}
      <View className="flex-row items-center px-5 py-[14px]">
        <Pressable onPress={() => { haptics.tap(); router.back(); }} className="w-9 h-9 rounded-full bg-surface3 items-center justify-center">
          <X size={16} className="text-text2" strokeWidth={2} />
        </Pressable>
        <Text className="flex-1 text-center text-[16px] font-geist-semibold text-text">New budget</Text>
        <View className="w-9" />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        {/* Amount hero */}
        <View className="items-center py-5 gap-1">
          {selectedCat && (
            <CatChip icon={selectedCat.icon} color={selectedCat.color} softColor={selectedCat.softColor} size={56} radius={16} />
          )}
          <Text className="text-[13px] font-geist text-text3 mt-2">{monthLabel}</Text>
          <View className="flex-row items-end mt-1">
            <Text className="text-[28px] font-geist-mono text-text2 leading-[68px] mb-1">₦</Text>
            <TextInput
              value={amount}
              onChangeText={setAmount}
              placeholder="0"
              placeholderTextColor={tk.text3}
              keyboardType="numeric"
              returnKeyType="done"
              onSubmitEditing={() => Keyboard.dismiss()}
              className="text-[60px] font-geist-mono-bold text-text tracking-[-3px] leading-[68px] p-0 min-w-[60px]"
              style={{ color: tk.text }}
              cursorColor={tk.accent}
            />
          </View>
        </View>

        <View className="px-5 gap-5">
          {/* Amount presets */}
          <View className="flex-row flex-wrap gap-2">
            {AMOUNT_PRESETS.map((p) => (
              <Pressable
                key={p}
                onPress={() => { haptics.select(); setAmount(String(p)); }}
                className={`px-[14px] py-2 rounded-full border ${amount === String(p) ? 'bg-text border-text' : 'bg-surface2 border-border'}`}
              >
                <Text className={`text-[13px] font-geist-mono-semibold ${amount === String(p) ? 'text-bg' : 'text-text2'}`}>
                  {formatAmountShort(p)}
                </Text>
              </Pressable>
            ))}
          </View>

          {/* Category picker */}
          <View>
            <Text className="text-[11px] font-geist-semibold text-text3 uppercase tracking-[0.8px] mb-3">Category</Text>
            <View className="bg-surface rounded-[18px] border border-border overflow-hidden">
              {availableCategories.map((cat, i) => (
                <Pressable
                  key={cat.id}
                  onPress={() => { haptics.select(); setSelectedCatId(cat.id); }}
                  className={`flex-row items-center gap-3 px-[14px] py-3 active:bg-surface2 ${i < availableCategories.length - 1 ? 'border-b border-border' : ''}`}
                >
                  <CatChip icon={cat.icon} color={cat.color} softColor={cat.softColor} size={32} radius={9} />
                  <Text className="flex-1 text-[14px] font-geist-medium text-text">{cat.name}</Text>
                  <View className={`w-5 h-5 rounded-full border-2 items-center justify-center ${selectedCatId === cat.id ? 'border-text bg-text' : 'border-border2'}`}>
                    {selectedCatId === cat.id && <View className="w-2 h-2 rounded-full bg-bg" />}
                  </View>
                </Pressable>
              ))}
            </View>
          </View>

          {/* Alert threshold */}
          <View>
            <Text className="text-[11px] font-geist-semibold text-text3 uppercase tracking-[0.8px] mb-3">
              Alert me at
            </Text>
            <View className="flex-row gap-2">
              {ALERT_PRESETS.map((p) => (
                <Pressable
                  key={p}
                  onPress={() => { haptics.select(); setAlertThreshold(p); }}
                  className={`flex-1 py-2 rounded-[12px] items-center border ${alertThreshold === p ? 'bg-text border-text' : 'bg-surface border-border'}`}
                >
                  <Text className={`text-[13px] font-geist-semibold ${alertThreshold === p ? 'text-bg' : 'text-text2'}`}>
                    {Math.round(p * 100)}%
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          {/* Roll over toggle */}
          <View className="bg-surface rounded-[18px] border border-border">
            <View className="flex-row items-center p-[14px]">
              <View className="flex-1">
                <Text className="text-[14px] font-geist-medium text-text">Roll over unused</Text>
                <Text className="text-[12px] font-geist text-text3 mt-[2px]">Carry unspent amount to next month</Text>
              </View>
              <AppSwitch value={rollOver} onValueChange={setRollOver} />
            </View>
          </View>
        </View>
      </ScrollView>

      <View className="px-5 pb-safe-offset-3">
        <Button label="Create budget" onPress={handleSave} size="large" loading={saving} />
      </View>
    </StyledSafeAreaView>
  );
}
